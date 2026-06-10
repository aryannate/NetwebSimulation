import { Lock, Check, MapPin } from 'lucide-react';

// Inner content for the "Levels" modal: a 50-cell map of the campaign.
// Unlocked levels are clickable; completed ones show a check.
export default function LevelSelect({ levels, maxUnlocked, completed, currentLevelIdx, onPick }) {
  return (
    <div>
      <div className="border-b border-gray-800 p-6 pb-4">
        <h2 className="text-xl font-bold text-white">Campaign Map</h2>
        <p className="text-sm text-gray-400">
          {completed.length} of {levels.length} clients delivered. Jump to any unlocked level.
        </p>
      </div>

      <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto p-6 custom-scrollbar sm:grid-cols-3 md:grid-cols-4">
        {levels.map((lvl, idx) => {
          const isDone = completed.includes(lvl.level);
          const isCurrent = idx === currentLevelIdx;
          const isLocked = idx > maxUnlocked;

          return (
            <button
              key={lvl.level}
              disabled={isLocked}
              onClick={() => onPick(idx)}
              className={`flex flex-col rounded-lg border p-3 text-left transition-colors ${
                isLocked
                  ? 'cursor-not-allowed border-gray-800 bg-gray-900/50 opacity-50'
                  : isCurrent
                    ? 'border-blue-500 bg-blue-600/20'
                    : isDone
                      ? 'border-green-700/50 bg-green-900/10 hover:border-green-500'
                      : 'border-gray-700 bg-gray-800 hover:border-blue-500'
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className={`text-xs font-bold ${isCurrent ? 'text-blue-300' : 'text-gray-400'}`}>
                  LVL {lvl.level}
                </span>
                {isLocked ? (
                  <Lock size={13} className="text-gray-600" />
                ) : isDone ? (
                  <Check size={14} className="text-green-400" />
                ) : isCurrent ? (
                  <MapPin size={14} className="text-blue-400" />
                ) : null}
              </div>
              <span className="line-clamp-2 text-xs font-semibold leading-tight text-gray-200">
                {lvl.title}
              </span>
              <span className="mt-1 text-[10px] uppercase tracking-wide text-gray-500">{lvl.industry}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
