import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { validateProps } from "../src/props.mjs";
import { films, shots, soundCues } from "../src/timeline.mjs";

export const root = fileURLToPath(new URL("../", import.meta.url));
export function check(id, filename) {
  if (!Object.hasOwn(films, id))
    throw new Error("Choose Launch, VerticalAd or Reveal.");
  const props = validateProps(JSON.parse(readFileSync(filename, "utf8")), id);
  const paths = shots(id).map((s) => props.clips[s.role]);
  if (props.logo) paths.push(props.logo);
  if (props.sound.enabled)
    paths.push(
      ...soundCues(id).map(
        ([, cue]) => props.sound.files?.[cue] ?? `sfx/${cue}.wav`,
      ),
    );
  for (const path of new Set(paths)) {
    const resolved = resolve(root, "public", path);
    if (!existsSync(resolved) || !statSync(resolved).isFile())
      throw new Error(`Missing asset: public/${path}`);
  }
  return props;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const [id, file] = process.argv.slice(2);
    const jobs = id
      ? [[id, file]]
      : Object.entries(films).map(([name, { preset }]) => [
          name,
          resolve(root, "props", preset + ".json"),
        ]);
    for (const [name, path] of jobs) {
      check(name, path);
      console.log(name + " props and assets OK");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
