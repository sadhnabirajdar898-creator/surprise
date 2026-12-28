import { useEffect, useRef, useState } from "react";

const SPOTIFY_IFRAME_API_URL = "https://open.spotify.com/embed/iframe-api/v1";
const SPOTIFY_API_TIMEOUT_MS = 9000;

let spotifyApiPromise = null;

/**
 * Loads the official Spotify iFrame API once and shares it between players.
 */
function loadSpotifyIframeApi() {
  if (window.__spotifyIframeApi) {
    return Promise.resolve(window.__spotifyIframeApi);
  }

  if (!spotifyApiPromise) {
    spotifyApiPromise = new Promise((resolve, reject) => {
      let script = null;
      let timeoutId = null;

      const fail = () => {
        window.clearTimeout(timeoutId);
        spotifyApiPromise = null;
        if (window.onSpotifyIframeApiReady === handleReady) {
          window.onSpotifyIframeApiReady = null;
        }
        script?.remove();
        reject(new Error("Spotify iFrame API failed to load"));
      };

      const handleReady = (IFrameAPI) => {
        window.clearTimeout(timeoutId);
        window.__spotifyIframeApi = IFrameAPI;
        resolve(IFrameAPI);
      };

      window.onSpotifyIframeApiReady = handleReady;

      const existingScript = document.querySelector(
        'script[data-spotify-iframe-api="true"]'
      );
      if (existingScript) {
        script = existingScript;
      } else {
        script = document.createElement("script");
        script.src = SPOTIFY_IFRAME_API_URL;
        script.async = true;
        script.dataset.spotifyIframeApi = "true";
        script.onerror = fail;
        document.body.appendChild(script);
      }

      timeoutId = window.setTimeout(fail, SPOTIFY_API_TIMEOUT_MS);
    });
  }

  return spotifyApiPromise;
}

/**
 * Starts loading the Spotify iFrame API early (for example while the welcome
 * screen is visible) so the embed becomes ready as soon as the site is entered.
 */
export function preloadSpotifyIframeApi() {
  return loadSpotifyIframeApi();
}

/**
 * Mounts an official Spotify embed inside the returned container ref.
 * `startAt` is forwarded to the embed as its initial timestamp.
 * Status is "loading" | "ready" | "failed".
 */
export function useSpotifyEmbed({
  uri,
  startAt = 0,
  width = "100%",
  height = 232,
  onReady,
  onPlaybackUpdate,
  onError,
}) {
  const containerRef = useRef(null);
  const callbacksRef = useRef({ onReady, onPlaybackUpdate, onError });
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    callbacksRef.current = { onReady, onPlaybackUpdate, onError };
  }, [onReady, onPlaybackUpdate, onError]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let controller = null;
    let timeoutId = null;

    setStatus("loading");

    // The iFrame API replaces the element it is given, so mount it on a
    // throwaway child and leave React's own container untouched.
    const mount = document.createElement("div");
    container.appendChild(mount);

    timeoutId = window.setTimeout(() => {
      if (!cancelled && !controller) setStatus("failed");
    }, SPOTIFY_API_TIMEOUT_MS);

    loadSpotifyIframeApi()
      .then((IFrameAPI) => {
        if (cancelled) return;

        IFrameAPI.createController(
          mount,
          { uri, width, height, startAt },
          (ctrl) => {
            if (cancelled) {
              try {
                ctrl.destroy();
              } catch {
                /* noop */
              }
              return;
            }

            controller = ctrl;
            window.clearTimeout(timeoutId);

            // The Spotify API creates its iframe with loading="lazy". These
            // players sit below the fold, so lazy loading would delay the
            // "ready" event until the user scrolls down. Switch to eager so
            // the embed loads (and can auto-start) right away.
            const iframe = container.querySelector("iframe");
            if (iframe) iframe.setAttribute("loading", "eager");

            ctrl.addListener("ready", () => {
              if (cancelled) return;
              setStatus("ready");
              callbacksRef.current.onReady?.(ctrl);
            });
            ctrl.addListener("playback_update", (event) => {
              if (cancelled) return;
              callbacksRef.current.onPlaybackUpdate?.(event?.data || {});
            });
            ctrl.addListener("error", () => {
              if (!cancelled) callbacksRef.current.onError?.();
            });
            ctrl.addListener("playback_error", () => {
              if (!cancelled) callbacksRef.current.onError?.();
            });
          }
        );
      })
      .catch(() => {
        if (cancelled) return;
        window.clearTimeout(timeoutId);
        setStatus("failed");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (controller) {
        try {
          controller.destroy();
        } catch {
          /* noop */
        }
      } else if (mount.parentElement === container) {
        container.removeChild(mount);
      }
    };
  }, [uri, startAt, width, height]);

  return { containerRef, status };
}
