import { Fragment } from "react";
import { Link } from "react-router-dom";

/*
 * Small markdown renderer for assistant replies. It builds React elements (no innerHTML),
 * so model output can never inject markup. Supports: paragraphs, # headings, - / 1. lists,
 * ``` code blocks, | tables |, > quotes, **bold**, *italic*, `code`, [links](url), and
 * colours signed percentages/amounts (+2.4% green, -1.1% red) like the rest of the app.
 */

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\))/g;
const SIGNED = /((?:^|(?<=[\s(]))[+\-−]\$?\d[\d,]*(?:\.\d+)?%?)/g;

function colourNumbers(text, key) {
  const parts = text.split(SIGNED);
  if (parts.length === 1) return text;
  return parts.map((p, i) => {
    if (i % 2 === 0) return <Fragment key={`${key}-${i}`}>{p}</Fragment>;
    const up = p.startsWith("+");
    return (
      <span key={`${key}-${i}`} className={`num font-medium ${up ? "text-up" : "text-down"}`}>
        {p}
      </span>
    );
  });
}

function SafeLink({ href, children }) {
  if (href.startsWith("/")) {
    return (
      <Link to={href} className="font-medium text-cyan underline decoration-cyan/30 underline-offset-2 hover:decoration-cyan">
        {children}
      </Link>
    );
  }
  if (!/^https?:\/\//i.test(href)) return <>{children}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-cyan underline decoration-cyan/30 underline-offset-2 hover:decoration-cyan">
      {children}
    </a>
  );
}

function inline(text, key = "i") {
  return text.split(INLINE).map((part, i) => {
    const k = `${key}-${i}`;
    if (!part) return null;
    if (i % 2 === 0) return <Fragment key={k}>{colourNumbers(part, k)}</Fragment>;
    if (part.startsWith("`")) {
      return (
        <code key={k} className="num rounded-md border border-line bg-ink-900 px-1.5 py-0.5 text-[0.85em] text-cyan">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") || part.startsWith("__")) {
      return (
        <strong key={k} className="font-semibold text-fg">
          {inline(part.slice(2, -2), k)}
        </strong>
      );
    }
    if (part.startsWith("*")) return <em key={k}>{inline(part.slice(1, -1), k)}</em>;
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return <SafeLink key={k} href={m[2]}>{m[1]}</SafeLink>;
    return part;
  });
}

const isTableRow = (l) => /^\s*\|.*\|\s*$/.test(l);
const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const looksNumeric = (c) => /^[+\-−]?\$?[\d,.]+%?$|^—$/.test(c.replace(/\*\*/g, ""));
const UL = /^\s*[-*•]\s+(.*)$/;
const OL = /^\s*(\d+)[.)]\s+(.*)$/;

function parseBlocks(src) {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // ``` fenced code
    if (line.trim().startsWith("```")) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }

    if (isTableRow(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = cells(line);
      const rows = [];
      i += 2;
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      blocks.push({ type: "table", head, rows });
      continue;
    }

    if (UL.test(line) || OL.test(line)) {
      const ordered = OL.test(line);
      const items = [];
      while (i < lines.length && (ordered ? OL.test(lines[i]) : UL.test(lines[i]))) {
        items.push(ordered ? lines[i].match(OL)[2] : lines[i].match(UL)[1]);
        i++;
        // indented continuation lines belong to the previous item
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !UL.test(lines[i]) && !OL.test(lines[i])) {
          items[items.length - 1] += ` ${lines[i++].trim()}`;
        }
      }
      blocks.push({ type: ordered ? "ol" : "ul", items });
      continue;
    }

    if (line.startsWith(">")) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith(">")) quote.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", text: quote.join(" ") });
      continue;
    }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^#{1,4}\s/.test(lines[i]) &&
      !UL.test(lines[i]) &&
      !OL.test(lines[i]) &&
      !(isTableRow(lines[i]) && isTableSep(lines[i + 1] ?? ""))
    ) {
      para.push(lines[i++]);
    }
    blocks.push({ type: "p", lines: para });
  }
  return blocks;
}

export default function Markdown({ text }) {
  const blocks = parseBlocks(text);

  return (
    <div className="space-y-3 text-[0.925rem] leading-relaxed text-mist-200">
      {blocks.map((b, bi) => {
        const k = `b${bi}`;
        switch (b.type) {
          case "heading":
            return (
              <p key={k} className={`font-display font-semibold tracking-tight text-fg ${b.level <= 2 ? "text-base" : "text-[0.95rem]"} ${bi > 0 ? "pt-1" : ""}`}>
                {inline(b.text, k)}
              </p>
            );
          case "code":
            return (
              <pre key={k} className="num overflow-x-auto rounded-xl border border-line bg-ink-900 p-3.5 text-[0.8rem] leading-relaxed text-mist-200">
                <code>{b.text}</code>
              </pre>
            );
          case "table": {
            const numericCols = b.head.map((_, ci) => b.rows.length > 0 && b.rows.every((r) => !r[ci] || looksNumeric(r[ci])));
            return (
              <div key={k} className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full border-collapse text-left text-[0.8rem]">
                  <thead>
                    <tr className="bg-ink-900/70">
                      {b.head.map((h, ci) => (
                        <th key={ci} className={`border-b border-line px-3 py-2 text-[0.7rem] font-semibold tracking-wider whitespace-nowrap text-mist-400 uppercase ${numericCols[ci] ? "text-right" : ""}`}>
                          {inline(h, `${k}h${ci}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, ri) => (
                      <tr key={ri} className="border-b border-line/60 last:border-0 hover:bg-ink-700/30">
                        {b.head.map((_, ci) => (
                          <td key={ci} className={`px-3 py-2 whitespace-nowrap ${numericCols[ci] ? "num text-right text-fg" : "text-mist-200"}`}>
                            {inline(r[ci] ?? "", `${k}r${ri}c${ci}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          case "ul":
            return (
              <ul key={k} className="space-y-1.5">
                {b.items.map((it, ii) => (
                  <li key={ii} className="flex gap-2.5">
                    <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-violet to-cyan" />
                    <span className="min-w-0">{inline(it, `${k}-${ii}`)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={k} className="space-y-1.5">
                {b.items.map((it, ii) => (
                  <li key={ii} className="flex gap-2.5">
                    <span className="num mt-px grid h-5 min-w-5 shrink-0 place-items-center rounded-md bg-violet/15 px-1 text-[0.7rem] font-semibold text-violet">{ii + 1}</span>
                    <span className="min-w-0">{inline(it, `${k}-${ii}`)}</span>
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={k} className="border-l-2 border-violet/50 pl-3 text-mist-400 italic">
                {inline(b.text, k)}
              </blockquote>
            );
          case "hr":
            return <hr key={k} className="border-line" />;
          default:
            return (
              <p key={k}>
                {b.lines.map((l, li) => (
                  <Fragment key={li}>
                    {li > 0 && <br />}
                    {inline(l, `${k}-${li}`)}
                  </Fragment>
                ))}
              </p>
            );
        }
      })}
    </div>
  );
}
