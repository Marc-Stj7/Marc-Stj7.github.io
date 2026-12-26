import { describe, expect, it } from 'vitest';
import { projects } from './projects';
import { screenshotCount, screenshotsOf } from './screenshots';

describe('captures d\u2019écran', () => {
  it('donne à chaque capture une adresse publique sous /captures/<projet>/', () => {
    const [first] = screenshotsOf('cypki');
    expect(first?.src).toBe(`/captures/cypki/${first?.file}`);
  });
  it('ne renvoie rien pour un projet sans capture (le bloc reste masqué)', () => {
    expect(screenshotsOf('bookhouse')).toEqual([]);
  });
  it('ne parle que de projets existants', () => {
    const ids = new Set(projects.map((p) => p.id));
    for (const p of projects) for (const s of screenshotsOf(p.id)) expect(ids.has(s.projectId)).toBe(true);
    const total = projects.reduce((n, p) => n + screenshotsOf(p.id).length, 0);
    expect(total).toBe(screenshotCount);
  });
});
