"use client";

import { Player } from "@remotion/player";
import {
  DiagnosticShowcase,
  type DiagnosticPresetProps,
} from "@/remotion/DiagnosticShowcase";

interface RemotionPlayerClientProps {
  inputProps: DiagnosticPresetProps;
  autoPlay: boolean;
}

export default function RemotionPlayerClient({
  inputProps,
  autoPlay,
}: RemotionPlayerClientProps) {
  return (
    <Player
      key={inputProps.carName}
      component={DiagnosticShowcase}
      inputProps={inputProps}
      durationInFrames={240}
      compositionWidth={1280}
      compositionHeight={720}
      fps={30}
      controls={false}
      clickToPlay={false}
      loop
      autoPlay={autoPlay}
      initiallyMuted
      acknowledgeRemotionLicense
      style={{
        width: "100%",
        aspectRatio: "16 / 9",
      }}
    />
  );
}
