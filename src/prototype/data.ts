// PROTOTYPE: throwaway content for comparing three designs. Facts come from each tool's README.
export const designs = [
  { id: "chart", label: "A. Test Chart" },
  { id: "rack", label: "B. Control Rack" },
  { id: "shelf", label: "C. Software Shelf" },
] as const;
export const pages = [
  { id: "home", label: "Home" },
  { id: "tool", label: "Tool" },
  { id: "guide", label: "Guide" },
] as const;

export type Tool = { id: string; name: string; line: string; runs: string; version?: string; early?: boolean; headline?: boolean; href: string; cta: string };
const gh = "https://github.com/Today20092/";
const apps = "https://today20092.github.io/";
export const tools: Tool[] = [
  { id: "lut", name: "False Color LUT Builder", line: "See exposure as color on your camera or monitor.", runs: "Runs in your browser", headline: true, href: `${apps}lut_builder/`, cta: "Open LUT Builder" },
  { id: "clean", name: "CleanSlate", line: "Turns each podcast mic down while its speaker is silent.", runs: "Windows, macOS, Linux", version: "1.0.0", headline: true, href: `${gh}podcast-bleed-reducer#download`, cta: "Download CleanSlate" },
  { id: "archive", name: "ArchiveBench", line: "Finds the smallest archive files you can live with, tested on your own footage.", runs: "Windows. macOS and Linux are experimental", version: "0.2.0", headline: true, href: `${gh}ArchiveBench`, cta: "Get ArchiveBench" },
  { id: "bitrate", name: "Bitrate Comparison", line: "Compare file sizes at different video bitrates.", runs: "Runs in your browser", href: `${apps}video-bitrate-site/`, cta: "Open it" },
  { id: "rate", name: "Rate Control Field Guide", line: "Which rate control to pick when you export.", runs: "Runs in your browser", href: `${apps}rate-control-field-guide/`, cta: "Open it" },
  { id: "waft", name: "Waft", line: "Send files to your devices and people nearby. No account.", runs: "Desktop, Android, web", version: "0.15.0", href: "https://usewaft.app", cta: "Get Waft" },
  { id: "time", name: "Resolve Time Tracker", line: "Records editing time per DaVinci Resolve project.", runs: "Alpha. No installer yet", early: true, href: `${gh}Davinci-Resolve-TimeTracker`, cta: "See progress" },
  { id: "cut", name: "CutNotes", line: "Self-hosted video review with timestamped comments.", runs: "No release yet", early: true, href: `${gh}cutnotes`, cta: "See progress" },
];
export const headline = tools.filter((t) => t.headline);
export const small = tools.filter((t) => !t.headline && !t.early);
export const early = tools.filter((t) => t.early);

export const videos = [
  { id: "lGROb3cuoWk", title: "AI Agents Are Your Hands in the Computer", date: "Dec 2026" },
  { id: "oFnxlYZ92qg", title: "Need a False Color LUT? Make it for free in this web browser tool", date: "Oct 2026" },
  { id: "Tumeje13o5g", title: "Stop Using Gates! This is the better way to remove microphone bleed", date: "Oct 2026" },
  { id: "2ShSUSVOUfM", title: "Stop buying LUTs. spektrafilm does it for free", date: "Oct 2026" },
  { id: "4DTYMQkXb6g", title: "3 Mistakes I Made Shooting Videos for Clients", date: "Sep 2026" },
  { id: "Yc90VkW9h2U", title: "Which Rate Control Should You ACTUALLY Use in DaVinci Resolve?", date: "Sep 2026" },
];
export const guides = [
  { slug: "free-film-color-spektrafilm-lumix", title: "You don't need to buy LUTs to get great film color", about: "Free film looks for Panasonic cameras", date: "Oct 2026" },
  { slug: "davinci-resolve-media-management-archive-workflow", title: "How to archive projects with DaVinci Resolve Media Management", about: "Smaller finished projects", date: "May 2026" },
  { slug: "false-color-lut-generator", title: "False Color LUT Builder", about: "Read exposure with color", date: "Mar 2026" },
  { slug: "yahala-usa-ai-built-astro-link-hub", title: "Building Ya Hala's AI-assisted Astro link hub", about: "A small site, start to finish", date: "Jun 2026" },
];
export const steps = [
  ["Match your camera", "Choose the log and gamut you record in, your display, and a cube size your camera or monitor accepts."],
  ["Pick how to measure", "Use stops around 18% gray, IRE signal levels, or continuous color zones."],
  ["Set the colors", "Adjust the bands or start from a palette. The preview stays in view while you scroll."],
  ["Save the LUT", "Generate a .cube file. Export JSON too if you want a backup of your setup."],
  ["Check it on camera", "Load the LUT, then confirm it against a gray reference before you rely on it."],
];
export const nav = ["Tools", "Videos", "Guides", "Gear", "About"];
export const youtube = "https://youtube.com/@alphabravomedia";
export const promise = "Free video tools, made by someone who needed them.";
export const intro = "I'm Ayoub, a videographer in Tampa. When a job needs a tool that doesn't exist, I build it, give it away and show you how to use it.";
// Only the chosen design has these.
export const morePages = [["tools", "All tools"], ["videos", "Videos"], ["guides", "Guides"], ["gear", "Gear"], ["item", "Gear item"], ["about", "About"], ["contact", "Contact"], ["missing", "404"]].map(([id, label]) => ({ id, label }));
