// PROTOTYPE: theme switch, click-to-load videos, exposure demo, box flip.
const root = document.documentElement;
document.querySelectorAll<HTMLButtonElement>("[data-theme-btn]").forEach((b) => {
  const dark = () => (root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  const paint = () => { b.setAttribute("aria-pressed", String(dark())); };
  b.onclick = () => { root.dataset.theme = dark() ? "light" : "dark"; localStorage.protoTheme = root.dataset.theme; document.querySelectorAll("[data-theme-btn]").forEach((x) => x.setAttribute("aria-pressed", String(dark()))); };
  paint();
});

document.querySelectorAll<HTMLButtonElement>("[data-video]").forEach((b) => {
  b.onclick = () => {
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1`;
    f.title = b.dataset.title!; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.className = "video-frame"; b.replaceWith(f); f.focus();
  };
});

// Exposure: decode the real V-Log frame to stops around 18% gray, then color it like the LUT tool does.
const vlogToStops = (v: number) => {
  const lin = v < 0.181 ? (v - 0.125) / 5.6 : 10 ** ((v - 0.598206) / 0.241514) - 0.00873;
  return Math.log2(Math.max(lin, 0.0005) / 0.18);
};
// Measured from the real LUT Builder frame: grayscale picture with color bands at chosen levels (8-bit log luma).
type RGB = [number, number, number];
const zones: { max: number; name: string; rgb?: RGB }[] = [
  { max: 24, name: "Black" }, { max: 35, name: "Deep shadow", rgb: [52, 44, 190] }, { max: 47, name: "Shadow", rgb: [140, 58, 190] },
  { max: 89, name: "Dark" }, { max: 102, name: "Low tone", rgb: [226, 140, 148] }, { max: 129, name: "Middle" },
  { max: 141, name: "Skin", rgb: [160, 226, 46] }, { max: 154, name: "Light" }, { max: 166, name: "Bright", rgb: [34, 112, 64] },
  { max: 222, name: "White" }, { max: 999, name: "Clipping", rgb: [232, 60, 44] },
];
const zoneOf = (y: number) => zones.findIndex((z) => y < z.max);
const curve = [[0, 0], [50, 18], [85, 57], [105, 95], [125, 130], [150, 187], [168, 246], [255, 255]];
const gray = (y: number): RGB => { const i = Math.max(1, curve.findIndex((c) => c[0] >= y)); const [a, b] = [curve[i - 1], curve[i]]; const g = a[1] + ((y - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); return [g, g, g]; };
const colorOf = (y: number): RGB => zones[zoneOf(y)].rgb ?? gray(Math.min(255, Math.max(0, y)));
const STOP = 18.5; // one stop in 8-bit V-Log code values
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

document.querySelectorAll<HTMLElement>("[data-exposure]").forEach(async (rig) => {
  const canvas = rig.querySelector("canvas")!;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const [w, h] = [canvas.width, canvas.height];
  const grab = (i: HTMLImageElement) => { g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
  const log = await load(rig.dataset.log!), normal = await load(rig.dataset.normal!);
  const logPx = grab(log), normalPx = grab(normal);
  const luma = new Uint8ClampedArray(w * h);
  for (let i = 0; i < luma.length; i++) luma[i] = 0.2126 * logPx.data[i * 4] + 0.7152 * logPx.data[i * 4 + 1] + 0.0722 * logPx.data[i * 4 + 2];
  const ev = rig.querySelector<HTMLInputElement>("[data-ev]");
  const split = rig.querySelector<HTMLInputElement>("[data-split]");
  const out = g.createImageData(w, h);
  const draw = () => {
    const shift = ev ? Number(ev.value) : 0;
    const mode = rig.querySelector<HTMLInputElement>("[data-mode]:checked")?.value ?? "false";
    const cut = split ? (Number(split.value) / 100) * w : mode === "false" ? 0 : w;
    const src = mode === "log" ? logPx.data : normalPx.data;
    const colors = Array.from({ length: 256 }, (_, v) => colorOf(v + shift * STOP));
    const gain = 2 ** shift;
    const tone = Array.from({ length: 256 }, (_, v) => mode === "log" ? Math.min(255, Math.max(0, v + shift * STOP)) : 255 * Math.min(1, (v / 255) ** 2.2 * gain) ** (1 / 2.2));
    for (let i = 0; i < luma.length; i++) {
      const o = i * 4;
      if (i % w < cut) { out.data[o] = tone[src[o]]; out.data[o + 1] = tone[src[o + 1]]; out.data[o + 2] = tone[src[o + 2]]; }
      else { const c = colors[luma[i]]; out.data[o] = c[0]; out.data[o + 1] = c[1]; out.data[o + 2] = c[2]; }
      out.data[o + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    rig.style.setProperty("--split", `${split?.value ?? 0}%`);
    const label = rig.querySelector("[data-ev-out]");
    if (label) label.textContent = shift === 0 ? "As shot" : `${Math.abs(shift)} ${Math.abs(shift) === 1 ? "stop" : "stops"} ${shift > 0 ? "brighter" : "darker"}`;
    if (ev) ev.setAttribute("aria-valuetext", label?.textContent ?? "");
    const skin = rig.querySelector("[data-skin]");
    if (skin) skin.textContent = shift > 1 ? "Skin is running hot" : shift < -1 ? "Skin is too dark" : "Skin is in a good place";
  };
  rig.querySelectorAll("input").forEach((i) => i.addEventListener("input", draw));
  draw(); rig.dataset.ready = "";
  const read = rig.querySelector("[data-probe]");
  if (read) for (const type of ["pointermove", "pointerdown"] as const) canvas.addEventListener(type, (e) => {
    const b = canvas.getBoundingClientRect();
    const scale = Math.max(b.width / w, b.height / h);
    const x = Math.floor((e.clientX - b.left - (b.width - w * scale) / 2) / scale), y = Math.floor((e.clientY - b.top - (b.height - h * scale) / 2) / scale);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const v = luma[y * w + x], s = vlogToStops(v / 255), z = zoneOf(v);
    read.textContent = `${zones[z].name}, about ${s >= 0 ? "+" : "−"}${Math.abs(s).toFixed(1)} stops`;
    document.querySelectorAll("[data-zone]").forEach((c) => c.toggleAttribute("data-on", Number((c as HTMLElement).dataset.zone) === z));
  });
});

document.querySelectorAll<HTMLElement>("[data-gate]").forEach((el) => {
  const i = el.querySelector("input")!; const p = () => el.toggleAttribute("data-on", i.checked); i.oninput = p; p();
});
document.querySelectorAll<HTMLElement>("[data-archive]").forEach((el) => {
  const i = el.querySelector("input")!; const p = () => el.style.setProperty("--q", String(Number(i.value) / 100)); i.oninput = p; p();
});
document.querySelectorAll<HTMLElement>("[data-box]").forEach((box) => {
  const [front, back] = [box.querySelector<HTMLElement>(".front")!, box.querySelector<HTMLElement>(".back")!];
  const turn = (on: boolean, focus = true) => {
    box.toggleAttribute("data-turned", on); front.inert = on; back.inert = !on;
    if (focus) (on ? back : front).querySelector<HTMLElement>("button")!.focus({ preventScroll: true });
  };
  front.querySelector("button")!.onclick = () => { document.querySelectorAll<HTMLElement>("[data-box][data-turned] .back button").forEach((b) => b.click()); turn(true); };
  back.querySelector("button")!.onclick = () => turn(false);
  box.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.hasAttribute("data-turned")) turn(false); });
  turn(false, false);
});
export {};
