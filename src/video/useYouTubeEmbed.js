import { useEffect, useRef, useState } from "react";

const YOUTUBE_IFRAME_API_URL = "https://www.youtube.com/iframe_api";
const YOUTUBE_API_TIMEOUT_MS = 6000;
const AUTOPLAY_CHECK_MS = 1600;
const MAX_MUTE_FALLBACKS = 2;

export const YOUTUBE_IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";

let youtubeApiPromise = null;

/**
 * Loads the official YouTube IFrame Player API once and shares it between
 * mounts. The API lets us start playback programmatically and verify that it
 * really began, falling back to muted autoplay if the browser blocks sound.
 */
function loadYouTubeIframeApi() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube IFrame API requires a browser"));
  }

  if (window.YT && typeof window.YT.Player === "function") {
    return Promise.resolve(window.YT);
  }

  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise((resolve, reject) => {
      let script = null;
      let timeoutId = null;

      const cleanup = () => {
        window.clearTimeout(timeoutId);
        if (window.onYouTubeIframeAPIReady === handleReady) {
          window.onYouTubeIframeAPIReady = null;
        }
      };

      const fail = () => {
        cleanup();
        youtubeApiPromise = null;
        script?.remove();
        reject(new Error("YouTube IFrame API failed to load"));
      };

      const handleReady = () => {
        cleanup();
        if (window.YT && typeof window.YT.Player === "function") {
          resolve(window.YT);
        } else {
          youtubeApiPromise = null;
          reject(new Error("YouTube IFrame API is unavailable"));
        }
      };

      window.onYouTubeIframeAPIReady = handleReady;

      const existingScript = document.querySelector(
        'script[data-youtube-iframe-api="true"]'
      );
      if (existingScript) {
        script = existingScript;
      } else {
        script = document.createElement("script");
        script.src = YOUTUBE_IFRAME_API_URL;
        script.async = true;
        script.dataset.youtubeIframeApi = "true";
        script.onerror = fail;
        document.head.appendChild(script);
      }

      timeoutId = window.setTimeout(fail, YOUTUBE_API_TIMEOUT_MS);
    });
  }

  return youtubeApiPromise;
}

/**
 * Starts loading the YouTube IFrame API while the welcome screen is visible so
 * the video can begin promptly once the user clicks Enter.
 */
export function preloadYouTubeIframeApi() {
  return loadYouTubeIframeApi().catch(() => {});
}

/**
 * Direct embed URL used if the IFrame API cannot load (for example, when a
 * privacy extension blocks the API script). The native YouTube player still
 * handles autoplay on its own.
 */
export function getYouTubeEmbedUrl(videoId, { autoStart = false } = {}) {
  const params = new URLSearchParams({
    autoplay: autoStart ? "1" : "0",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    enablejsapi: "1",
    iv_load_policy: "3",
  });

  if (
    typeof window !== "undefined" &&
    window.location.origin &&
    window.location.origin !== "null"
  ) {
    params.set("origin", window.location.origin);
  }

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Creates a YouTube player inside the returned container ref.
 *
 * `status` is "loading" (player is starting), "ready" (the player is on
 * screen) or "fallback" (the IFrame API failed, so a direct embed should be
 * rendered instead). When `autoStart` is true, playback begins as soon as the
 * player is ready; if the browser blocks audible autoplay, the player retries
 * muted so the video still starts automatically.
 */
export function useYouTubeEmbed({ videoId, title, autoStart = false }) {
  const containerRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let player = null;
    let checkTimer = null;
    let muteAttempts = 0;
    let playingReached = false;
    let disarmGestureRetry = null;

    const clearCheckTimer = () => {
      if (checkTimer !== null) {
        window.clearTimeout(checkTimer);
        checkTimer = null;
      }
    };

    const stopGestureRetry = () => {
      disarmGestureRetry?.();
      disarmGestureRetry = null;
    };

    const requestPlayback = () => {
      if (cancelled || !player) return;
      try {
        player.playVideo();
      } catch {
        /* noop */
      }
    };

    const requestMutedPlayback = () => {
      if (cancelled || !player || playingReached) return;
      try {
        player.mute();
        player.playVideo();
      } catch {
        /* noop */
      }
    };

    // If every automatic attempt is blocked, retry on the user's next
    // interaction anywhere on the page until the video actually starts.
    const armGestureRetry = () => {
      if (disarmGestureRetry || typeof window === "undefined") return;
      const gestureEvents = ["pointerdown", "keydown", "touchstart"];
      const retry = () => {
        if (cancelled || playingReached) {
          stopGestureRetry();
          return;
        }
        requestMutedPlayback();
      };
      gestureEvents.forEach((eventName) =>
        window.addEventListener(eventName, retry, {
          capture: true,
          passive: true,
        })
      );
      disarmGestureRetry = () => {
        gestureEvents.forEach((eventName) =>
          window.removeEventListener(eventName, retry, { capture: true })
        );
      };
    };

    const checkPlayback = () => {
      checkTimer = null;
      if (cancelled || !player || playingReached) return;

      let state = -1;
      try {
        state = player.getPlayerState();
      } catch {
        return;
      }

      if (state === 1) {
        playingReached = true;
        stopGestureRetry();
        return;
      }

      // Still loading/buffering — wait before trying the muted fallback.
      if (state === 3) {
        checkTimer = window.setTimeout(checkPlayback, AUTOPLAY_CHECK_MS);
        return;
      }

      if (muteAttempts >= MAX_MUTE_FALLBACKS) {
        armGestureRetry();
        return;
      }

      muteAttempts += 1;
      requestMutedPlayback();
      checkTimer = window.setTimeout(checkPlayback, AUTOPLAY_CHECK_MS);
    };

    const startPlayback = () => {
      requestPlayback();
      clearCheckTimer();
      checkTimer = window.setTimeout(checkPlayback, AUTOPLAY_CHECK_MS);
    };

    setStatus("loading");

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;

        // The API replaces the element it is given, so mount it on a
        // throwaway child and leave React's own container untouched.
        const mount = document.createElement("div");
        container.appendChild(mount);

        const playerVars = {
          autoplay: autoStart ? 1 : 0,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1,
          iv_load_policy: 3,
          fs: 1,
        };
        if (window.location.origin && window.location.origin !== "null") {
          playerVars.origin = window.location.origin;
        }

        player = new YT.Player(mount, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars,
          events: {
            onReady: (event) => {
              if (cancelled) return;

              const iframe = event.target.getIframe?.();
              if (iframe) {
                // The player sits below the fold, so make sure the embed
                // loads eagerly and can start as soon as Enter is clicked.
                iframe.setAttribute("loading", "eager");
                iframe.setAttribute("title", title);
                iframe.setAttribute("allow", YOUTUBE_IFRAME_ALLOW);
                iframe.setAttribute("allowfullscreen", "");
                iframe.setAttribute(
                  "referrerpolicy",
                  "strict-origin-when-cross-origin"
                );
                iframe.classList.add("video-iframe");
              }

              setStatus("ready");
              if (autoStart) startPlayback();
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === 1) {
                playingReached = true;
                clearCheckTimer();
                stopGestureRetry();
              }
            },
            onError: () => {
              if (cancelled) return;
              // Let YouTube's own player surface any playback error instead of
              // keeping the loading veil on top of it.
              clearCheckTimer();
              stopGestureRetry();
              setStatus("ready");
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus("fallback");
      });

    return () => {
      cancelled = true;
      clearCheckTimer();
      stopGestureRetry();
      if (player) {
        try {
          player.destroy();
        } catch {
          /* noop */
        }
        player = null;
      }
      container.replaceChildren();
    };
  }, [videoId, title, autoStart]);

  return { containerRef, status };
}
