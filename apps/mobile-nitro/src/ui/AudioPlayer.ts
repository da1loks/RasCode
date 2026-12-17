import { AudioPlayer, type AudioPlayerStatus } from "@rascode/nitro-uikit";

export type { AudioPlayerStatus };

export function createAudioPlayer(): AudioPlayer {
  return new AudioPlayer();
}
