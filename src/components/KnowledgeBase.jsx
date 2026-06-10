import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { CONCEPTS, CONCEPT_ORDER } from '../data/concepts.js';
import ConceptView from './ConceptView.jsx';

// Two-pane reference: a list of every topic on the left, the full lesson on the
// right. Rendered inside a wide Modal by App.
export default function KnowledgeBase({ initialId = 'server-basics' }) {
  const [selected, setSelected] = useState(
    CONCEPTS[initialId] ? initialId : CONCEPT_ORDER[0]
  );

  return (
    <div className="flex h-[70vh] flex-col sm:flex-row">
      <div className="flex flex-shrink-0 flex-col border-b border-gray-800 sm:w-64 sm:border-b-0 sm:border-r">
        <div className="flex items-center gap-2 border-b border-gray-800 p-4 text-sm font-bold text-white">
          <BookOpen size={18} className="text-blue-400" /> Knowledge Base
        </div>
        <div className="flex gap-1 overflow-x-auto p-2 sm:flex-col sm:overflow-y-auto custom-scrollbar">
          {CONCEPT_ORDER.map((id) => {
            const c = CONCEPTS[id];
            const Icon = c.icon;
            const active = id === selected;
            return (
              <button
                key={id}
                onClick={() => setSelected(id)}
                className={`flex flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors sm:w-full sm:whitespace-normal ${
                  active ? 'bg-blue-600/20 text-blue-200 ring-1 ring-blue-500/30' : 'text-gray-400 hover:bg-gray-800'
                }`}
              >
                <Icon size={16} className="flex-shrink-0" />
                <span className="font-medium leading-tight">{c.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <ConceptView id={selected} />
      </div>
    </div>
  );
}
