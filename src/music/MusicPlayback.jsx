import { useCallback, useMemo, useRef, useState } from "react";
import {
  MUSIC_START_SECONDS,
  MusicPlaybackContext,
} from "./useMusicPlayback";

/**
 * Keeps every Spotify player on the page in sync so only one source plays at
 * a time. Any fresh playback always begins at MUSIC_START_SECONDS (00:39) and
 * then runs uninterrupted to the end of the track.
 */
export function MusicPlaybackProvider({ children }) {
  const sourcesRef = useRef(new Map());
  const activeIdRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const registerSource = useCallback((id, controller) => {
    const source = {
      controller,
      isPlaying: false,
      started: false,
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

  const handlePlaybackUpdate = useCallback((id, data = {}) => {
    const source = sourcesRef.current.get(id);
    if (!source) return;

    if (typeof data.position === "number") source.position = data.position;
    if (typeof data.duration === "number") source.duration = data.duration;
    if (typeof data.isPaused !== "boolean") return;

    source.isPlaying = !data.isPaused;

    if (data.isPaused) {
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
      try {
        other.controller.pause();
      } catch {
        /* noop */
      }
    });
  }, []);

  const play = useCallback((id) => {
    const source = sourcesRef.current.get(id);
    if (!source?.controller) return false;

    activeIdRef.current = id;
    setActiveId(id);

    sourcesRef.current.forEach((other, otherId) => {
      if (otherId === id) return;
      other.isPlaying = false;
      try {
        other.controller.pause();
      } catch {
        /* noop */
      }
    });

    const { controller } = source;
    const atStart = !source.position;
    const atEnd =
      source.duration > 0 && source.position >= source.duration - 500;

    if (!source.started || atStart || atEnd) {
      // A fresh play (or a replay after finishing) always begins at 00:39.
      try {
        controller.seek(MUSIC_START_SECONDS);
      } catch {
        /* noop */
      }
      source.started = true;
      source.position = MUSIC_START_SECONDS * 1000;
    }

    try {
      controller.play();
    } catch {
      return false;
    }

    source.isPlaying = true;
    setIsPlaying(true);
    return true;
  }, []);

  const pause = useCallback((id) => {
    const targetId = id ?? activeIdRef.current;
    const source = targetId ? sourcesRef.current.get(targetId) : null;
    if (!source?.controller) {
      setIsPlaying(false);
      return false;
    }

    source.isPlaying = false;
    try {
      source.controller.pause();
    } catch {
      /* noop */
    }
    setIsPlaying(false);
    return true;
  }, []);

  const value = useMemo(
    () => ({
      isPlaying,
      activeId,
      registerSource,
      handlePlaybackUpdate,
      play,
      pause,
    }),
    [isPlaying, activeId, registerSource, handlePlaybackUpdate, play, pause]
  );

  return (
    <MusicPlaybackContext.Provider value={value}>
      {children}
    </MusicPlaybackContext.Provider>
  );
}
