import { Lightbulb, Sparkles, Quote } from 'lucide-react';
import { CONCEPTS } from '../data/concepts.js';

// Renders one Knowledge Base topic in full: what it is, why it matters,
// a real-world analogy and a pro tip. Used by the concept modal, the
// "New Concept Unlocked" pop-up and the Knowledge Base browser.
export default function ConceptView({ id, compact = false }) {
  const c = CONCEPTS[id];
  if (!c) return null;
  const Icon = c.icon;

  return (
    <div>
      <div className="flex items-start gap-4 border-b border-gray-800 p-6 pb-5">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30">
          <Icon size={26} />
        </div>
        <div className="pr-6">
          <h2 className="text-xl font-bold text-white">{c.title}</h2>
          <p className="text-sm text-blue-300/80">{c.tagline}</p>
        </div>
      </div>

      <div className={`space-y-4 overflow-y-auto p-6 ${compact ? 'max-h-[40vh]' : 'max-h-[58vh]'} custom-scrollbar`}>
        {c.what.map((para, i) => (
          <p key={i} className="text-sm leading-relaxed text-gray-300">{para}</p>
        ))}

        <div className="rounded-lg border border-amber-700/40 bg-amber-900/10 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-400">
            <Sparkles size={14} /> Why it matters
          </div>
          <p className="text-sm text-amber-100/90">{c.why}</p>
        </div>

        <div className="rounded-lg border border-purple-700/40 bg-purple-900/10 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-purple-300">
            <Quote size={14} /> Think of it like…
          </div>
          <p className="text-sm italic text-purple-100/90">{c.analogy}</p>
        </div>

        <div className="rounded-lg border border-green-700/40 bg-green-900/10 p-4">
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-green-400">
            <Lightbulb size={14} /> Pro tip
          </div>
          <p className="text-sm text-green-100/90">{c.proTip}</p>
        </div>
      </div>
    </div>
  );
}
