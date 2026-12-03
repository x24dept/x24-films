export const films = {
  Launch: {
    preset: "launch",
    width: 1920,
    height: 1080,
    frames: 540,
    cuts: [0, 132, 276, 402],
    box: [600, 158, 1224, 730],
  },
  VerticalAd: {
    preset: "ad",
    width: 1080,
    height: 1920,
    frames: 390,
    cuts: [0, 78, 165, 267],
    box: [68, 674, 944, 680],
  },
  Reveal: {
    preset: "reveal",
    width: 1080,
    height: 1350,
    frames: 330,
    cuts: [0, 60, 168, 231],
    box: [60, 409, 960, 613],
  },
};

export const fps = 30;
export const clamp = (value) => Math.max(0, Math.min(1, value));
export const ramp = (frame, start, length) => clamp((frame - start) / length);
export const ease = (t) => t * t * (3 - 2 * t);

export function sceneAt(id, frame) {
  return films[id].cuts.findLastIndex((cut) => frame >= cut);
}

// The two comparison clips share a sequence origin, so a moving camera stays in sync.
export function shots(id) {
  const { cuts, frames } = films[id];
  if (id === "Launch") {
    return ["hero", "detail", "after", "hero"].map((role, i) => ({
      role,
      from: cuts[i],
      until: i < 3 ? cuts[i + 1] + 12 : frames,
      fade: i > 0,
    }));
  }
  const origin = id === "Reveal" ? 0 : cuts[1];
  const wipe = id === "Reveal" ? cuts[1] : cuts[2];
  const length = id === "Reveal" ? 90 : 38;
  const intro =
    id === "VerticalAd" ? [{ role: "hero", from: 0, until: origin + 10 }] : [];
  return [
    ...intro,
    {
      role: "before",
      from: origin,
      until: wipe + length + 1,
      fade: origin > 0,
    },
    { role: "after", from: origin, until: frames, wipe, length },
  ];
}

export function visibility(shot, frame) {
  if (frame < shot.from || frame >= shot.until)
    return { opacity: 0, fraction: 0 };
  return {
    opacity: shot.fade ? ease(ramp(frame, shot.from, 10)) : 1,
    fraction:
      shot.wipe === undefined ? 1 : ease(ramp(frame, shot.wipe, shot.length)),
  };
}

export function soundCues(id) {
  const [, a, b, c] = films[id].cuts;
  return [
    [0, "ignition"],
    [a, "sweep"],
    [b, "sweep"],
    [c, "confirm"],
  ];
}
