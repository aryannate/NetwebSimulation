import { Server, Cpu, MemoryStick, HardDrive, Network, Play, RotateCcw, BookOpen, GraduationCap } from 'lucide-react';

const PILLARS = [
  { icon: Cpu, label: 'Compute', desc: 'CPUs & GPUs do the work' },
  { icon: MemoryStick, label: 'Memory', desc: 'Fast RAM holds live data' },
  { icon: HardDrive, label: 'Storage', desc: 'Disks keep data for good' },
  { icon: Network, label: 'Plumbing', desc: 'Board, power, cooling, network' }
];

export default function WelcomeScreen({ onStart, onContinue, hasProgress, onOpenKnowledge }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-950 p-6 text-gray-100">
      <div className="w-full max-w-3xl animate-slide-up">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-blue-600/20 p-4 ring-1 ring-blue-500/30">
            <Server className="text-blue-400" size={44} />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Netweb AI Architect
          </h1>
          <p className="mt-3 text-lg text-blue-300">
            Build enterprise servers from bare metal across 50 levels — and learn how every part works along the way.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PILLARS.map((p) => (
            <div key={p.label} className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-center">
              <p.icon className="mx-auto mb-2 text-blue-400" size={24} />
              <div className="text-sm font-bold text-gray-100">{p.label}</div>
              <div className="mt-1 text-xs text-gray-500">{p.desc}</div>
            </div>
          ))}
        </div>

        <div className="mb-8 rounded-xl border border-gray-800 bg-gray-900 p-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-400">
            <GraduationCap size={16} className="text-blue-400" /> How it works
          </div>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex gap-2"><span className="text-blue-400">1.</span> Read each client's brief — a real-world scenario with targets and a budget.</li>
            <li className="flex gap-2"><span className="text-blue-400">2.</span> Pick compatible parts to build a server (or a multi-node cluster template).</li>
            <li className="flex gap-2"><span className="text-blue-400">3.</span> Hit <span className="font-semibold text-gray-100">Validate</span>. The skeptic checks compatibility, power, cooling, cabling and cost.</li>
            <li className="flex gap-2"><span className="text-blue-400">4.</span> Every component has a <span className="font-semibold text-gray-100">Learn</span> button, and new ideas unlock as you progress.</li>
          </ul>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          {hasProgress && (
            <button
              onClick={onContinue}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-bold text-white shadow-lg transition-colors hover:bg-blue-500 sm:w-auto"
            >
              <Play size={18} /> Continue
            </button>
          )}
          <button
            onClick={onStart}
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold shadow-lg transition-colors sm:w-auto ${
              hasProgress
                ? 'bg-gray-800 text-gray-200 hover:bg-gray-700'
                : 'bg-blue-600 text-white hover:bg-blue-500'
            }`}
          >
            {hasProgress ? <><RotateCcw size={18} /> Restart from Level 1</> : <><Play size={18} /> Start Building</>}
          </button>
          <button
            onClick={onOpenKnowledge}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-700 px-6 py-3 font-semibold text-gray-300 transition-colors hover:bg-gray-800 sm:w-auto"
          >
            <BookOpen size={18} /> Knowledge Base
          </button>
        </div>

        <p className="mt-8 text-center text-xs text-gray-600">
          A Netweb / Tyrone Systems pre-sales training simulation. Your progress is saved in this browser.
        </p>
      </div>
    </div>
  );
}
