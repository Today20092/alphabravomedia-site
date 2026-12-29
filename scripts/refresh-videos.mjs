// Adds new full-length YouTube videos to src/data/videos.json and updates changed titles.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { load } from "cheerio";

const feedUrl = "https://www.youtube.com/feeds/videos.xml?channel_id=UCVAZXZ90b8aw3i1MQngo_WQ";
const listFile = new URL("../src/data/videos.json", import.meta.url);

/** Returns the new list. Throws, so nothing is saved, when the feed isn't what we expect. */
export async function mergeVideos(saved, feedXml, checkFullLength) {
  const $ = load(feedXml, { xml: true });
  const uploads = $("feed > entry")
    .toArray()
    .map((entry) => ({
      id: $(entry).children("yt\\:videoId").text(),
      title: $(entry).children("title").text().trim(),
      published: $(entry).children("published").text().slice(0, 10),
    }));
  if (
    !uploads.length ||
    !uploads.every(
      (v) => /^[\w-]{11}$/.test(v.id) && v.title && /^\d{4}-\d\d-\d\d$/.test(v.published),
    )
  ) {
    throw new Error("The YouTube feed is empty or has an unexpected format");
  }
  const videos = saved.map((video) => ({
    ...video,
    title: uploads.find((u) => u.id === video.id)?.title ?? video.title,
  }));
  for (const upload of uploads) {
    if (!videos.some((v) => v.id === upload.id) && (await checkFullLength(upload.id)))
      videos.push(upload);
  }
  return videos.sort((a, b) => b.published.localeCompare(a.published));
}

/** YouTube sends a full video from /shorts/ to its watch page. Any other answer is a Short or unclear. */
export async function isFullLength(id, get = fetch) {
  try {
    const response = await get(`https://www.youtube.com/shorts/${id}`, { redirect: "manual" });
    const target = new URL(response.headers.get("location") ?? "", "https://www.youtube.com");
    if (response.status !== 200 && target.pathname !== "/watch")
      console.warn(
        `${id}: can't tell if this is a Short (${response.status}), trying again next time`,
      );
    return target.pathname === "/watch" && target.searchParams.get("v") === id;
  } catch (error) {
    console.warn(`${id}: can't tell if this is a Short (${error.message}), trying again next time`);
    return false;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const response = await fetch(feedUrl);
  if (!response.ok) throw new Error(`The YouTube feed answered ${response.status}`);
  const before = readFileSync(listFile, "utf8").replaceAll("\r\n", "\n");
  const after = `${JSON.stringify(await mergeVideos(JSON.parse(before), await response.text(), isFullLength), null, 2)}\n`;
  if (after === before) console.log("No new videos");
  else {
    writeFileSync(listFile, after);
    console.log("Video list updated");
  }
}
