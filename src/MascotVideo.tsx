import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type MascotPose =
  | "wave"
  | "greeting"
  | "explain"
  | "pointing"
  | "pointing-up"
  | "thinking"
  | "curious"
  | "heart"
  | "support"
  | "celebrate"
  | "thumbs-up"
  | "call-to-action";

export type MascotPosition = "center" | "bottom-left" | "bottom-right";
export type SceneTheme = "warm_cream" | "soft_mint" | "warm_amber";

export interface SceneItem {
  scene_ke: number;
  durasi_detik: number;
  pose_maskot: MascotPose;
  posisi_maskot: MascotPosition;
  tema_visual?: SceneTheme;
  teks_layar_headline: string;
  teks_subtitle_vo: string;
  instruksi_animasi: string;
}

export interface MascotVideoProps {
  audioVoFile: string;
  bgmFile: string;
  scenes: SceneItem[];
}

const THEME_STYLES: Record<
  SceneTheme,
  {
    background: string;
    accentColor: string;
    badgeBg: string;
    glowColor: string;
  }
> = {
  warm_cream: {
    background: "linear-gradient(165deg, #FFFDF7 0%, #FEF3C7 55%, #FDE68A 100%)",
    accentColor: "#F59E0B",
    badgeBg: "#0F172A",
    glowColor: "rgba(245, 158, 11, 0.22)",
  },
  soft_mint: {
    background: "linear-gradient(165deg, #F4FBF8 0%, #DCFCE7 55%, #BBF7D0 100%)",
    accentColor: "#059669",
    badgeBg: "#064E3B",
    glowColor: "rgba(16, 185, 129, 0.22)",
  },
  warm_amber: {
    background: "linear-gradient(165deg, #FFF7ED 0%, #FFEDD5 55%, #FED7AA 100%)",
    accentColor: "#EA580C",
    badgeBg: "#431407",
    glowColor: "rgba(234, 88, 12, 0.22)",
  },
};

const SceneSlide: React.FC<{
  scene: SceneItem;
  overallProgress: number;
}> = ({ scene, overallProgress }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const themeKey: SceneTheme = scene.tema_visual || "warm_cream";
  const theme = THEME_STYLES[themeKey];

  const fadeIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(11, durationInFrames - 10), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  const pop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 115, mass: 0.9 },
  });

  // Gerak maskot disesuaikan sedikit dengan jenis pose
  const isThinkingOrCurious =
    scene.pose_maskot === "thinking" || scene.pose_maskot === "curious";
  const isEnergetic =
    scene.pose_maskot === "celebrate" ||
    scene.pose_maskot === "wave" ||
    scene.pose_maskot === "thumbs-up";

  const bobSpeed = isEnergetic ? 7 : 10;
  const bobAmplitude = isEnergetic ? 13 : 8;
  const bobY = Math.sin(frame / bobSpeed) * bobAmplitude;
  const tiltDeg =
    Math.sin(frame / (isThinkingOrCurious ? 18 : 13)) *
    (isThinkingOrCurious ? 3.5 : 2.0);
  const glowShift = Math.cos(frame / 24) * 35;

  const headlineY = interpolate(pop, [0, 1], [28, 0]);
  const mascotScale = interpolate(pop, [0, 1], [0.82, 1]);

  const positionStyle: React.CSSProperties =
    scene.posisi_maskot === "bottom-left"
      ? { left: 48, bottom: 255 }
      : scene.posisi_maskot === "bottom-right"
      ? { right: 48, bottom: 255 }
      : { left: "50%", bottom: 265 };

  const mascotTransform =
    scene.posisi_maskot === "center"
      ? `translateX(-50%) translateY(${bobY}px) rotate(${tiltDeg}deg) scale(${mascotScale})`
      : `translateY(${bobY}px) rotate(${tiltDeg}deg) scale(${mascotScale})`;

  const shadowStyle: React.CSSProperties =
    scene.posisi_maskot === "bottom-left"
      ? { left: 280, bottom: 235 }
      : scene.posisi_maskot === "bottom-right"
      ? { right: 280, bottom: 235 }
      : { left: "50%", bottom: 235, transform: "translateX(-50%)" };

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        background: theme.background,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Ambient Light Blob */}
      <div
        style={{
          position: "absolute",
          top: -120,
          right: -100 + glowShift,
          width: 470,
          height: 470,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.glowColor} 0%, rgba(255,255,255,0) 70%)`,
        }}
      />

      {/* Top Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(15, 23, 42, 0.08)",
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(0, overallProgress * 100))}%`,
            height: "100%",
            backgroundColor: theme.accentColor,
          }}
        />
      </div>

      {/* Header & Scene Counter */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: "56px 52px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            backgroundColor: theme.badgeBg,
            color: "#FFFFFF",
            padding: "12px 24px",
            borderRadius: 999,
            fontSize: 25,
            fontWeight: 700,
          }}
        >
          Yayasan Senyum Bali
        </div>
        <div
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.88)",
            color: "#0F172A",
            border: "1px solid rgba(15, 23, 42, 0.1)",
            padding: "10px 20px",
            borderRadius: 999,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          Scene {scene.scene_ke} • {scene.durasi_detik}s
        </div>
      </div>

      {/* Headline Card */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          margin: "36px 52px 0",
          backgroundColor: "#FFFFFF",
          borderRadius: 32,
          padding: "38px 40px",
          border: "2px solid rgba(15, 23, 42, 0.06)",
          boxShadow: "0 24px 50px -12px rgba(15, 23, 42, 0.12)",
          transform: `translateY(${headlineY}px)`,
        }}
      >
        <div
          style={{
            width: 60,
            height: 6,
            borderRadius: 999,
            backgroundColor: theme.accentColor,
            marginBottom: 18,
          }}
        />
        <h1
          style={{
            margin: 0,
            fontSize: 54,
            lineHeight: 1.18,
            fontWeight: 800,
            color: "#0F172A",
          }}
        >
          {scene.teks_layar_headline}
        </h1>
      </div>

      {/* Ground Shadow */}
      <div
        style={{
          position: "absolute",
          width: 260,
          height: 34,
          borderRadius: "50%",
          backgroundColor: "rgba(15, 23, 42, 0.14)",
          filter: "blur(6px)",
          ...shadowStyle,
        }}
      />

      {/* Mascot Pose Image */}
      <Img
        src={staticFile(`mascot/${scene.pose_maskot}.png`)}
        style={{
          position: "absolute",
          zIndex: 3,
          width: 470,
          height: "auto",
          transform: mascotTransform,
          ...positionStyle,
        }}
      />

      {/* Voice Over Subtitle */}
      <div
        style={{
          position: "absolute",
          zIndex: 4,
          left: 44,
          right: 44,
          bottom: 92,
          backgroundColor: "rgba(15, 23, 42, 0.92)",
          color: "#FFFFFF",
          padding: "24px 32px",
          borderRadius: 24,
          textAlign: "center",
          fontSize: 32,
          lineHeight: 1.38,
          fontWeight: 600,
        }}
      >
        {scene.teks_subtitle_vo}
      </div>
    </AbsoluteFill>
  );
};

export const MascotVideo: React.FC<MascotVideoProps> = ({
  audioVoFile,
  bgmFile,
  scenes,
}) => {
  const { fps } = useVideoConfig();
  const totalFrames = Math.max(
    1,
    scenes.reduce(
      (sum, item) => sum + Math.max(1, Math.round(item.durasi_detik * fps)),
      0
    )
  );

  let currentStartFrame = 0;

  return (
    <AbsoluteFill>
      {audioVoFile && (
        <Audio src={staticFile(`audio/${audioVoFile}`)} volume={1.0} />
      )}
      {bgmFile && (
        <Audio src={staticFile(`audio/${bgmFile}`)} volume={0.14} loop />
      )}

      {scenes.map((scene) => {
        const durationInFrames = Math.max(1, Math.round(scene.durasi_detik * fps));
        const from = currentStartFrame;
        currentStartFrame += durationInFrames;
        const overallProgress = from / totalFrames;

        return (
          <Sequence
            key={scene.scene_ke}
            from={from}
            durationInFrames={durationInFrames}
          >
            <SceneSlide scene={scene} overallProgress={overallProgress} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};