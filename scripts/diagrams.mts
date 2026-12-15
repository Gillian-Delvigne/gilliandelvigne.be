import { readdir, readFile, writeFile } from "node:fs/promises";
import { argv } from "node:process";
import { join, basename, extname } from "node:path";
import { createHash } from "node:crypto";
import type { Browser } from "puppeteer";
import type { ParseMDDOptions } from "@mermaid-js/mermaid-cli";

const CHECK = "--check";
const ROOT = join(import.meta.dirname, "..");
const SOURCE_DIR = join(ROOT, "diagrams");
const CONFIG_DIR = "config";
const TARGET = join(ROOT, "src", "diagrams", "generated.ts");
const MMD_EXT = ".mmd";
const EXPORT = "export const diagrams = ";
const THEME_FILE = "theme.json";
const TOKENS_FILE = "tokens.json";

type MermaidConfig = NonNullable<ParseMDDOptions["mermaidConfig"]>;

interface Tokens {
    colors: Record<string, string>;
    derived: Record<string, string>;
    named: Record<string, string>;
    fonts: Record<string, string>;
    ignored: string[];
}

interface Diagram {
    title: string;
    desc: string;
    svg: string;
    width: number;
    hash: string;
}

interface RenderContext {
    browser: Browser;
    mermaidConfig: MermaidConfig;
    replacements: [string, string][];
    ignored: string[];
}

let browser: Browser | undefined;

// Utils

const isCheckMode = (): boolean => {
    const args = argv.slice(2);
    if (args.length) {
        if (args.length > 1) throw new Error("Invalid number of arguments");
        if (args[0] !== CHECK) throw new Error(`Invalid arguments: ${args[0]}`);
        return true;
    }
    return false;
};

const hashCommons = async (config: string, tokens: string): Promise<string> => {
    const script = await readFile(import.meta.filename, "utf8");
    const mermaidVersion: string = JSON.parse(
        await readFile(
            join(ROOT, "node_modules", "mermaid", "package.json"),
            "utf8",
        ),
    ).version;
    const hash = createHash("sha256");
    hash.update(script);
    hash.update(mermaidVersion);
    hash.update(tokens);
    hash.update(config);
    return hash.digest("hex");
};

const hashSource = (source: string, commonsHash: string): string => {
    const hash = createHash("sha256");
    hash.update(source);
    hash.update(commonsHash);
    return hash.digest("hex");
};

const readPrevious = async (): Promise<Record<string, Diagram>> => {
    try {
        const previous = await readFile(TARGET, "utf8");
        return JSON.parse(previous.slice(EXPORT.length).trimEnd().slice(0, -1));
    } catch (error: unknown) {
        if (
            error instanceof Error &&
            "code" in error &&
            error.code === "ENOENT"
        )
            return {};
        throw error;
    }
};

const swapPlaceholders = (svg: string, pairs: [string, string][]): string => {
    for (const [placeholder, value] of pairs) {
        svg = svg.replaceAll(placeholder, value);
    }
    return svg;
};

/* Mermaid writes coordinates with up to 16 decimals (13.507812499999998):
   two are a hundredth of a pixel, and the save-lives mission graph drops
   from 160 to 76 KB. Only geometry attributes are touched, never the
   style, the ids or the text. */
const GEOMETRY_ATTRIBUTE =
    / (d|points|transform|viewBox|x|y|x1|y1|x2|y2|width|height|rx|ry|cx|cy|r)="([^"]*)"/g;
const LONG_DECIMAL = /-?\d+\.\d{3,}/g;

const roundCoordinates = (svg: string): string =>
    svg.replace(
        GEOMETRY_ATTRIBUTE,
        (_, attribute: string, value: string) =>
            ` ${attribute}="${value.replace(LONG_DECIMAL, (n) =>
                String(Number(Number(n).toFixed(2))),
            )}"`,
    );

/* data-points holds each edge's points for Mermaid's own script, which the
   site never loads. */
const dropEdgePoints = (svg: string): string =>
    svg.replace(/ data-points="[^"]*"/g, "");

// assert there is no remaining raw hexadecimal, rgb(…), rgba(…), hsl(…) and named (white, black) color in svg
const assertNoRawColor = (
    name: string,
    svg: string,
    ignored: string[],
): void => {
    const regex =
        /#(?:[0-9a-fA-F]{3,4}){1,2}\b|rgba?\( ?\d{1,3}%? ?, ?\d{1,3}%? ?, ?\d{1,3}%?(?: ?, ?[01]?(?:\.\d+)?)? ?\)|hsla?\( ?\d+(?:\.\d+)?(?:deg|rad|turn)? ?, ?\d+(?:\.\d+)?% ?, ?\d+(?:\.\d+)?%?(?: ?, ?\d+(?:\.\d+)?%?)? ?\)|(?<=[=:] ?"?)(?:white|black)\b/g;
    const matches = svg.match(regex);
    if (matches) {
        const forbiddenTokens = matches.filter(
            (match) => !ignored.includes(match),
        );
        if (forbiddenTokens.length)
            throw new Error(
                `Unknown color found in ${name}.svg: ${forbiddenTokens.join(", ")}`,
            );
    }
};

const readWidth = (name: string, svg: string): number => {
    const match = svg.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) [\d.]+"/);
    if (!match) throw new Error(`${name}.svg has no viewBox.`);
    return Math.ceil(Number(match[1]));
};

const requireAccessibleText = (
    name: string,
    title: string | null,
    desc: string | null,
): { title: string; desc: string } => {
    if (!title)
        throw new Error(
            `${name} has no accessible title. Add accTitle to ${name}${MMD_EXT}.`,
        );
    if (!desc)
        throw new Error(
            `${name} has no description. Add accDescr to ${name}${MMD_EXT}.`,
        );
    return { title, desc };
};

const renderOneDiagram = async (
    name: string,
    content: string,
    hash: string,
    context: RenderContext,
): Promise<Diagram> => {
    const { mermaidConfig, replacements, ignored } = context;
    const { renderMermaid } = await import("@mermaid-js/mermaid-cli");

    const {
        title: rawTitle,
        desc: rawDesc,
        data,
    } = await renderMermaid(context.browser, content, "svg", {
        backgroundColor: "transparent",
        svgId: name,
        mermaidConfig,
    });
    let svg = new TextDecoder().decode(data);

    svg = swapPlaceholders(svg, replacements);
    svg = dropEdgePoints(roundCoordinates(svg));
    assertNoRawColor(name, svg, ignored);
    const { title, desc } = requireAccessibleText(name, rawTitle, rawDesc);
    return { title, desc, svg, width: readWidth(name, svg), hash };
};

// Script starts here

try {
    const check = isCheckMode();
    const config = await readFile(
        join(SOURCE_DIR, CONFIG_DIR, THEME_FILE),
        "utf8",
    );
    const tokens: Tokens = JSON.parse(
        await readFile(join(SOURCE_DIR, CONFIG_DIR, TOKENS_FILE), "utf8"),
    );
    const commonsHash = await hashCommons(config, JSON.stringify(tokens));
    const previousDiagrams = await readPrevious();
    const newDiagrams: Record<string, Diagram> = {};
    const staleNames = [];
    const names = (await readdir(SOURCE_DIR))
        .filter((file) => extname(file) === MMD_EXT)
        .map((file) => basename(file, MMD_EXT));
    const replacements: [string, string][] = Object.entries({
        ...tokens.colors,
        ...tokens.derived,
        ...tokens.named,
        ...tokens.fonts,
    });
    const { ignored } = tokens;
    const mermaidConfig: MermaidConfig = JSON.parse(config);

    for (const name of names) {
        const content = await readFile(
            join(SOURCE_DIR, `${name}${MMD_EXT}`),
            "utf8",
        );
        const hash = hashSource(content, commonsHash);
        if (previousDiagrams[name]?.hash === hash)
            newDiagrams[name] = previousDiagrams[name];
        else {
            if (check) staleNames.push(name);
            else {
                if (!browser) {
                    const puppeteer = await import("puppeteer");
                    browser = await puppeteer.launch();
                }
                newDiagrams[name] = await renderOneDiagram(
                    name,
                    content,
                    hash,
                    { browser, mermaidConfig, replacements, ignored },
                );
                console.info(`${name} --> ok`);
            }
        }
    }

    const previousNames = Object.keys(previousDiagrams);
    staleNames.push(...previousNames.filter((name) => !names.includes(name)));

    if (check) {
        if (staleNames.length)
            throw new Error(
                `The following diagrams need to be rerendered ${staleNames.join(", ")}. Run npm run diagrams`,
            );
        else console.info("No changes since the last time");
    } else {
        const generated = `${EXPORT}${JSON.stringify(newDiagrams)};\n`;
        await writeFile(TARGET, generated);
        console.info("All SVG generated!");
    }
} catch (error) {
    console.error("SVG generation failed.");
    console.error(error);
    process.exitCode = 1;
} finally {
    if (browser) await browser.close();
}
