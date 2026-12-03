import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  OffthreadVideo,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import launch from "../props/launch.json";
import ad from "../props/ad.json";
import reveal from "../props/reveal.json";
import { films, fps, shots, soundCues, visibility } from "./timeline.mjs";
import { logoBox, overlay } from "./graphics.mjs";
import { validateProps } from "./props.mjs";

function Film({ id, settings }) {
  const frame = useCurrentFrame();
  const {
    box: [left, top, width, height],
  } = films[id];
  const [logoX, logoY, logoW, logoH] = logoBox(id);
  return (
    <AbsoluteFill style={{ backgroundColor: settings.brandColors.background }}>
      {shots(id).map((shot) => {
        const { opacity, fraction } = visibility(shot, frame);
        if (fraction === 0 || opacity === 0) return null;
        return (
          <Sequence
            key={shot.from + "-" + shot.role}
            from={shot.from}
            durationInFrames={shot.until - shot.from}
            layout="none"
          >
            <div
              style={{
                position: "absolute",
                left,
                top,
                width,
                height,
                overflow: "hidden",
                opacity,
                clipPath: `inset(0 ${100 * (1 - fraction)}% 0 0)`,
              }}
            >
              <OffthreadVideo
                src={staticFile(settings.clips[shot.role])}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </Sequence>
        );
      })}
      <div
        style={{ position: "absolute", inset: 0 }}
        dangerouslySetInnerHTML={{ __html: overlay(id, settings, frame) }}
      />
      {settings.logo && (
        <Img
          src={staticFile(settings.logo)}
          style={{
            position: "absolute",
            left: logoX,
            top: logoY,
            width: logoW,
            height: logoH,
            objectFit: "contain",
          }}
        />
      )}
      {settings.sound.enabled &&
        soundCues(id).map(([at, cue]) => (
          <Sequence
            key={at}
            from={at}
            durationInFrames={Math.min(30, films[id].frames - at)}
            layout="none"
          >
            <Audio
              src={staticFile(settings.sound.files?.[cue] ?? `sfx/${cue}.wav`)}
              volume={settings.sound.volume}
            />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
}

const defaults = { Launch: launch, VerticalAd: ad, Reveal: reveal };
const templates = Object.fromEntries(
  Object.keys(films).map((id) => [
    id,
    (props) => <Film id={id} settings={props} />,
  ]),
);
function Root() {
  return (
    <>
      {Object.entries(films).map(([id, spec]) => (
        <Composition
          key={id}
          id={id}
          component={templates[id]}
          defaultProps={defaults[id]}
          width={spec.width}
          height={spec.height}
          durationInFrames={spec.frames}
          fps={fps}
          calculateMetadata={({ props }) => ({
            props: validateProps(props, id),
          })}
        />
      ))}
    </>
  );
}
registerRoot(Root);
