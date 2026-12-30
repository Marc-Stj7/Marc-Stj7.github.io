import { Bot, Boxes, Container, KeyRound } from 'lucide-react';
import { interviewRex } from '../../data/interviewRex';
import { labTopics } from '../../data/lab';

const ICONS = [KeyRound, Boxes, Container, Bot];

export function RdWatchSection() {
  return (
    <section id="labo" aria-labelledby="labo-titre" className="wrap py-14">
      <h2 id="labo-titre" className="text-3xl sm:text-4xl">Labo et veille</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {labTopics.map((t, i) => {
          const Icon = ICONS[i] ?? Boxes;
          return (
            <li key={t.title} className="card">
              <Icon aria-hidden="true" size={24} className="text-azure" />
              <h3 className="mt-3 text-lg">{t.title}</h3>
              <p className="mt-2 text-mist">{t.text}</p>
            </li>
          );
        })}
      </ul>
      {interviewRex.length > 0 && (
        <div className="mt-14">
          <h3 className="text-2xl">Retours d’expérience d’entretiens</h3>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {interviewRex.map((r) => (
              <li key={r.id} className="py-5">
                <h4 className="text-lg font-bold">{r.targetRole}</h4>
                <p className="text-mist">{r.keyTopics.join(', ')}</p>
                <p className="mt-2 max-w-prose">{r.selfAnalysis}</p>
                <p className="mt-2 max-w-prose"><strong>Action menée :</strong> {r.actionTaken}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
