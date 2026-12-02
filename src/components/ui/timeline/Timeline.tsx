import type { Locale } from "@/content";
import { toTimelinePoints } from "@/lib/timeline";
import { getProjects } from "@/content";
import { TimelineView } from "./TimelineView";
import { TimelineList } from "./TimelineList";

export const Timeline = ({ lang }: { lang: Locale }) => {
    const projects = getProjects(lang);
    const timelinePoints = toTimelinePoints(projects);
    const today = new Date();
    return (
        <>
            <div className="max-lg:hidden">
                <TimelineView points={timelinePoints} today={today} />
            </div>
            <TimelineList points={timelinePoints} today={today} />
        </>
    );
};
