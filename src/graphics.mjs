import { films, sceneAt, shots, visibility, ease, ramp } from "./timeline.mjs";

// All supplied copy is escaped before it enters an SVG text node.
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const type = (x, y, value, size, color, extra = "") =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${escape(value)}</text>`;
const mono =
  'font-family="Courier New, monospace" font-weight="bold" letter-spacing="1.8"';
const bold = 'font-weight="bold" letter-spacing="-0.044em"';
const units = (s) =>
  Array.from(s).reduce(
    (n, c) =>
      n +
      (/[ilI1.,'’ :!]/.test(c)
        ? 0.32
        : /[WwMm@%]/.test(c)
          ? 0.93
          : /[A-Z0-9]/.test(c)
            ? 0.72
            : 0.58),
    0,
  );
const fit = (text, size, width) =>
  Math.min(size, width / Math.max(1, units(text)));
const line = (x, y, w, color, opacity = 1) =>
  rect(x, y, w, 2, color, `opacity="${opacity}"`);
const g = (content, attrs) => `<g ${attrs}>${content}</g>`;

function titleBlock(title, x, y, size, maxWidth, age, color) {
  const lines = title.split("\n");
  const fs = Math.min(...lines.map((s) => fit(s, size, maxWidth)));
  return lines
    .map((s, i) => {
      const t = ease(ramp(age, i * 2 - 3, 12));
      const dy = (1 - t) * fs * 0.45;
      return g(
        type(x, y + i * fs * 0.94 + dy, s, fs, color, bold),
        `opacity="${t}"`,
      );
    })
    .join("");
}

function captionBlock(copy, x, y, size, maxWidth, color) {
  const lines = [""];
  for (const word of copy.split(/\s+/)) {
    const last = lines.length - 1;
    const next = [lines[last], word].filter(Boolean).join(" ");
    if (lines[last] && units(next) * size > maxWidth) lines.push(word);
    else lines[last] = next;
  }
  return lines
    .map((s, i) =>
      type(x, y + i * size * 1.18, s, fit(s, size, maxWidth), color),
    )
    .join("");
}

export function logoBox(id) {
  if (id === "Launch") return [96, 63, 68, 53];
  return id === "VerticalAd" ? [68, 165, 56, 42] : [60, 57, 56, 42];
}

export function overlay(id, p, frame) {
  const {
    width: w,
    height: h,
    frames,
    cuts,
    box: [bx, by, bw, bh],
  } = films[id];
  const launch = id === "Launch",
    tall = id === "VerticalAd",
    i = sceneAt(id, frame),
    age = frame - cuts[i];
  const { accent: a, text: ink, background: bg } = p.brandColors;
  const [x, ly, lw, lh] = logoBox(id);
  const brandX = p.logo ? x + lw + 17 : x;
  const title = i === 3 ? p.headline : p.beats[i].title;
  const ruleY = launch ? 133 : tall ? 236 : 124;
  const kickerY = launch ? 334 : tall ? 328 : 193;
  const titleY = launch ? 493 : tall ? 471 : 297;
  const captionY = launch ? 991 : tall ? 1460 : 1102;
  const pale = (content) => g(content, 'opacity=".74"');
  const pieces = [];
  // A soft matte keeps launch titles legible across light and dark client footage.
  if (launch) pieces.push(rect(bx, by, bw, bh, "url(#matte)"));
  pieces.push(
    type(
      brandX,
      ly + lh * 0.81,
      p.shopName,
      fit(p.shopName, launch ? 44 : 37, launch ? 760 : 450),
      ink,
      bold,
    ),
  );
  pieces.push(
    pale(
      type(
        launch ? w - 96 : w - x,
        ly + lh * 0.7,
        p.location.toUpperCase(),
        launch ? 24 : 20,
        ink,
        `${mono} text-anchor="end"`,
      ),
    ),
  );
  pieces.push(line(x, ruleY, w - 2 * x, ink, 0.22));
  pieces.push(rect(x, kickerY - 18, 28, 4, a));
  pieces.push(
    type(
      x + 46,
      kickerY - 7,
      p.service.toUpperCase(),
      fit(p.service.toUpperCase(), launch ? 24 : 21, launch ? 720 : 800),
      a,
      mono,
    ),
  );
  pieces.push(
    titleBlock(
      title,
      x,
      titleY,
      launch ? 145 : tall ? 120 : 92,
      launch ? 1080 : tall ? 850 : 930,
      age,
      ink,
    ),
  );
  // Fine frame corners follow the footage, leaving the image itself uncluttered.
  pieces.push(
    `<path d="M${bx} ${by + 24}v-24h24 M${bx + bw - 24} ${by}h24v24 M${bx + bw} ${by + bh - 24}v24h-24 M${bx + 24} ${by + bh}h-24v-24" fill="none" stroke="${ink}" stroke-width="2" opacity=".48"/>`,
  );
  let marker = p.beats[i].marker;
  if (!launch) {
    const after = shots(id).find((s) => s.role === "after");
    const progress = visibility(after, frame).fraction;
    if (i < 3 && (id === "Reveal" || i > 0))
      marker = progress >= 0.5 ? p.labels.after : p.labels.before;
    if (progress > 0 && progress < 1) {
      const edge = bx + bw * progress;
      pieces.push(rect(edge - 2, by, 4, bh, a));
      pieces.push(rect(edge - 10, by + bh / 2 - 24, 20, 48, a, 'rx="8"'));
    }
  }
  if (marker) {
    const tag = marker.toUpperCase(),
      fs = launch ? 22 : 21,
      tw = tag.length * (fs * 0.61 + 1.8) + 52;
    const tx = launch ? bx + bw - tw - 24 : bx + 22,
      ty = by + bh - 68;
    pieces.push(
      rect(tx, ty, tw, 44, bg, 'opacity=".92" rx="3"'),
      rect(tx + 13, ty + 13, 4, 18, a),
      type(tx + 28, ty + 29, tag, fs, ink, mono),
    );
  }
  pieces.push(line(x, captionY - 59, w - 2 * x, ink, 0.23));
  pieces.push(line(x, captionY - 59, ((w - 2 * x) * (frame + 1)) / frames, a));
  pieces.push(
    captionBlock(
      p.beats[i].caption,
      x,
      captionY,
      launch ? 36 : tall ? 39 : 34,
      launch ? 1590 : tall ? 828 : 936,
      ink,
    ),
  );
  if (i === 3) {
    const y = launch ? 766 : tall ? 1644 : 1258,
      size = launch ? 43 : 38;
    const text = p.cta.text,
      dest = p.cta.destination,
      fs = fit(text, size, launch ? 500 : 640);
    pieces.push(type(x, y, text, fs, a, bold));
    const ax = x + units(text) * fs + 20;
    pieces.push(
      `<path d="M${ax} ${y - 2}l23-23m-21 0h21v21" fill="none" stroke="${a}" stroke-width="4"/>`,
    );
    pieces.push(
      type(
        x,
        y + 42,
        dest,
        fit(dest, launch ? 27 : 25, launch ? 650 : 820),
        ink,
        mono,
      ),
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial, Helvetica, sans-serif"><defs><linearGradient id="matte"><stop stop-color="${bg}"/><stop offset=".42" stop-color="${bg}" stop-opacity=".65"/><stop offset=".86" stop-color="${bg}" stop-opacity="0"/></linearGradient></defs>${pieces.join("")}</svg>`;
}
