import type { ProjectKey } from "../../.velite/project-keys";

export type OfferKey = "site" | "app" | "training" | "odoo";

interface Offer {
    name: OfferKey;
    projects: ProjectKey[];
}

export const OFFERS: Offer[] = [
    { name: "site", projects: ["ab-decowood", "cpfb"] },
    { name: "app", projects: ["elausys", "helpdesk-flask"] },
    {
        name: "training",
        projects: [
            "pser",
            "ulb-pharmacy-simulation",
            "save-lives",
            "first-aid-app",
        ],
    },
    { name: "odoo", projects: ["odoo-modules"] },
];
