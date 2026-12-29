// The channel's saved videos, the featured one, and what goes with each.
import { getCollection } from "astro:content";
import picks from "../data/video-picks.json";
import saved from "../data/videos.json";

export const videos = saved;
export const featured = videos.find(({ id }) => id === picks.featured) ?? videos[0];

/** The video that shows a tool in use. */
export const toolVideo = (tool: string) =>
  videos.find(({ id }) => id === (picks.tools as Record<string, string>)[tool]);

/** The tool or guide a video is about, if there is one. */
export async function matchFor(video: string) {
  const tool = (await getCollection("tools")).find(({ id }) => toolVideo(id)?.id === video);
  if (tool) return { label: `See ${tool.data.name}`, href: `/tools/${tool.id}/` };
  const guide = (await getCollection("blog")).find(({ data }) => data.youtubeId === video);
  return guide && { label: "Read the guide", href: `/blog/${guide.id}/` };
}

export const videoDate = (published: string) =>
  new Date(published).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
