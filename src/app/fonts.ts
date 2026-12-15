import { Inter, IBM_Plex_Mono } from "next/font/google";

export const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    style: ["normal", "italic"],
    display: "swap",
    axes: ["opsz"],
});

export const ibmPlexMono = IBM_Plex_Mono({
    weight: ["400", "500", "600"],
    variable: "--font-ibm-mono",
    subsets: ["latin"],
});
