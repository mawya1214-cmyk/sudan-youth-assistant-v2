import type { ReactNode } from "react";

interface ArabicMessageContentProps {
  text: string;
}

function renderInlineBold(line: string, keyPrefix: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{part}</span>;
  });
}

export function ArabicMessageContent({ text }: ArabicMessageContentProps) {
  const lines = text.split(/\r?\n/);
  const blocks: ReactNode[] = [];

  let currentList: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyIndex: number) => {
    if (!currentList) return;
    if (currentList.ordered) {
      blocks.push(
        <ol
          key={`list-${keyIndex}`}
          className="list-decimal list-inside space-y-1.5 my-2 text-slate-800 leading-relaxed"
        >
          {currentList.items.map((item, idx) => (
            <li key={`oli-${keyIndex}-${idx}`}>{renderInlineBold(item, `oli-${keyIndex}-${idx}`)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`list-${keyIndex}`}
          className="list-disc list-inside space-y-1.5 my-2 text-slate-800 leading-relaxed"
        >
          {currentList.items.map((item, idx) => (
            <li key={`uli-${keyIndex}-${idx}`}>{renderInlineBold(item, `uli-${keyIndex}-${idx}`)}</li>
          ))}
        </ul>
      );
    }
    currentList = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList(index);
      blocks.push(
        <h4
          key={`h-${index}`}
          className="font-display font-bold text-slate-900 text-sm sm:text-base mt-3 mb-1.5"
        >
          {renderInlineBold(headingMatch[2], `h-${index}`)}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (currentList && currentList.ordered) {
        flushList(index);
      }
      if (!currentList) {
        currentList = { ordered: false, items: [] };
      }
      currentList.items.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (currentList && !currentList.ordered) {
        flushList(index);
      }
      if (!currentList) {
        currentList = { ordered: true, items: [] };
      }
      currentList.items.push(orderedMatch[1]);
      return;
    }

    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className="text-slate-800 leading-relaxed my-1.5">
        {renderInlineBold(line, `p-${index}`)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="text-[15px] space-y-1 break-words">{blocks}</div>;
}
