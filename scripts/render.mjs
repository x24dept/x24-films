import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { check, root } from "./check.mjs";
import { films } from "../src/timeline.mjs";

try {
  const [id, jsonPath, output, ...flags] = process.argv.slice(2);
  if (!Object.hasOwn(films, id))
    throw new Error(
      "Usage: npm run render -- <Launch|VerticalAd|Reveal> [props.json] [out/file.mp4] [Remotion flags]",
    );
  const preset = resolve(
    jsonPath ?? resolve(root, "props", films[id].preset + ".json"),
  );
  const target = resolve(
    output ?? resolve(root, "out", films[id].preset + ".mp4"),
  );
  check(id, preset);
  mkdirSync(dirname(target), { recursive: true });
  const cliDir = resolve(root, "node_modules/@remotion/cli");
  const { bin } = JSON.parse(
    readFileSync(resolve(cliDir, "package.json"), "utf8"),
  );
  const cli = resolve(cliDir, typeof bin === "string" ? bin : bin.remotion);
  const result = spawnSync(
    process.execPath,
    [
      cli,
      "render",
      "src/index.jsx",
      id,
      target,
      `--props=${preset}`,
      "--codec=h264",
      ...flags,
    ],
    { cwd: root, stdio: "inherit" },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
