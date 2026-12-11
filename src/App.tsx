import React, { useEffect, useRef, useState } from 'react';
import { Braces, FileText, FolderOpen, GitBranch, Moon, Sun, SquareTerminal } from 'lucide-react';
import { CodeView } from './components/CodeView';
import { Terminal } from './components/Terminal';
import { FILES, PROFILE, type FileLang, type Theme } from './data/profile';

const THEME_STORAGE_KEY = 'theme';

const FILE_ICONS: Record<FileLang, typeof FileText> = {
  md: FileText,
  json: Braces,
  sh: SquareTerminal,
};

const LANG_LABEL: Record<FileLang, string> = {
  md: 'Markdown',
  json: 'JSON',
  sh: 'Shell Script',
};

// index.html sets data-theme before first paint (saved choice or system preference).
const getInitialTheme = (): Theme => {
  const current = document.documentElement.getAttribute('data-theme');
  if (current === 'dark' || current === 'light') return current;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};

export const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeId, setActiveId] = useState(FILES[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const active = FILES.find((f) => f.id === activeId) ?? FILES[0];
  const [readmeName, readmeRole, ...remainingLines] = active.content.split('\n');
  const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable (private mode); the theme still applies for this visit.
    }
  }, [theme]);

  useEffect(() => {
    editorRef.current?.scrollTo({ top: 0 });
  }, [activeId]);

  const openFile = (name: string) => {
    const file = FILES.find((f) => f.name.toLowerCase() === name.toLowerCase());
    if (file) setActiveId(file.id);
  };

  // Arrow keys move between tabs, following the WAI-ARIA tabs pattern.
  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + FILES.length) % FILES.length;
    setActiveId(FILES[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="desk">
      <div className="window">
        <header className="titlebar">
          <span className="traffic" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="title">
            {active.name} — {PROFILE.handle}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme(nextTheme)}
            aria-label={`Switch to ${nextTheme} theme`}
            title={`Switch to ${nextTheme} theme`}
          >
            {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
          </button>
        </header>

        <div className="workbench">
          <aside className="sidebar" aria-label="Files">
            <div className="sidebar-folder">
              <FolderOpen size={14} aria-hidden="true" />
              portfolio
            </div>
            <ul>
              {FILES.map((file) => {
                const Icon = FILE_ICONS[file.lang];
                return (
                  <li key={file.id}>
                    <button
                      type="button"
                      className="file-btn"
                      aria-current={file.id === activeId ? 'page' : undefined}
                      onClick={() => setActiveId(file.id)}
                    >
                      <Icon size={14} aria-hidden="true" className={`icon-${file.lang}`} />
                      {file.name}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="sidebar-profile">
              <img src={PROFILE.photoUrl} alt="" width={36} height={36} />
              <div>
                <strong>{PROFILE.name}</strong>
                <span>@{PROFILE.handle}</span>
              </div>
            </div>
          </aside>

          <main className="main">
            <div className="tabs" role="tablist" aria-label="Open files">
              {FILES.map((file, i) => {
                const Icon = FILE_ICONS[file.lang];
                const selected = file.id === activeId;
                return (
                  <button
                    key={file.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${file.id}`}
                    aria-selected={selected}
                    aria-controls="editor"
                    tabIndex={selected ? 0 : -1}
                    className="tab"
                    onClick={() => setActiveId(file.id)}
                    onKeyDown={(e) => onTabKeyDown(e, i)}
                  >
                    <Icon size={13} aria-hidden="true" className={`icon-${file.lang}`} />
                    {file.name}
                  </button>
                );
              })}
            </div>

            <div className="breadcrumbs" aria-hidden="true">
              portfolio <span>›</span> {active.name}
            </div>

            <div
              id="editor"
              ref={editorRef}
              className="editor"
              role="tabpanel"
              aria-labelledby={`tab-${active.id}`}
              tabIndex={0}
            >
              {active.id === 'readme' ? (
                <div className="readme">
                  <div className="readme-header">
                    <CodeView content={`${readmeName}\n${readmeRole}`} lang={active.lang} onOpenFile={openFile} />
                    <a
                      className="readme-portrait"
                      href={PROFILE.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`View ${PROFILE.name} on GitHub`}
                    >
                      <img
                        src={PROFILE.photoUrl}
                        alt={`8-bit portrait of ${PROFILE.name} based on his GitHub photo`}
                        width={260}
                        height={260}
                      />
                    </a>
                  </div>
                  <div className="readme-body">
                    <CodeView
                      content={remainingLines.join('\n')}
                      lang={active.lang}
                      startLineNumber={3}
                      onOpenFile={openFile}
                    />
                  </div>
                </div>
              ) : (
                <CodeView content={active.content} lang={active.lang} onOpenFile={openFile} />
              )}
            </div>

            <Terminal onOpenFile={openFile} onTheme={setTheme} />
          </main>
        </div>

        <footer className="statusbar">
          <span className="status-branch">
            <GitBranch size={12} aria-hidden="true" />
            main
          </span>
          <span className="status-focus">{PROFILE.focus.join(' · ')}</span>
          <span className="status-right">{LANG_LABEL[active.lang]}</span>
          <span>UTF-8</span>
        </footer>
      </div>
    </div>
  );
};

export default App;
