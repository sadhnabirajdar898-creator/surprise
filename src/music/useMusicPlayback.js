import { createContext, useContext } from "react";

/** Timestamp (in seconds) where the birthday song should begin: 05:20. */
export const MUSIC_START_SECONDS = 320;

export const MusicPlaybackContext = createContext(null);

export function useMusicPlayback() {
  const context = useContext(MusicPlaybackContext);
  if (!context) {
    throw new Error("useMusicPlayback must be used within MusicPlaybackProvider");
  }
  return context;
}
