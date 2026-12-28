import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type SyntheticEvent } from 'react';
import { useVault } from '../../context/VaultContext';
import { runCommand, type OutputLine, type Tone } from './commands';

const PROMPT = 'user@devsecops:~$';
const SHORTCUTS = ['help', 'whoami', 'cypki --help', 'pipeline'];
const TONES: Record<Tone, string> = { normal: 'text-paper', muted: 'text-mist', error: 'text-seal', ok: 'text-valid' };

interface Entry { id: number; command: string; lines: OutputLine[] }

const result = runCommand('whoami');
const INITIAL: Entry[] = [{ id: 0, command: 'whoami', lines: result.kind === 'output' ? result.lines : [] }];

const isUnlock = (text: string) => /^\s*unlock\s/i.test(text);

export function Terminal() {
  const { unlock } = useVault();
  const [entries, setEntries] = useState<Entry[]>(INITIAL);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const nextId = useRef(1);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = entries.length > 1 ? screen.current.scrollHeight : 0;
  }, [entries]);

  function execute(raw: string) {
    const command = raw.trim();
    setValue('');
    setCursor(null);
    if (command && !isUnlock(command)) setHistory((h) => (h.at(-1) === command ? h : [...h, command]));
    const r = runCommand(command);
    if (r.kind === 'clear') return setEntries([]);
    const id = nextId.current++;
    if (r.kind === 'unlock') {
      const show = (text: string, tone: Tone) => {
        const entry: Entry = { id, command: 'unlock ••••••', lines: [{ text, tone }] };
        setEntries((e) => [...e.filter((x) => x.id !== id), entry]);
      };
      show('Déchiffrement…', 'muted');
      void unlock(r.code).then((ok) => (ok ? show('Coffre ouvert. Les informations sont en haut de la page.', 'ok') : show("Code non reconnu. Vérifiez qu’il est complet ou demandez-en un nouveau en réponse à ma candidature.", 'error')));
      return;
    }
    setEntries((e) => [...e, { id, command, lines: r.lines }]);
  }

  function onSubmit(event: SyntheticEvent) {
    event.preventDefault();
    execute(value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if ((event.key !== 'ArrowUp' && event.key !== 'ArrowDown') || history.length === 0) return;
    event.preventDefault();
    const from = cursor ?? history.length;
    const next = Math.max(0, from + (event.key === 'ArrowUp' ? -1 : 1));
    setCursor(next >= history.length ? null : next);
    setValue(history[next] ?? '');
  }

  return (
    <div className="min-w-0 rounded-lg border border-line bg-deep shadow-[0_24px_60px_-24px_#000]">
      <div ref={screen} role="log" aria-label="Sortie du terminal" aria-live="polite" tabIndex={0} className="h-72 overflow-y-auto overscroll-contain px-4 pt-4 font-mono text-[0.9rem] leading-relaxed sm:h-96">
        {entries.map((entry) => (
          <div key={entry.id} className="mb-3">
            <p className="break-words"><span className="text-brass">{PROMPT}</span> {entry.command}</p>
            {entry.lines.map((l, i) => (
              <p key={i} style={{ '--line': Math.min(i, 24) } as CSSProperties} className={`terminal-line break-words whitespace-pre-wrap ${TONES[l.tone]}`}>{l.text}</p>
            ))}
          </div>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line px-4 focus-within:border-brass">
        <label htmlFor="terminal-input" className="shrink-0 font-mono text-[0.9rem] text-brass">
          <span aria-hidden="true">$</span><span className="sr-only">Commande du terminal</span>
        </label>
        <input id="terminal-input" name="command" type={isUnlock(value) ? 'password' : 'text'} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} placeholder="Tapez help…" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="send" className="min-h-12 w-full min-w-0 bg-transparent font-mono text-base placeholder:text-mist focus-visible:outline-none" />
      </form>
      <div className="flex flex-wrap gap-2 border-t border-line p-3">
        {SHORTCUTS.map((c) => (
          <button key={c} type="button" onClick={() => execute(c)} className="min-h-11 rounded border border-line px-3 font-mono text-sm hover:border-brass">{c}</button>
        ))}
      </div>
    </div>
  );
}
