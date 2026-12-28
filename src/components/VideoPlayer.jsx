import { MESSAGES } from "../data/messages";
import {
  YOUTUBE_IFRAME_ALLOW,
  getYouTubeEmbedUrl,
  useYouTubeEmbed,
} from "../video/useYouTubeEmbed";

/**
 * Special video section: a responsive 9:16 YouTube Shorts player that starts
 * playing automatically once the visitor clicks Enter on the welcome screen.
 */
export default function VideoPlayer({ autoStart = false }) {
  const { youtubeId, label, title, subtitle, iframeTitle } = MESSAGES.video;

  const { containerRef, status } = useYouTubeEmbed({
    videoId: youtubeId,
    title: iframeTitle,
    autoStart,
  });

  return (
    <section className="video-section reveal" id="video">
      <div className="container">
        <div className="section-header section-header--light">
          <span className="section-label">{label}</span>
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>

        <div className="video-card">
          <div className="video-frame">
            {status === "fallback" ? (
              <iframe
                className="video-iframe"
                src={getYouTubeEmbedUrl(youtubeId, { autoStart })}
                title={iframeTitle}
                allow={YOUTUBE_IFRAME_ALLOW}
                allowFullScreen
                loading="eager"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div ref={containerRef} className="video-player-mount" />
            )}

            {status === "loading" && (
              <div className="video-loading" aria-hidden="true">
                <span className="video-loading-ring" />
                <span>Loading video</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
