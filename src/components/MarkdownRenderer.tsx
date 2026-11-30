import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/;

  while (remaining.length > 0) {
    const match = pattern.exec(remaining);
    if (!match) {
      tokens.push(remaining);
      break;
    }

    if (match.index > 0) {
      tokens.push(remaining.slice(0, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-[#160F80]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-slate-700">
          {token.slice(1, -1)}
        </em>
      );
    }

    remaining = remaining.slice(match.index + token.length);
  }

  return tokens;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      elements.push(
        <pre
          key={key++}
          className="my-4 overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-cyan-100"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (line.trim() === '---') {
      elements.push(<hr key={key++} className="my-6 border-slate-200" />);
      i++;
      continue;
    }

    // Headings
    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={key++} className="mb-3 mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {renderInline(line.slice(2))}
        </h1>
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      elements.push(
        <h2
          key={key++}
          className="mb-3 mt-7 border-b border-slate-200 pb-2 text-lg font-bold text-[#160F80]"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={key++} className="mb-2 mt-5 text-base font-semibold text-slate-900">
          {renderInline(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={key++}
          className="my-4 rounded-r-xl border-l-4 border-[#00B8D9] bg-cyan-50/70 px-4 py-3 text-sm leading-relaxed text-slate-700"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    // Markdown table
    if (line.includes('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|') && lines[i + 1].includes('---')) {
      const parseRow = (row: string) =>
        row
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim());

      const headers = parseRow(line);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      elements.push(
        <div key={key++} className="my-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="border-b border-slate-200 px-3.5 py-2.5">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2.5 align-top text-slate-700">
                      {cell.split('<br>').map((part, pIdx, arr) => (
                        <React.Fragment key={pIdx}>
                          {renderInline(part)}
                          {pIdx < arr.length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered / Task list
    if (/^(\s*[-*]|\s*- \[[ x]\])\s+/.test(line)) {
      const items: { indent: number; checked?: boolean; text: string }[] = [];
      while (i < lines.length && /^(\s*[-*]\s+)/.test(lines[i])) {
        const raw = lines[i];
        const indentMatch = /^(\s*)/.exec(raw);
        const indent = indentMatch ? indentMatch[1].length : 0;
        const trimmed = raw.trim().slice(2);
        if (trimmed.startsWith('[x] ') || trimmed.startsWith('[X] ')) {
          items.push({ indent, checked: true, text: trimmed.slice(4) });
        } else if (trimmed.startsWith('[ ] ')) {
          items.push({ indent, checked: false, text: trimmed.slice(4) });
        } else {
          items.push({ indent, text: trimmed });
        }
        i++;
      }
      elements.push(
        <ul key={key++} className="my-3 space-y-1.5 text-sm leading-relaxed text-slate-700">
          {items.map((item, idx) => (
            <li
              key={idx}
              style={{ marginLeft: `${Math.min(item.indent * 8, 32)}px` }}
              className="flex items-start gap-2"
            >
              {item.checked !== undefined ? (
                <span
                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                    item.checked
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-slate-300 bg-white text-transparent'
                  }`}
                >
                  ✓
                </span>
              ) : (
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00B8D9]" />
              )}
              <span>{renderInline(item.text)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol key={key++} className="my-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph
    elements.push(
      <p key={key++} className="my-2 text-sm leading-relaxed text-slate-700">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="max-w-none">{elements}</div>;
};
