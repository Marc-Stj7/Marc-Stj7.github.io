import { interviewRex } from '../../data/interviewRex';
import { labTopics } from '../../data/lab';

export function RdWatchSection() {
  return (
    <section id="labo" aria-labelledby="labo-titre" className="wrap py-16">
      <h2 id="labo-titre" className="text-3xl sm:text-4xl">Labo et veille</h2>
      <dl className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
        {labTopics.map((t) => (
          <div key={t.title}><dt className="text-xl font-bold">{t.title}</dt><dd className="mt-1 max-w-prose">{t.text}</dd></div>
        ))}
      </dl>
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
