import React, { useEffect, useRef, useState } from 'react';
import { FILES, PROFILE, PROJECTS, type Theme } from '../data/profile';

interface TerminalLine {
  kind: 'cmd' | 'out' | 'err';
  text: string;
  href?: string;
}

interface TerminalProps {
  onOpenFile: (name: string) => void;
  onTheme: (theme: Theme) => void;
}

const PROMPT = `${PROFILE.handle}@0x90:~$`;

const WHOAMI = `${PROFILE.name}: ${PROFILE.years} years in cybersecurity, defending and protecting systems across ${PROFILE.focus.join(', ')}`;

const HELP: TerminalLine[] = [
  ['whoami', 'who I am'],
  ['ls', 'list files'],
  ['cat <file>', 'open a file in the editor'],
  ['projects', 'list my projects'],
  ['contact', 'how to reach me'],
  ['github | linkedin | medium', 'open a profile'],
  ['theme dark | light', 'switch the colour theme'],
  ['clear', 'clear the terminal'],
].map(([cmd, what]) => ({ kind: 'out' as const, text: `  ${cmd.padEnd(28)}${what}` }));

const INITIAL: TerminalLine[] = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', text: WHOAMI },
  { kind: 'out', text: "Type 'help' to see what you can do here." },
];

export const Terminal: React.FC<TerminalProps> = ({ onOpenFile, onTheme }) => {
  const [lines, setLines] = useState<TerminalLine[]>(INITIAL);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [lines]);

  const openProfile = (key: keyof typeof PROFILE.links): TerminalLine[] => {
    window.open(PROFILE.links[key], '_blank', 'noopener,noreferrer');
    return [{ kind: 'out', text: `opening ${PROFILE.links[key]}`, href: PROFILE.links[key] }];
  };

  const run = (raw: string): TerminalLine[] | 'clear' => {
    const [command = '', ...args] = raw.trim().split(/\s+/);
    const arg = args.join(' ');

    switch (command.toLowerCase()) {
      case '':
        return [];
      case 'help':
        return HELP;
      case 'whoami':
        return [{ kind: 'out', text: WHOAMI }];
      case 'ls':
        return [{ kind: 'out', text: FILES.map((f) => f.name).join('   ') }];
      case 'cat':
      case 'open':
      case 'vim':
      case 'code': {
        const file = FILES.find((f) => f.name.toLowerCase() === arg.toLowerCase());
        if (!arg) return [{ kind: 'err', text: `usage: ${command} <file>. Try 'ls'.` }];
        if (!file) return [{ kind: 'err', text: `${command}: ${arg}: no such file` }];
        onOpenFile(file.name);
        return [{ kind: 'out', text: `opened ${file.name}` }];
      }
      case 'projects':
        return PROJECTS.map((p) => ({ kind: 'out' as const, text: `  ${p.name.padEnd(12)}${p.summary}`, href: p.url }));
      case 'contact':
        return [
          { kind: 'out', text: 'Open to consulting work. LinkedIn is fastest:' },
          { kind: 'out', text: `  ${PROFILE.links.linkedin}`, href: PROFILE.links.linkedin },
        ];
      case 'github':
      case 'linkedin':
      case 'medium':
        return openProfile(command.toLowerCase() as keyof typeof PROFILE.links);
      case 'theme':
        if (arg === 'dark' || arg === 'light') {
          onTheme(arg);
          return [{ kind: 'out', text: `theme set to ${arg}` }];
        }
        return [{ kind: 'err', text: 'usage: theme dark | light' }];
      case 'clear':
        return 'clear';
      case 'sudo':
        return [{ kind: 'err', text: `${PROFILE.handle} is not in the sudoers file. This incident will be reported.` }];
      case 'rm':
        return [{ kind: 'err', text: 'Nice try.' }];
      case 'exit':
        return [{ kind: 'out', text: 'There is no escape. Try contact instead.' }];
      default:
        return [{ kind: 'err', text: `command not found: ${command}. Type 'help'.` }];
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = run(input);
    if (result === 'clear') {
      setLines([]);
    } else {
      setLines((prev) => [...prev, { kind: 'cmd', text: input }, ...result]);
    }
    if (input.trim()) setHistory((prev) => [...prev, input]);
    setHistoryIndex(-1);
    setInput('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const next = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown' && historyIndex !== -1) {
      e.preventDefault();
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <section className="terminal" aria-label="Terminal" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div className="panel-header">
        <span className="panel-tab">Terminal</span>
        <span className="panel-hint">try: help, ls, projects, theme light</span>
      </div>
      <div className="terminal-output" ref={outputRef} aria-live="polite">
        {lines.map((line, i) => (
          <div key={i} className={`term-line term-${line.kind}`}>
            {line.kind === 'cmd' && <span className="term-prompt">{PROMPT} </span>}
            {line.href ? (
              <a href={line.href} target="_blank" rel="noopener noreferrer">
                {line.text}
              </a>
            ) : (
              line.text
            )}
          </div>
        ))}
        <form className="term-input-row" onSubmit={onSubmit}>
          <label htmlFor="term-input" className="term-prompt">
            {PROMPT}
          </label>
          <input
            id="term-input"
            ref={inputRef}
            className="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Terminal command"
          />
        </form>
      </div>
    </section>
  );
};
