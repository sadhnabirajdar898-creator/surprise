import { createContext, useContext } from "react";

/** Timestamp (in seconds) where the birthday song should begin: 05:20. */
export const MUSIC_START_SECONDS = 320;
export const MUSIC_START_MS = MUSIC_START_SECONDS * 1000;

/**
 * Spotify serves full-length tracks to signed-in listeners but only a
 * ~30 second preview to anonymous listeners. A seek past the end of a preview
 * is clamped to the last millisecond, which leaves the player silent. When the
 * reported duration is too short to reach 05:20, start at the beginning so the
 * preview still plays instead of stopping at the end.
 */
export const MUSIC_PREVIEW_MARGIN_MS = 1000;

export const MUSIC_START_TOLERANCE_MS = 1500;
export const MUSIC_END_TOLERANCE_MS = 500;

export function getMusicStartTargetMs(durationMs = 0) {
  if (durationMs > 0 && durationMs <= MUSIC_START_MS + MUSIC_PREVIEW_MARGIN_MS) {
    return 0;
  }
  return MUSIC_START_MS;
}

/**
 * Applies the starting position for a fresh playback once the embed's track
 * duration is known. Full tracks begin at 05:20; short anonymous previews
 * begin at 00:00 because Spotify clamps any seek past their end.
 */
export function applyFreshMusicStart(source) {
  const { controller, duration } = source;
  const targetMs = getMusicStartTargetMs(duration);
  const atEnd =
    duration > 0 && source.position >= duration - MUSIC_END_TOLERANCE_MS;

  let seekToMs = null;
  if (targetMs > 0) {
    if (Math.abs(source.position - targetMs) > MUSIC_START_TOLERANCE_MS) {
      seekToMs = targetMs;
    }
  } else if (atEnd && source.position > MUSIC_START_TOLERANCE_MS) {
    seekToMs = 0;
  }

  if (seekToMs !== null) {
    try {
      // The Spotify iFrame API expects the seek position in seconds.
      controller.seek(seekToMs / 1000);
      source.position = seekToMs;
    } catch {
      /* noop */
    }
  }

  source.startPending = false;
}

export const MusicPlaybackContext = createContext(null);

export function useMusicPlayback() {
  const context = useContext(MusicPlaybackContext);
  if (!context) {
    throw new Error("useMusicPlayback must be used within MusicPlaybackProvider");
  }
  return context;
}
