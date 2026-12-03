# X24 DEPT. Films

Three Remotion templates for automotive shops and the agency that helps them book installs. The launch preset introduces **The Booked Job System**. The other presets use a fictional shop, Apex Film Studio, to demonstrate client creative.

| Composition ID | Frame | Runtime at 30 fps | Edit |
| --- | --- | --- | --- |
| `Launch` | 1920 × 1080 | 18 seconds | Missed call, text-back, booking and reviews, agency CTA |
| `VerticalAd` | 1080 × 1920 | 13 seconds | Hook, factory glass, timed tint wipe, booking CTA |
| `Reveal` | 1080 × 1350 | 11 seconds | Before hold, slow comparison wipe, after hold, CTA |

Watch the smaller edit proofs: [Launch](previews/launch-preview.mp4) · [Vertical ad](previews/ad-preview.mp4) · [Before/after reveal](previews/reveal-preview.mp4). These proofs were encoded from the shared timeline and graphics with FFmpeg. The render commands below use Remotion.

## First render

Install Node.js 20 or newer and use a terminal in this folder. The first install and first Remotion render need internet access for packages and the render browser.

```sh
npm install
npm run check
npm run studio
```

Studio opens the three example compositions. Use a second terminal to export an MP4.

```sh
npm run render -- Launch
npm run render -- VerticalAd
npm run render -- Reveal
```

The outputs are `out/launch.mp4`, `out/ad.mp4`, and `out/reveal.mp4`. Each includes burned-in captions and the selected sound cues.

## Render for a new shop

1. Copy the closest preset in `props/`. Use `launch.json` for an agency or shop launch, `ad.json` for Reels, or `reveal.json` for a feed comparison.
2. Put the shop's video and optional transparent logo under `public/shops/<shop>/`. Put a matched before/after pair on the same starting frame. For PPF, use a close-up of the film edge on the same panel. For ceramic coating, use the same hood, light and camera position to show the finish or water behavior.
3. Edit the copied JSON. Replace the brand, service, footage paths, beat titles, captions, headline and CTA. Use the client's booking URL, phone number or DM keyword for the destination. The CTA is displayed on screen. Add the corresponding link on the publishing platform when posting.
4. Preview and render with the same JSON. These examples assume you named your copy `props/valley-ad.json`.

```sh
npm run check -- VerticalAd props/valley-ad.json
npm run studio -- --props=props/valley-ad.json
npm run render -- VerticalAd props/valley-ad.json out/valley-tint.mp4
```

Select **VerticalAd** in Studio for this example. Custom files can also live outside the repo. Quote paths that contain spaces.

### Props

| Key | What to supply |
| --- | --- |
| `shopName`, `location`, `service` | Masthead, market and service line. Change all three for a client shop. |
| `logo` | A transparent PNG or SVG path relative to `public/`. Set to `""` for a text-only wordmark. The sample X24 monogram is a demo asset. |
| `brandColors` | Six-digit hex values for `background`, `text` and `accent`. Choose text and accent colors that read clearly on the background. |
| `clips` | Local video paths relative to `public/`, e.g. `"after": "shops/valley/ppf-after.mp4"`. H.264 MP4 works for the included setup. |
| `beats` | Four scenes in timeline order. The first three each take a `title`, and all four take a `caption`. An optional `marker` adds a short on-image label. |
| `headline` | Closing headline. Headlines and beat titles accept one or two lines. Use a JSON `\n` for an intentional line break. |
| `labels.before`, `labels.after` | On-image comparison labels, e.g. “Untreated paint” and “Coated paint.” The comparison switches labels as the wipe crosses the midpoint. |
| `cta.text`, `cta.destination` | Closing action and where to take it. Keep the action short, e.g. “Book a PPF consult.” |
| `sound` | `enabled` and `volume` (0–1). Optionally supply a `files` object with paths for `ignition`, `sweep`, or `confirm`. Unspecified cues use the bundled WAVs. |

All example footage is muted. The first beat gets a short impact, the middle cuts use a sweep, and the closing card lands on a two-note confirmation. Replacement cues play for up to one second per trigger. Captions use the beat timing and remain readable with sound off.

### Shot lengths and framing

| Template | Source coverage to provide, rounded up |
| --- | --- |
| Launch | `hero` 5 seconds, `detail` 6 seconds, `after` 5 seconds. The closing hero restarts from its first frame. |
| VerticalAd | `hero` 3 seconds, `before` 5 seconds, `after` 11 seconds. The comparison clock starts at 2.6 seconds for both clips. |
| Reveal | `before` 6 seconds, `after` 11 seconds. Both start at the beginning of the film. |

Trim the sources to the preferred in-points before importing. The picture window center-crops the source to fill. Keep the treatment area near the center and check the wipe in Studio. Explicit clip roles let you reskin the same timeline for tint, PPF or ceramic. The bundled motion clips use an AI-generated car image with simulated tint. Use the shop's actual matched footage for a customer result.

### Files and rendering

- `src/index.jsx` registers the compositions, places media and schedules sound.
- `src/timeline.mjs` controls picture windows, shot lengths, wipes, sound timing and overall runtime.
- `src/graphics.mjs` draws the frame-accurate typography, captions, comparison edge and CTA.
- `src/props.mjs` validates the text, brand and media settings. `npm run check` also verifies local asset paths.
- `public/demo/` contains self-contained demo media. `public/sfx/` contains original synthesized effects.

For a quick smaller proof, append `--scale=0.4` after the output path. To render a selected frame with the Remotion CLI:

```sh
npx remotion still src/index.jsx VerticalAd out/valley-still.png --props=props/valley-ad.json --frame=190
```

The included GitHub Actions workflow can render all three presets on demand. Open **Actions → Render films → Run workflow**. Each job uploads its H.264 MP4 as a downloadable artifact.

[Remotion CLI reference](https://www.remotion.dev/docs/cli/render)
