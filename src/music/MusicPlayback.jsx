import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MUSIC_END_TOLERANCE_MS,
  MusicPlaybackContext,
  applyFreshMusicStart,
} from "./useMusicPlayback";

const START_EPSILON_MS = 250;
const END_TOLERANCE_MS = MUSIC_END_TOLERANCE_MS;

/**
 * Keeps every Spotify player on the page in sync so only one source plays at
 * a time. Any fresh playback always begins at MUSIC_START_SECONDS (05:20) when
 * the full track is available, and then runs uninterrupted to the end.
 */
export function MusicPlaybackProvider({ children }) {
  const sourcesRef = useRef(new Map());
  const activeIdRef = useRef(null);
  const gestureCleanupRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const disarmGestureRetry = useCallback(() => {
    gestureCleanupRef.current?.();
    gestureCleanupRef.current = null;
  }, []);

  useEffect(() => disarmGestureRetry, [disarmGestureRetry]);

  const registerSource = useCallback((id, controller) => {
    const source = {
      controller,
      isPlaying: false,
      started: false,
      startPending: false,
      wantPlaying: false,
      hasPlayed: false,
      position: 0,
      duration: 0,
    };
    sourcesRef.current.set(id, source);

    return () => {
      if (sourcesRef.current.get(id) !== source) return;
      sourcesRef.current.delete(id);
      if (activeIdRef.current === id) {
        activeIdRef.current = null;
        setActiveId(null);
        setIsPlaying(false);
      }
    };
  }, []);

  const pause = useCallback(
    (id) => {
      disarmGestureRetry();
      const targetId = id ?? activeIdRef.current;
      const source = targetId ? sourcesRef.current.get(targetId) : null;
      if (!source?.controller) {
        setIsPlaying(false);
        return false;
      }

      source.wantPlaying = false;
      source.isPlaying = false;
      try {
        source.controller.pause();
      } catch {
        /* noop */
      }
      setIsPlaying(false);
      return true;
    },
    [disarmGestureRetry]
  );

  const play = useCallback(
    (id) => {
      const source = sourcesRef.current.get(id);
      if (!source?.controller) return false;

      disarmGestureRetry();

      activeIdRef.current = id;
      setActiveId(id);

      sourcesRef.current.forEach((other, otherId) => {
        if (otherId === id) return;
        other.isPlaying = false;
        other.wantPlaying = false;
        try {
          other.controller.pause();
        } catch {
          /* noop */
        }
      });

      const { controller } = source;
      const atStart = source.position <= START_EPSILON_MS;
      const atEnd =
        source.duration > 0 &&
        source.position >= source.duration - END_TOLERANCE_MS;

      source.wantPlaying = true;

      if (!source.started || atStart || atEnd) {
        // A fresh play (or a replay after finishing) always begins at 05:20
        // (or at 00:00 when Spotify only exposes a short preview).
        source.started = true;
        source.hasPlayed = false;
        if (source.duration > 0) {
          applyFreshMusicStart(source);
        } else {
          // Duration is reported with the first playback_update.
          source.startPending = true;
        }
      }

      try {
        controller.play();
      } catch {
        source.wantPlaying = false;
        return false;
      }

      source.isPlaying = true;
      setIsPlaying(true);
      return true;
    },
    [disarmGestureRetry]
  );

  const armGestureRetry = useCallback(
    (id) => {
      if (typeof window === "undefined") return;
      disarmGestureRetry();
      const gestureEvents = ["pointerdown", "keydown", "touchstart"];
      const retry = () => {
        disarmGestureRetry();
        play(id);
      };
      gestureEvents.forEach((eventName) =>
        window.addEventListener(eventName, retry, {
          capture: true,
          passive: true,
        })
      );
      gestureCleanupRef.current = () => {
        gestureEvents.forEach((eventName) =>
          window.removeEventListener(eventName, retry, { capture: true })
        );
      };
    },
    [disarmGestureRetry, play]
  );

  const handlePlaybackUpdate = useCallback(
    (id, data = {}) => {
      const source = sourcesRef.current.get(id);
      if (!source) return;

      if (typeof data.position === "number") source.position = data.position;
      if (typeof data.duration === "number" && data.duration > 0) {
        source.duration = data.duration;
      }

      // A fresh play can be requested before the embed knows the duration.
      // As soon as it is reported, move to 05:20 (full track) or 00:00
      // (short preview) while the embed is still buffering.
      if (source.startPending && source.duration > 0) {
        applyFreshMusicStart(source);
      }

      if (typeof data.isPaused !== "boolean") return;

      if (data.position > 0) source.hasPlayed = true;

      source.isPlaying = !data.isPaused;

      if (data.isPaused) {
        const ended =
          source.duration > 0 &&
          source.position >= source.duration - END_TOLERANCE_MS;

        if (ended) {
          source.wantPlaying = false;
        } else if (source.wantPlaying && !source.hasPlayed) {
          // The browser blocked the programmatic play (autoplay policy).
          // Retry on the user's next interaction so playback can start.
          source.wantPlaying = false;
          armGestureRetry(id);
        }

        if (activeIdRef.current === id) setIsPlaying(false);
        return;
      }

      // This source just started (or resumed): keep it as the single active
      // player and silence any other one.
      activeIdRef.current = id;
      setActiveId(id);
      setIsPlaying(true);
      sourcesRef.current.forEach((other, otherId) => {
        if (otherId === id || !other.isPlaying) return;
        other.isPlaying = false;
        other.wantPlaying = false;
        try {
          other.controller.pause();
        } catch {
          /* noop */
        }
      });
    },
    [armGestureRetry]
  );

  const value = useMemo(
    () => ({
      isPlaying,
      activeId,
      registerSource,
      handlePlaybackUpdate,
      play,
      pause,
    }),
    [
      isPlaying,
      activeId,
      registerSource,
      handlePlaybackUpdate,
      play,
      pause,
    ]
  );

  return (
    <MusicPlaybackContext.Provider value={value}>
      {children}
    </MusicPlaybackContext.Provider>
  );
}
