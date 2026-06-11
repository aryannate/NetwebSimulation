import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Server, AlertTriangle, CheckCircle, ChevronRight, Info, DollarSign,
  Activity, BookOpen, Map, RotateCcw, Trophy, GraduationCap, Lightbulb,
  Target
} from 'lucide-react';

import { CATALOG, CATEGORIES, findItem } from './data/catalog.js';
import { LEVELS } from './data/levels.js';
import { CONCEPTS } from './data/concepts.js';
import { computeMetrics, validate, getReq, computeSuggestedBuild } from './lib/engine.js';

import Modal from './components/Modal.jsx';
import ConceptView from './components/ConceptView.jsx';
import KnowledgeBase from './components/KnowledgeBase.jsx';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import LevelSelect from './components/LevelSelect.jsx';

const STORAGE_KEY = 'netweb-architect-state-v1';

const DEFAULT_STATE = {
  screen: 'welcome',
  currentLevelIdx: 0,
  bom: {},
  activeTab: 'chassis',
  tutorialStep: 0,
  progress: { maxUnlocked: 0, completed: [], seen: [] },
  conceptId: null,
  showKnowledge: false,
  showLevels: false,
  newConceptId: null,
  showFinale: false,
  showSolution: false,
  validationResult: null
};

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const stored = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...stored,
      progress: { ...DEFAULT_STATE.progress, ...(stored.progress || {}) },
      bom: stored.bom || {},
    };
  } catch { /* ignore corrupt storage */ }
  return DEFAULT_STATE;
};

// Map a build-tab category to its Knowledge Base topic.
const conceptForCategory = (cat) =>
  CATEGORIES.find((c) => c.key === cat)?.concept || 'server-basics';

// Concise spec pills shown on each component card.
const itemSpecs = (item) => {
  const s = [];
  if (item.socket) s.push(item.socket);
  if (item.cores) s.push(`${item.cores} cores`);
  if (item.tdp) s.push(`TDP ${item.tdp}W`);
  if (item.maxTdp) s.push(`cools ≤ ${item.maxTdp}W`);
  if (item.liquid) s.push('Liquid');
  if (item.cap) s.push(`${item.cap}GB`);
  if (item.capacity) s.push(`${item.capacity}TB`);
  if (item.tflops > 0) s.push(`${item.tflops} TFLOPS`);
  if (item.type_aoc) s.push(item.type_aoc);
  if (item.wattage) s.push(`Output ${item.wattage}W`);
  if (item.power && !item.tdp) s.push(`${item.power}W`);
  if (item.maxPcie) s.push(`${item.maxPcie} PCIe slots`);
  if (item.maxPsu) s.push(`${item.maxPsu} PSU bays`);
  if (item.cpuSlots) s.push(`${item.cpuSlots} CPU socket${item.cpuSlots > 1 ? 's' : ''}`);
  if (item.speed) s.push(item.speed);
  if (item.bandwidth) s.push(item.bandwidth);
  if (item.efficiency) s.push(item.efficiency);
  if (item.density) s.push(item.density);
  if (item.latency) s.push(item.latency);
  return s;
};

const TONE = {
  blue: 'border-blue-700/50 bg-blue-900/20 text-blue-300',
  yellow: 'border-yellow-700/50 bg-yellow-900/20 text-yellow-300',
  purple: 'border-purple-700/50 bg-purple-900/20 text-purple-300',
  gray: 'border-gray-700 bg-gray-800 text-gray-300'
};
const Chip = ({ children, tone = 'gray' }) => (
  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${TONE[tone]}`}>{children}</span>
);

const reqChips = (req) => {
  const c = [];
  if (req.nodes > 1) c.push({ label: `Cluster ×${req.nodes}`, tone: 'yellow' });
  if (req.tflops > 0) c.push({ label: `${req.tflops} TFLOPS`, tone: 'blue' });
  if (req.storage > 0) c.push({ label: `${req.storage} TB`, tone: 'blue' });
  if (req.ram > 0) c.push({ label: `${req.ram} GB RAM`, tone: 'blue' });
  if (req.minCores > 0) c.push({ label: `${req.minCores} cores`, tone: 'blue' });
  if (req.dualCpu) c.push({ label: 'Dual CPU', tone: 'purple' });
  if (req.needsRaid) c.push({ label: 'RAID', tone: 'purple' });
  if (req.redundantPower) c.push({ label: 'Redundant PSU', tone: 'purple' });
  if (req.needsLiquidCooling) c.push({ label: 'Liquid Cooling', tone: 'purple' });
  if (req.needsNic) c.push({ label: 'Cluster NIC', tone: 'purple' });
  if (req.needsTransceiver) c.push({ label: 'Optics', tone: 'purple' });
  return c;
};

function MetricRow({ label, children, ok }) {
  const color = ok === false ? 'text-red-400 font-semibold' : ok === true ? 'text-green-400' : 'text-gray-200';
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-400">{label}</span>
      <span className={`font-mono ${color}`}>{children}</span>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(loadState);
  const {
    screen, currentLevelIdx, bom, activeTab, tutorialStep,
    progress, conceptId, showKnowledge, showLevels, newConceptId, showFinale,
    showSolution, validationResult
  } = state;

  const setField = (field, valueOrUpdater) => {
    setState((prev) => ({
      ...prev,
      [field]: typeof valueOrUpdater === 'function'
        ? valueOrUpdater(prev[field])
        : valueOrUpdater
    }));
  };

  const setScreen = (screen) => setField('screen', screen);
  const setCurrentLevelIdx = (currentLevelIdx) => setField('currentLevelIdx', currentLevelIdx);
  const setBom = (bom) => setField('bom', bom);
  const setActiveTab = (activeTab) => setField('activeTab', activeTab);
  const setTutorialStep = (tutorialStep) => setField('tutorialStep', tutorialStep);
  const setProgress = (progressOrUpdater) => setField('progress', progressOrUpdater);
  const setConceptId = (conceptId) => setField('conceptId', conceptId);
  const setShowKnowledge = (showKnowledge) => setField('showKnowledge', showKnowledge);
  const setShowLevels = (showLevels) => setField('showLevels', showLevels);
  const setShowSolution = (showSolution) => setField('showSolution', showSolution);
  const setNewConceptId = (newConceptId) => setField('newConceptId', newConceptId);
  const setShowFinale = (showFinale) => setField('showFinale', showFinale);
  const setValidationResult = (validationResult) => setField('validationResult', validationResult);

  const saveState = (nextState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch { /* ignore storage issues */ }
  };

  useEffect(() => {
    saveState(state);
  }, [state]);

  const level = LEVELS[currentLevelIdx];
  const req = useMemo(() => getReq(level), [level]);
  const metrics = useMemo(() => computeMetrics(bom, level), [bom, level]);
  const suggestedBuild = useMemo(() => computeSuggestedBuild(level), [level]);

  // Introduce a brand-new concept the first time a level that owns one loads.
  useEffect(() => {
    if (screen !== 'play') return;
    const nc = level.newConcept;
    if (nc && CONCEPTS[nc] && !progress.seen.includes(nc)) setNewConceptId(nc);
  }, [screen, level, progress.seen]);

  const hasProgress = progress.maxUnlocked > 0 || progress.completed.length > 0;

  const loadLevel = useCallback((idx) => {
    setCurrentLevelIdx(idx);
    setBom({});
    setActiveTab('chassis');
    setTutorialStep(0);
    setValidationResult(null);
    setShowSolution(false);
  }, []);

  const startFresh = () => {
    setProgress({ maxUnlocked: 0, completed: [], seen: [] });
    loadLevel(0);
    setScreen('play');
  };
  const continueGame = () => {
    loadLevel(Math.min(progress.maxUnlocked, LEVELS.length - 1));
    setScreen('play');
  };

  const updateBom = (item, delta) => {
    setBom((prev) => {
      const next = { ...prev };
      const q = (prev[item.id] || 0) + delta;
      if (q <= 0) delete next[item.id];
      else next[item.id] = q;
      return next;
    });
  };

  const doValidate = () => {
    const result = validate(bom, level, suggestedBuild);
    setValidationResult(result);
    if (result.success) {
      setProgress((p) => ({
        ...p,
        completed: p.completed.includes(level.level) ? p.completed : [...p.completed, level.level],
        maxUnlocked: Math.min(LEVELS.length - 1, Math.max(p.maxUnlocked, currentLevelIdx + 1))
      }));
    }
  };

  const advanceLevel = () => {
    setValidationResult(null);
    if (currentLevelIdx < LEVELS.length - 1) loadLevel(currentLevelIdx + 1);
    else setShowFinale(true);
  };

  const dismissNewConcept = () => {
    if (newConceptId) setProgress((p) => ({ ...p, seen: [...new Set([...p.seen, newConceptId])] }));
    setNewConceptId(null);
  };

  // ---------------------------------------------------------------- Welcome
  if (screen === 'welcome') {
    return (
      <>
        <WelcomeScreen
          onStart={startFresh}
          onContinue={continueGame}
          hasProgress={hasProgress}
          onOpenKnowledge={() => setShowKnowledge(true)}
        />
        {showKnowledge && (
          <Modal onClose={() => setShowKnowledge(false)} maxWidth="max-w-5xl">
            <KnowledgeBase />
          </Modal>
        )}
      </>
    );
  }

  const budgetLeft = level.budget - metrics.cost;
  const focus = CONCEPTS[level.focus];
  const FocusIcon = focus?.icon || Lightbulb;

  // ---------------------------------------------------------------- Builder
  return (
    <div className="flex h-screen flex-col bg-gray-950 font-sans text-gray-100">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 bg-gray-900 p-3 px-4 shadow-md">
        <div className="flex items-center gap-3">
          <Server className="text-blue-500" size={26} />
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight">
              Netweb AI Architect <span className="hidden text-xs font-normal text-blue-400 sm:inline">| Enterprise Presales Sim</span>
            </h1>
            <div className="mt-0.5 h-1 w-40 overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${(progress.completed.length / LEVELS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <button onClick={() => setShowKnowledge(true)} className="flex items-center gap-1.5 rounded-lg border border-gray-700 px-3 py-2 text-gray-300 transition-colors hover:bg-gray-800">
            <BookOpen size={16} /> <span className="hidden sm:inline">Learn</span>
          </button>
          <button onClick={() => setShowLevels(true)} className="flex items-center gap-1.5 rounded-lg border border-gray-700 px-3 py-2 text-gray-300 transition-colors hover:bg-gray-800">
            <Map size={16} /> <span className="hidden sm:inline">Levels</span>
          </button>
          <div className="flex flex-col items-end">
            <span className="text-xs text-gray-400">Level {currentLevelIdx + 1} / {LEVELS.length}</span>
            <span className="max-w-[12rem] truncate font-semibold text-blue-400">{level.title}</span>
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5">
            <span className="block text-[10px] text-gray-400">Budget left</span>
            <span className={`font-mono text-base ${budgetLeft < 0 ? 'text-red-400' : 'text-green-400'}`}>
              ${budgetLeft.toLocaleString()}
            </span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* LEFT: BRIEF, REQUIREMENTS, CONCEPT SPOTLIGHT, TUTORIAL */}
        <aside className="flex w-72 flex-shrink-0 flex-col gap-5 overflow-y-auto border-r border-gray-800 bg-gray-900 p-5 custom-scrollbar xl:w-80">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-gray-300">Client Brief</h2>
              <Chip tone="gray">{level.industry}</Chip>
            </div>
            <p className="mb-1 text-xs font-semibold text-blue-300">{level.client}</p>
            <p className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm leading-relaxed text-gray-300">
              {level.brief}
            </p>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">Requirements</h3>
            <div className="flex flex-wrap gap-1.5">
              {reqChips(req).map((c, i) => <Chip key={i} tone={c.tone}>{c.label}</Chip>)}
            </div>
          </div>

          {/* CONCEPT SPOTLIGHT */}
          {focus && (
            <button
              onClick={() => setConceptId(level.focus)}
              className="group rounded-lg border border-blue-800/60 bg-blue-900/15 p-3 text-left transition-colors hover:border-blue-600"
            >
              <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-blue-400">
                <Target size={13} /> Concept Spotlight
              </div>
              <div className="flex items-center gap-2">
                <FocusIcon size={18} className="text-blue-300" />
                <span className="text-sm font-semibold text-gray-100">{focus.title}</span>
              </div>
              <p className="mt-1 text-xs text-gray-400">{focus.tagline}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-400 group-hover:underline">
                Open lesson <ChevronRight size={12} />
              </span>
            </button>
          )}

          {/* TUTORIAL */}
          <div className="relative mt-auto rounded-lg border border-blue-800 bg-blue-900/20 p-4">
            <div className="absolute -top-3 left-4 rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">Walkthrough</div>
            <p className="mb-3 mt-2 min-h-[4rem] text-sm text-blue-100">{level.tutorial[tutorialStep]}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs text-blue-400">Step {tutorialStep + 1}/{level.tutorial.length}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setTutorialStep((s) => Math.max(0, s - 1))}
                  disabled={tutorialStep === 0}
                  className="rounded bg-blue-800/60 px-2.5 py-1 text-xs transition-colors hover:bg-blue-700 disabled:opacity-40"
                >Back</button>
                <button
                  onClick={() => setTutorialStep((s) => Math.min(level.tutorial.length - 1, s + 1))}
                  disabled={tutorialStep === level.tutorial.length - 1}
                  className="rounded bg-blue-700 px-2.5 py-1 text-xs transition-colors hover:bg-blue-600 disabled:opacity-40"
                >Next tip</button>
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER: CATALOG */}
        <section className="flex min-w-0 flex-1 flex-col bg-gray-950">
          <div className="flex items-center gap-2 border-b border-gray-800 bg-gray-900 p-2">
            <div className="flex flex-1 gap-2 overflow-x-auto custom-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveTab(cat.key)}
                  className={`flex items-center whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors ${
                    activeTab === cat.key ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  <cat.icon size={16} className="mr-2" /> {cat.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setConceptId(conceptForCategory(activeTab))}
              className="flex flex-shrink-0 items-center gap-1.5 rounded-md border border-blue-700/60 bg-blue-900/20 px-3 py-2 text-xs font-semibold text-blue-300 transition-colors hover:bg-blue-900/40"
            >
              <Info size={14} /> Learn
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {CATALOG[activeTab].map((item) => {
                const qty = bom[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col rounded-lg border bg-gray-900 p-4 transition-colors ${
                      qty > 0 ? 'border-blue-500/60 ring-1 ring-blue-500/20' : 'border-gray-800 hover:border-blue-500/40'
                    }`}
                  >
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <h3 className="font-semibold leading-tight text-gray-100">{item.name}</h3>
                      <span className="flex-shrink-0 font-mono text-green-400">${item.price.toLocaleString()}</span>
                    </div>
                    <p className="mb-3 min-h-[2rem] text-xs text-gray-500">{item.desc}</p>

                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {itemSpecs(item).map((s, i) => <Chip key={i} tone="gray">{s}</Chip>)}
                    </div>

                    <div className="mt-auto flex items-center gap-2">
                      <button
                        onClick={() => setConceptId(conceptForCategory(item.category || activeTab))}
                        className="rounded-md border border-gray-700 p-2 text-gray-400 transition-colors hover:border-blue-500 hover:text-blue-300"
                        title="Learn about this component"
                      >
                        <Info size={16} />
                      </button>
                      <div className="flex flex-1 items-center justify-between rounded-md border border-gray-800 bg-gray-950 p-1">
                        <button onClick={() => updateBom(item, -1)} className="rounded px-3 py-1 text-gray-300 transition-colors hover:bg-red-900/50">-</button>
                        <span className="w-8 text-center font-mono">{qty}</span>
                        <button onClick={() => updateBom(item, 1)} className="rounded px-3 py-1 text-gray-300 transition-colors hover:bg-green-900/50">+</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT: BILL OF MATERIALS + LIVE METRICS */}
        <aside className="flex w-72 flex-shrink-0 flex-col border-l border-gray-800 bg-gray-900 xl:w-80">
          <div className="border-b border-gray-800 p-4">
            <h2 className="flex items-center font-bold">
              <DollarSign size={18} className="mr-1 text-green-400" /> Bill of Materials
            </h2>
            {req.nodes > 1 && (
              <div className="mt-2 rounded border border-yellow-700/50 bg-yellow-900/20 p-2 text-xs text-yellow-400">
                Building a template node — costs below are multiplied by {req.nodes} nodes.
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {Object.keys(bom).length === 0 ? (
              <div className="mt-10 text-center text-sm text-gray-600">Empty. Pick components to begin.</div>
            ) : (
              <ul className="space-y-2.5">
                {Object.entries(bom).map(([id, qty]) => {
                  let name = '', price = 0;
                  for (const cat in CATALOG) {
                    const it = CATALOG[cat].find((x) => x.id === id);
                    if (it) { name = it.name; price = it.price; }
                  }
                  return (
                    <li key={id} className="flex items-start justify-between border-b border-gray-800 pb-2 text-sm">
                      <div className="flex-1 pr-2">
                        <span className="text-gray-300">{name}</span>
                        <span className="block text-xs text-gray-500">x{qty} @ ${price.toLocaleString()}</span>
                      </div>
                      <span className="font-mono text-green-400/80">${(price * qty * req.nodes).toLocaleString()}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="border-t border-gray-800 bg-gray-950 p-4 text-sm">
            <div className="mb-3 space-y-1.5">
              <MetricRow label="Power draw" ok={metrics.psuCount > 0 ? metrics.power <= metrics.powerProvided : undefined}>
                {metrics.power}W / {metrics.powerProvided}W
              </MetricRow>
              {req.tflops > 0 && (
                <MetricRow label="TFLOPS" ok={metrics.tflops >= req.tflops}>{metrics.tflops} / {req.tflops}</MetricRow>
              )}
              {req.storage > 0 && (
                <MetricRow label="Storage" ok={metrics.storage >= req.storage}>{metrics.storage.toFixed(1)} / {req.storage}TB</MetricRow>
              )}
              {req.ram > 0 && (
                <MetricRow label="Memory" ok={metrics.ram >= req.ram}>{metrics.ram} / {req.ram}GB</MetricRow>
              )}
              {req.minCores > 0 && (
                <MetricRow label="Cores" ok={metrics.cores >= req.minCores}>{metrics.cores} / {req.minCores}</MetricRow>
              )}
              {metrics.chassis && (
                <MetricRow label="PCIe slots" ok={metrics.pcieUsed <= metrics.maxPcie}>{metrics.pcieUsed} / {metrics.maxPcie}</MetricRow>
              )}
            </div>
            <div className="mb-3 flex items-center justify-between border-t border-gray-800 pt-3">
              <span className="text-gray-400">{req.nodes > 1 ? 'Total cluster cost' : 'Total cost'}</span>
              <span className={`font-mono text-lg font-bold ${metrics.cost > level.budget ? 'text-red-400' : 'text-green-400'}`}>
                ${metrics.cost.toLocaleString()}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setBom({})}
                  className="flex items-center justify-center rounded-lg border border-gray-700 px-3 py-3 text-gray-400 transition-colors hover:bg-gray-800"
                  title="Clear the build"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  onClick={doValidate}
                  className="flex flex-1 items-center justify-center rounded-lg bg-blue-600 py-3 font-bold text-white shadow-lg transition-colors hover:bg-blue-500"
                >
                  <Activity size={18} className="mr-2" /> Validate Architecture
                </button>
              </div>
              <button
                onClick={() => setShowSolution(true)}
                className="rounded-lg border border-gray-700 bg-gray-900 py-3 text-sm font-semibold text-gray-200 transition-colors hover:bg-gray-800"
              >
                Reveal exact configuration
              </button>
            </div>
          </div>
        </aside>
      </main>

      {/* ---------------------------- MODALS ---------------------------- */}

      {/* New concept unlocked */}
      {newConceptId && (
        <Modal onClose={dismissNewConcept} maxWidth="max-w-xl">
          <div className="border-b border-blue-800/50 bg-blue-900/20 px-6 py-3 text-center text-xs font-bold uppercase tracking-widest text-blue-300">
            <GraduationCap size={16} className="mr-1 inline" /> New Concept Unlocked
          </div>
          <ConceptView id={newConceptId} compact />
          <div className="border-t border-gray-800 p-4">
            <button onClick={dismissNewConcept} className="w-full rounded-lg bg-blue-600 py-2.5 font-bold text-white transition-colors hover:bg-blue-500">
              Got it — start building
            </button>
          </div>
        </Modal>
      )}

      {/* Single concept lesson */}
      {conceptId && !newConceptId && (
        <Modal onClose={() => setConceptId(null)} maxWidth="max-w-xl">
          <ConceptView id={conceptId} />
          <div className="border-t border-gray-800 p-4">
            <button onClick={() => { setConceptId(null); setShowKnowledge(true); }} className="w-full rounded-lg border border-gray-700 py-2.5 text-sm font-semibold text-gray-300 transition-colors hover:bg-gray-800">
              Browse all topics in the Knowledge Base
            </button>
          </div>
        </Modal>
      )}

      {/* Knowledge base */}
      {showKnowledge && (
        <Modal onClose={() => setShowKnowledge(false)} maxWidth="max-w-5xl">
          <KnowledgeBase initialId={level?.focus} />
        </Modal>
      )}

      {/* Level select */}
      {showLevels && (
        <Modal onClose={() => setShowLevels(false)} maxWidth="max-w-3xl">
          <LevelSelect
            levels={LEVELS}
            maxUnlocked={progress.maxUnlocked}
            completed={progress.completed}
            currentLevelIdx={currentLevelIdx}
            onPick={(idx) => { loadLevel(idx); setShowLevels(false); }}
          />
        </Modal>
      )}

      {/* Validation result */}
      {validationResult && (
        <Modal onClose={() => setValidationResult(null)} maxWidth="max-w-lg">
          <div className="p-6">
            <div className="mb-5 flex items-center gap-3">
              {validationResult.success
                ? <CheckCircle className="text-green-500" size={32} />
                : <AlertTriangle className="text-red-500" size={32} />}
              <h2 className="text-2xl font-bold text-white">
                {validationResult.success ? 'Architecture Approved' : 'Skeptic Review: Issues Found'}
              </h2>
            </div>

            {validationResult.success ? (
              <div className="mb-6 rounded-lg border border-green-800 bg-green-900/20 p-4 text-sm text-green-200">
                Flawless bill of materials. The {level.title} build for {level.client} is signed off.
                {currentLevelIdx < LEVELS.length - 1 ? ' The next client is waiting.' : ' You\'ve reached the final build!'}
              </div>
            ) : (
              <div className="mb-6 max-h-64 space-y-2 overflow-y-auto custom-scrollbar">
                {validationResult.issues.map((issue, i) => (
                  <div key={i} className="flex items-start justify-between gap-2 rounded-lg border border-red-800 bg-red-900/20 p-3 text-sm text-red-200">
                    <span>{issue.text}</span>
                    {issue.concept && CONCEPTS[issue.concept] && (
                      <button
                        onClick={() => { setValidationResult(null); setConceptId(issue.concept); }}
                        className="flex-shrink-0 rounded border border-red-700/60 px-2 py-0.5 text-[11px] font-semibold text-red-100 transition-colors hover:bg-red-800/40"
                      >
                        Learn why
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-blue-800 bg-blue-900/20 p-3 text-sm text-blue-200">
                <div className="text-xs uppercase tracking-wide text-blue-400">Component fit</div>
                <div className="mt-3 text-2xl font-bold text-white">{validationResult.score?.perfect ?? '--'}</div>
                <div className="mt-1 text-xs text-gray-400">Perfect components</div>
              </div>
              <div className="rounded-lg border border-yellow-800 bg-yellow-900/20 p-3 text-sm text-yellow-200">
                <div className="text-xs uppercase tracking-wide text-yellow-400">Efficiency</div>
                <div className="mt-3 text-2xl font-bold text-white">{validationResult.score?.unnecessary ?? '--'}</div>
                <div className="mt-1 text-xs text-gray-400">No extra components</div>
              </div>
              <div className="rounded-lg border border-green-800 bg-green-900/20 p-3 text-sm text-green-200">
                <div className="text-xs uppercase tracking-wide text-green-400">Cost score</div>
                <div className="mt-3 text-2xl font-bold text-white">{validationResult.score?.cost ?? '--'}</div>
                <div className="mt-1 text-xs text-gray-400">Budget alignment</div>
              </div>
            </div>
            <div className="mb-5 rounded-lg border border-slate-800 bg-slate-900/90 p-3 text-sm text-gray-300">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Total score</span>
                <span className="font-mono text-lg text-white">{validationResult.score?.total ?? '--'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex justify-end gap-3">
                {validationResult.success ? (
                  <button onClick={advanceLevel} className="flex items-center rounded-lg bg-green-600 px-6 py-2 font-bold text-white transition-colors hover:bg-green-500">
                    {currentLevelIdx < LEVELS.length - 1 ? 'Proceed to Next Client' : 'Finish Campaign'} <ChevronRight size={18} className="ml-1" />
                  </button>
                ) : (
                  <button onClick={() => setValidationResult(null)} className="rounded-lg bg-gray-800 px-6 py-2 text-white transition-colors hover:bg-gray-700">
                    Return to Builder
                  </button>
                )}
              </div>
              <button onClick={() => setShowSolution(true)} className="rounded-lg border border-gray-700 bg-gray-900 px-6 py-2 text-sm font-semibold text-gray-200 transition-colors hover:bg-gray-800">
                Show exact configuration
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Finale */}
      {showSolution && (
        <Modal onClose={() => setShowSolution(false)} maxWidth="max-w-3xl">
          <div className="p-6">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-white">Exact configuration for this level</h2>
              <p className="mt-2 text-sm text-gray-400">This is a minimal valid build that satisfies the client requirements and shows the best recommended components.</p>
            </div>
            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-blue-700/30 bg-blue-900/20 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-blue-300">Estimated cost</div>
                <div className="mt-2 text-2xl font-bold text-white">${suggestedBuild.cost?.toLocaleString() || 0}</div>
                <div className="mt-1 text-xs text-gray-400">Budget: ${level.budget.toLocaleString()}</div>
              </div>
              <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-sm text-gray-300">
                <div className="font-semibold text-white">Why this build?</div>
                <ul className="mt-3 space-y-2">
                  {suggestedBuild.reasons.map((reason, idx) => (
                    <li key={idx} className="rounded-lg bg-gray-950/80 p-3">{reason}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="rounded-lg border border-gray-800 bg-gray-950 p-4 text-sm text-gray-200">
              <h3 className="mb-3 text-lg font-semibold text-white">Bill of Materials</h3>
              <ul className="space-y-3">
                {Object.entries(suggestedBuild.bom).map(([id, qty]) => {
                  const item = findItem(id);
                  return (
                    <li key={id} className="flex items-start justify-between gap-3 rounded-lg border border-gray-800 bg-gray-900 p-3">
                      <div>
                        <div className="font-semibold text-white">{item?.name || id}</div>
                        <div className="mt-1 text-xs text-gray-400">{item?.desc || ''}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-green-400">x{qty}</div>
                        <div className="text-xs text-gray-500">${(item?.price || 0).toLocaleString()}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Modal>
      )}

      {showFinale && (
        <Modal onClose={() => setShowFinale(false)} maxWidth="max-w-lg">
          <div className="p-8 text-center">
            <Trophy className="mx-auto mb-4 text-yellow-400" size={56} />
            <h2 className="mb-2 text-3xl font-extrabold text-white">Master Architect</h2>
            <p className="mb-6 text-gray-300">
              You delivered all 50 clients — from a single hospital edge box to a 16-node, liquid-cooled
              frontier supercluster. You now understand every component and process that builds a server.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => { setShowFinale(false); setShowKnowledge(true); }} className="rounded-lg border border-gray-700 px-5 py-2.5 font-semibold text-gray-200 transition-colors hover:bg-gray-800">
                Review Knowledge Base
              </button>
              <button onClick={() => { setShowFinale(false); setScreen('welcome'); }} className="rounded-lg bg-blue-600 px-5 py-2.5 font-bold text-white transition-colors hover:bg-blue-500">
                Back to Start
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
