import React from 'react';
import type { FileLang } from '../data/profile';

interface Token {
  text: string;
  kind?: string;
  href?: string;
}

interface CodeViewProps {
  content: string;
  lang: FileLang;
  startLineNumber?: number;
  /** Called for links that point at another portfolio file (e.g. "contact.sh"). */
  onOpenFile: (name: string) => void;
}

const URL_RE = /https?:\/\/[^\s"')]+/g;

const withLinks = (text: string, kind?: string): Token[] => {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(URL_RE)) {
    const at = match.index ?? 0;
    if (at > last) tokens.push({ text: text.slice(last, at), kind });
    tokens.push({ text: match[0], kind: 'link', href: match[0] });
    last = at + match[0].length;
  }
  if (last < text.length) tokens.push({ text: text.slice(last), kind });
  return tokens;
};

const INLINE_MD = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

const markdownInline = (text: string): Token[] => {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_MD)) {
    const at = match.index ?? 0;
    if (at > last) tokens.push(...withLinks(text.slice(last, at)));
    const m = match[0];
    if (m.startsWith('**')) {
      tokens.push({ text: '**', kind: 'punct' }, { text: m.slice(2, -2), kind: 'strong' }, { text: '**', kind: 'punct' });
    } else {
      const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(m) ?? [];
      tokens.push(
        { text: '[', kind: 'punct' },
        { text: label, kind: 'link', href },
        { text: `](${href})`, kind: 'punct' },
      );
    }
    last = at + m.length;
  }
  if (last < text.length) tokens.push(...withLinks(text.slice(last)));
  return tokens;
};

const markdownLine = (line: string): Token[] => {
  if (line.startsWith('## ')) return [{ text: '## ', kind: 'punct' }, { text: line.slice(3), kind: 'h2' }];
  if (line.startsWith('# ')) return [{ text: '# ', kind: 'punct' }, { text: line.slice(2), kind: 'h1' }];
  if (line.startsWith('> ')) return [{ text: '> ', kind: 'punct' }, { text: line.slice(2), kind: 'quote' }];
  if (line.startsWith('- ')) return [{ text: '- ', kind: 'punct' }, ...markdownInline(line.slice(2))];
  return markdownInline(line);
};

const JSON_RE = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|(true|false|null)|([{}[\],])/g;

const jsonLine = (line: string): Token[] => {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(JSON_RE)) {
    const at = match.index ?? 0;
    if (at > last) tokens.push({ text: line.slice(last, at) });
    const [whole, str, colon, num, lit, punct] = match;
    if (str) {
      const inner = str.slice(1, -1);
      if (colon) {
        tokens.push({ text: str, kind: 'key' }, { text: colon, kind: 'punct' });
      } else if (/^https?:\/\//.test(inner)) {
        tokens.push({ text: '"', kind: 'string' }, { text: inner, kind: 'link', href: inner }, { text: '"', kind: 'string' });
      } else {
        tokens.push({ text: str, kind: 'string' });
      }
    } else if (num) tokens.push({ text: num, kind: 'number' });
    else if (lit) tokens.push({ text: lit, kind: 'keyword' });
    else if (punct) tokens.push({ text: punct, kind: 'punct' });
    last = at + whole.length;
  }
  if (last < line.length) tokens.push({ text: line.slice(last) });
  return tokens;
};

const shellLine = (line: string): Token[] => {
  if (line.trimStart().startsWith('#')) return [{ text: line, kind: 'comment' }];
  const match = /^(\s*)(\S+)(.*)$/.exec(line);
  if (!match) return [{ text: line }];
  const [, indent, command, rest] = match;
  return [{ text: indent }, { text: command, kind: 'keyword' }, ...withLinks(rest)];
};

const HIGHLIGHTERS: Record<FileLang, (line: string) => Token[]> = {
  md: markdownLine,
  json: jsonLine,
  sh: shellLine,
};

export const CodeView: React.FC<CodeViewProps> = ({ content, lang, startLineNumber = 1, onOpenFile }) => {
  const lines = content.replace(/\n$/, '').split('\n');
  const highlight = HIGHLIGHTERS[lang];

  return (
    <div className="code-view">
      {lines.map((line, i) => (
        <div key={i} className="code-line">
          <span className="line-number" aria-hidden="true">
            {i + startLineNumber}
          </span>
          <code>
            {line === ''
              ? '​'
              : highlight(line).map((token, j) => {
                  if (token.href && !/^https?:/.test(token.href)) {
                    return (
                      <button key={j} type="button" className="tok-link" onClick={() => onOpenFile(token.href!)}>
                        {token.text}
                      </button>
                    );
                  }
                  if (token.href) {
                    return (
                      <a key={j} className="tok-link" href={token.href} target="_blank" rel="noopener noreferrer">
                        {token.text}
                      </a>
                    );
                  }
                  return (
                    <span key={j} className={token.kind ? `tok-${token.kind}` : undefined}>
                      {token.text}
                    </span>
                  );
                })}
          </code>
        </div>
      ))}
    </div>
  );
};
