import { useEffect, useId, useRef, useState } from 'react';

export function MermaidDiagram({ source, label }: { source: string; label: string }) {
  const id = `diagramme-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const target = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let active = true;
    async function draw() {
      try {
        const { default: mermaid } = await import('mermaid');
        const css = getComputedStyle(document.documentElement);
        const color = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          theme: 'base',
          themeVariables: { darkMode: css.colorScheme !== 'light', background: color('deep'), primaryColor: color('petrol'), primaryTextColor: color('paper'), primaryBorderColor: color('brass'), lineColor: color('mist'), fontFamily: 'National Park, system-ui, sans-serif' },
        });
        const { svg } = await mermaid.render(id, source);
        if (!active || !target.current) return;
        target.current.innerHTML = svg;
        // Le conteneur porte déjà le rôle image et la description.
        target.current.querySelector('svg')?.setAttribute('aria-hidden', 'true');
        setState('ready');
      } catch {
        if (active) setState('failed');
      }
    }
    void draw();
    return () => { active = false; };
  }, [id, source]);

  if (state === 'failed') {
    return (
      <div>
        <p className="mb-2 text-mist">Le diagramme n’a pas pu être dessiné. Voici son code source.</p>
        <pre tabIndex={0} aria-label={`Code source : ${label}`} className="overflow-x-auto rounded bg-deep p-4 font-mono text-sm">{source}</pre>
      </div>
    );
  }
  return (
    <div role="group" aria-label="Diagramme, défilement horizontal possible" tabIndex={0} className="overflow-x-auto rounded bg-deep p-4">
      {state === 'loading' && <p role="status" className="text-mist">Chargement du diagramme…</p>}
      <div ref={target} role="img" aria-label={label} className="min-w-[34rem] [&_svg]:mx-auto" hidden={state === 'loading'} />
    </div>
  );
}
