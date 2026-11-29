import type { ReactNode } from "react";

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
    .split(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g)
    .flatMap((part, index) => {
      const key = `${keyPrefix}-${index}`;
      if (index % 2 === 0) return renderBold(part, key);
      if (/\.(png|jpe?g|gif|webp|avif)(\?.*)?$/i.test(part)) {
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
      {text.split(/\n{2,}/).map((paragraph, p) => (
        <p key={p}>
          {paragraph
            .split("\n")
            .flatMap((line, l) => [
              ...(l > 0 ? [<br key={`br-${p}-${l}`} />] : []),
              ...renderLine(line, `${p}-${l}`),
            ])}
        </p>
      ))}
    </div>
  );
}
