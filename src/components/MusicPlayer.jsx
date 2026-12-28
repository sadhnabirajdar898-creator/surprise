import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Disc3, ExternalLink, LoaderCircle, Pause, Play } from "lucide-react";
import { MESSAGES } from "../data/messages";
import { useMusicPlayback } from "../music/useMusicPlayback";
import { useSpotifyEmbed } from "../music/useSpotifyEmbed";

const SPOTIFY_TRACK_URL = MESSAGES.music.spotifyUrl;
const SPOTIFY_TRACK_ID =
  SPOTIFY_TRACK_URL.split("/track/")[1]?.split(/[?/]/)[0] || "";
const SPOTIFY_TRACK_URI = `spotify:track:${SPOTIFY_TRACK_ID}`;
// Fallback embed for when the iFrame API cannot load. Intentionally has no
// `t` parameter, so short anonymous previews start from the beginning.
const SPOTIFY_EMBED_URL = `https://open.spotify.com/embed/track/${SPOTIFY_TRACK_ID}`;
const SOURCE_ID = "music";

/**
 * Music player powered by the official Spotify iFrame API using the existing
 * Spotify track details. Fresh playback begins at 05:20 (or at 00:00 for
 * Spotify's short anonymous preview) and is coordinated with the surprise
 * player so only one track plays at a time; a floating mini player keeps the
 * music within reach while browsing.
 */
export default function MusicPlayer({ autoStart = false }) {
  const {
    isPlaying,
    activeId,
    registerSource,
    handlePlaybackUpdate,
    play,
    pause,
  } = useMusicPlayback();
  const unregisterRef = useRef(null);
  const pendingPlayRef = useRef(false);
  const autoStartedRef = useRef(false);

  const handleReady = useCallback(
    (controller) => {
      unregisterRef.current?.();
      unregisterRef.current = registerSource(SOURCE_ID, controller);

      // If play was pressed while the player was still loading, start as soon
      // as it is ready (from 05:20 / preview start).
      if (pendingPlayRef.current) {
        pendingPlayRef.current = false;
        autoStartedRef.current = true;
        play(SOURCE_ID);
      }
    },
    [play, registerSource]
  );

  const handleSourceUpdate = useCallback(
    (data) => handlePlaybackUpdate(SOURCE_ID, data),
    [handlePlaybackUpdate]
  );

  const handleSourceError = useCallback(
    () => handlePlaybackUpdate(SOURCE_ID, { isPaused: true }),
    [handlePlaybackUpdate]
  );

  const { containerRef, status } = useSpotifyEmbed({
    uri: SPOTIFY_TRACK_URI,
    width: "100%",
    height: 232,
    onReady: handleReady,
    onPlaybackUpdate: handleSourceUpdate,
    onError: handleSourceError,
  });

  const apiFailed = status === "failed";
  const apiReady = status === "ready";

  // Auto-start the song when the user clicks Enter on the welcome screen.
  // This runs once the Spotify embed is ready and autoStart is enabled.
  useEffect(() => {
    if (autoStart && apiReady && !apiFailed && !autoStartedRef.current) {
      autoStartedRef.current = true;
      play(SOURCE_ID);
    }
  }, [autoStart, apiReady, apiFailed, play]);

  useEffect(
    () => () => {
      unregisterRef.current?.();
      unregisterRef.current = null;
    },
    []
  );

  const requestPendingPlay = useCallback(() => {
    pendingPlayRef.current = true;
    document
      .getElementById("music")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const togglePlayback = useCallback(() => {
    if (apiFailed) {
      window.open(SPOTIFY_TRACK_URL, "_blank", "noopener,noreferrer");
      return;
    }

    if (isPlaying) {
      pendingPlayRef.current = false;
      pause(activeId ?? SOURCE_ID);
      return;
    }

    if (!apiReady) {
      // Player still loading — remember the intent and bring the player in view.
      requestPendingPlay();
      return;
    }

    pendingPlayRef.current = false;
    play(SOURCE_ID);
  }, [activeId, apiFailed, apiReady, isPlaying, pause, play, requestPendingPlay]);

  const toggleFloatingPlayback = useCallback(() => {
    if (apiFailed) {
      window.open(SPOTIFY_TRACK_URL, "_blank", "noopener,noreferrer");
      return;
    }

    if (isPlaying) {
      pendingPlayRef.current = false;
      pause(activeId ?? SOURCE_ID);
      return;
    }

    // Resume whichever player was last active (for example the surprise
    // player), otherwise start the player on this card from 05:20.
    const targetId = activeId && activeId !== SOURCE_ID ? activeId : SOURCE_ID;
    if (targetId === SOURCE_ID) {
      if (!apiReady) {
        requestPendingPlay();
        return;
      }
      pendingPlayRef.current = false;
      play(SOURCE_ID);
      return;
    }

    if (!play(targetId)) {
      if (apiReady) {
        play(SOURCE_ID);
      } else {
        requestPendingPlay();
      }
    }
  }, [
    activeId,
    apiFailed,
    apiReady,
    isPlaying,
    pause,
    play,
    requestPendingPlay,
  ]);

  const statusText = apiFailed
    ? "The Spotify player is unavailable right now — open the track in Spotify."
    : isPlaying
      ? "Now playing — enjoy the birthday melody."
      : "Press play to start the birthday melody.";

  const floatPlayer =
    typeof document !== "undefined"
      ? createPortal(
          <motion.div
            className="music-float"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.7, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            <button
              type="button"
              className={`music-float-btn${isPlaying ? " is-playing" : ""}`}
              onClick={toggleFloatingPlayback}
              aria-label={isPlaying ? "Pause background music" : "Play background music"}
              title={isPlaying ? "Pause music" : "Play music"}
            >
              <span className="music-float-disc" aria-hidden="true">
                <Disc3 size={19} />
              </span>
              <span className="music-float-info">
                <span className="music-float-label">
                  {isPlaying ? "Now Playing" : "Play Music"}
                </span>
                <span className="music-float-track">
                  {MESSAGES.music.trackTitle}
                </span>
              </span>
              {isPlaying && (
                <span className="music-float-eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
              <span className="music-float-action" aria-hidden="true">
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              </span>
            </button>
          </motion.div>,
          document.body
        )
      : null;

  return (
    <section className="music-section reveal" id="music">
      <div className="container">
        <div className="section-header section-header--light">
          <span className="section-label">{MESSAGES.music.label}</span>
          <h2 className="section-title">{MESSAGES.music.title}</h2>
          <p className="section-subtitle">{MESSAGES.music.note}</p>
        </div>

        <div className="player-card">
          <div className="player-header">
            <div className={`player-disc${isPlaying ? " is-spinning" : ""}`}>
              <div className="player-icon-wrap">
                <Disc3 size={22} strokeWidth={2} />
              </div>
            </div>
            <div className="player-info">
              <div className="player-track">{MESSAGES.music.trackTitle}</div>
              <div className="player-artist">{MESSAGES.music.trackArtist}</div>
            </div>
            <button
              type="button"
              className={`player-toggle${isPlaying ? " playing" : ""}`}
              onClick={togglePlayback}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause size={20} strokeWidth={2.5} />
              ) : (
                <Play size={20} strokeWidth={2.5} />
              )}
            </button>
          </div>

          <div className="player-embed-wrap">
            {apiFailed ? (
              <iframe
                className="spotify-embed"
                src={SPOTIFY_EMBED_URL}
                width="100%"
                height="232"
                style={{ border: 0 }}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title="Spotify track player — Dosti Yaari"
                aria-label="Spotify track embed"
              />
            ) : (
              <div ref={containerRef} className="spotify-api-embed" />
            )}

            {!apiReady && !apiFailed && (
              <div className="player-embed-loading" aria-hidden="true">
                <LoaderCircle size={22} className="spin" />
                <span>Loading Spotify player…</span>
              </div>
            )}
          </div>

          <p className="player-status" aria-live="polite">
            {statusText}
          </p>

          <a
            href={SPOTIFY_TRACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="player-open-spotify"
          >
            <ExternalLink size={16} strokeWidth={2} aria-hidden="true" />
            {MESSAGES.music.openButton}
          </a>
        </div>
      </div>

      {floatPlayer}
    </section>
  );
}
