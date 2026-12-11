import React from "react";
import { Composition } from "remotion";
import { MascotVideo, MascotVideoProps } from "./MascotVideo";
import propsData from "../remotion-props.json";

export const RemotionRoot: React.FC = () => {
  const fps = 30;
  const typedProps = propsData as MascotVideoProps;

  const totalSeconds = typedProps.scenes.reduce(
    (sum, item) => sum + item.durasi_detik,
    0
  );

  return (
    <Composition
      id="YayasanSenyumMascot"
      component={MascotVideo as unknown as React.ComponentType<Record<string, unknown>>}
      durationInFrames={Math.max(30 * fps, totalSeconds * fps)}
      fps={fps}
      width={1080}
      height={1920}
      defaultProps={typedProps as unknown as Record<string, unknown>}
    />
  );
};