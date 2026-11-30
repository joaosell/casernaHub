import type { ReactNode } from "react";

type Video =
  { kind: "embed"; src: string; title: string } | { kind: "file"; src: string };

function parseVideo(url: string): Video | null {
  const youtube = url.match(
    /^https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?:[?&#].*)?$/i,
  );
  if (youtube) {
    return {
      kind: "embed",
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}`,
      title: "Vídeo do YouTube",
    };
  }
  const vimeo = url.match(
    /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)(?:[?&#].*)?$/i,
  );
  if (vimeo) {
    return {
      kind: "embed",
      src: `https://player.vimeo.com/video/${vimeo[1]}`,
      title: "Vídeo do Vimeo",
    };
  }
  if (/^https?:\/\/\S+\.(?:mp4|webm|ogg)(?:\?\S*)?$/i.test(url)) {
    return { kind: "file", src: url };
  }
  return null;
}

function VideoEmbed({ video }: { video: Video }) {
  return (
    <div className="rich-media">
      {video.kind === "embed" ? (
        <iframe
          src={video.src}
          title={video.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <video src={video.src} controls preload="metadata" />
      )}
    </div>
  );
}

function renderBold(text: string, keyPrefix: string): ReactNode[] {
  return text
    .split(/\*\*([^*]+)\*\*/g)
    .map((part, index) =>
      index % 2 === 1 ? (
        <strong key={`${keyPrefix}-b${index}`}>{part}</strong>
      ) : (
        part
      ),
    );
}

function renderLine(line: string, keyPrefix: string): ReactNode[] {
  return line
    .split(
      /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]|\/api\/uploads\/\d+\.(?:jpe?g|png|webp|gif))/g,
    )
    .flatMap((part, index) => {
      const key = `${keyPrefix}-${index}`;
      if (index % 2 === 0) return renderBold(part, key);
      if (
        part.startsWith("/api/uploads/") ||
        /\.(png|jpe?g|gif|webp|avif)(\?.*)?$/i.test(part)
      ) {
        return (
          <a key={key} href={part} target="_blank" rel="noopener noreferrer">
            <img src={part} alt="Imagem anexada" loading="lazy" />
          </a>
        );
      }
      return (
        <a
          key={key}
          href={part}
          target="_blank"
          rel="noopener noreferrer nofollow"
        >
          {part}
        </a>
      );
    });
}

export function RichText({
  text,
  compact = false,
}: {
  text: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "rich-text rich-text--compact" : "rich-text"}>
      {text.split(/\n{2,}/).map((paragraph, p) => {
        const video = parseVideo(paragraph.trim());
        if (video) {
          return <VideoEmbed key={p} video={video} />;
        }
        return (
          <p key={p}>
            {paragraph
              .split("\n")
              .flatMap((line, l) => [
                ...(l > 0 ? [<br key={`br-${p}-${l}`} />] : []),
                ...renderLine(line, `${p}-${l}`),
              ])}
          </p>
        );
      })}
    </div>
  );
}
