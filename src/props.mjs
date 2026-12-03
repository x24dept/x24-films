export function validateProps(p, id) {
  const fail = (message) => {
    throw new Error(message);
  };
  const string = (value, key, max) => {
    if (typeof value !== "string" || !value.trim() || value.length > max)
      fail(`${key} must contain 1–${max} characters.`);
  };
  const headline = (value, key) => {
    string(value, key, 70);
    const lines = value.split("\n");
    if (
      lines.length > 2 ||
      lines.some((line) => !line.trim() || line.length > 36)
    )
      fail(`${key} accepts one or two lines, up to 36 characters per line.`);
  };
  const asset = (path, key) => {
    string(path, key, 240);
    if (
      /^[a-z]+:|^\/|\\|[?#]/i.test(path) ||
      path.split("/").some((part) => !part || part === "." || part === "..")
    )
      fail(`${key} must be a relative file path beneath public/.`);
  };
  string(p.shopName, "shopName", 45);
  string(p.location, "location", 32);
  string(p.service, "service", 42);
  for (const key of ["background", "accent", "text"]) {
    if (!/^#[\da-f]{6}$/i.test(p.brandColors?.[key]))
      fail(`brandColors.${key} needs a six-digit hex color.`);
  }
  if (p.logo !== "") asset(p.logo, "logo");
  headline(p.headline, "headline");
  string(p.cta?.text, "cta.text", 36);
  string(p.cta?.destination, "cta.destination", 52);
  if (!Array.isArray(p.beats) || p.beats.length !== 4)
    fail("Supply four beats.");
  p.beats.forEach((beat, i) => {
    if (i < 3) headline(beat?.title, `beats[${i}].title`);
    string(beat?.caption, `beats[${i}].caption`, 80);
    if (beat.marker) string(beat.marker, `beats[${i}].marker`, 25);
  });
  if (id !== "Launch")
    for (const key of ["before", "after"])
      string(p.labels?.[key], `labels.${key}`, 24);
  const roles =
    id === "Launch"
      ? ["hero", "detail", "after"]
      : id === "VerticalAd"
        ? ["hero", "before", "after"]
        : ["before", "after"];
  for (const role of roles) asset(p.clips?.[role], `clips.${role}`);
  if (
    typeof p.sound?.enabled !== "boolean" ||
    !Number.isFinite(p.sound.volume) ||
    p.sound.volume < 0 ||
    p.sound.volume > 1
  )
    fail("sound needs an enabled boolean and a volume between 0 and 1.");
  for (const [name, path] of Object.entries(p.sound.files ?? {})) {
    if (!["ignition", "sweep", "confirm"].includes(name))
      fail(`Unknown sound cue: ${name}`);
    asset(path, `sound.files.${name}`);
  }
  return p;
}
