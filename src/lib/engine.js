import { CATALOG, ITEM_INDEX, findItem } from '../data/catalog.js';

// Defaults merged under every level's `req` so level data stays terse.
export const REQ_DEFAULTS = {
  nodes: 1, tflops: 0, storage: 0, ram: 0, minCores: 0,
  isCluster: false, needsNic: false, needsTransceiver: false,
  needsRaid: false, needsLiquidCooling: false, redundantPower: false,
  dualCpu: false
};

export const getReq = (level) => ({ ...REQ_DEFAULTS, ...level.req });

// ---------------------------------------------------------------------------
// computeMetrics — everything the UI and validator need, derived from the BoM.
// All performance/capacity numbers are PER NODE; `cost` is the whole cluster.
// ---------------------------------------------------------------------------
export function computeMetrics(bom, level) {
  const req = getReq(level);
  const m = {
    costPerNode: 0, cost: 0,
    power: 0, powerProvided: 0,
    tflops: 0, storage: 0, ram: 0, cores: 0,
    pcieUsed: 0, psuCount: 0,
    cpuCount: 0, heatsinkCount: 0, gpuCount: 0, nicCount: 0,
    storageCount: 0, raidCount: 0,
    hasCab1: false, hasCab2: false, hasLiquidCooler: false,
    chassis: null, motherboard: null,
    maxPcie: 0, maxPsu: 0,
    maxCpuTdp: 0, minHeatsinkRating: Infinity
  };

  for (const [id, qty] of Object.entries(bom)) {
    const item = findItem(id);
    if (!item || qty <= 0) continue;

    m.costPerNode += item.price * qty;
    if (item.tdp) m.power += item.tdp * qty;
    if (item.power) m.power += item.power * qty;
    if (item.tflops) m.tflops += item.tflops * qty;
    if (item.capacity) m.storage += item.capacity * qty;
    if (item.cap) m.ram += item.cap * qty;
    if (item.cores) m.cores += item.cores * qty;
    if (item.wattage) m.powerProvided += item.wattage * qty;

    switch (item.category) {
      case 'chassis':
        if (!m.chassis) { m.chassis = item; m.maxPcie = item.maxPcie; m.maxPsu = item.maxPsu; }
        break;
      case 'motherboard':
        if (!m.motherboard) m.motherboard = item;
        break;
      case 'cpu':
        m.cpuCount += qty;
        m.maxCpuTdp = Math.max(m.maxCpuTdp, item.tdp || 0);
        break;
      case 'heatsink':
        m.heatsinkCount += qty;
        m.minHeatsinkRating = Math.min(m.minHeatsinkRating, item.maxTdp || 0);
        if (item.liquid) m.hasLiquidCooler = true;
        break;
      case 'memory': break;
      case 'storage': m.storageCount += qty; break;
      case 'raid': m.raidCount += qty; m.pcieUsed += qty; break;
      case 'aoc':
        m.pcieUsed += qty;
        if (item.type_aoc === 'GPU') m.gpuCount += qty;
        if (item.type_aoc === 'NIC') m.nicCount += qty;
        break;
      case 'cable':
        if (id === 'cab1') m.hasCab1 = true;
        if (id === 'cab2') m.hasCab2 = true;
        break;
      case 'pws': m.psuCount += qty; break;
      default: break;
    }
  }

  m.cost = m.costPerNode * req.nodes;
  return m;
}

const buildCost = (bom) => {
  let cost = 0;
  for (const [id, qty] of Object.entries(bom)) {
    if (qty <= 0) continue;
    const item = findItem(id);
    if (!item) continue;
    cost += item.price * qty;
  }
  return cost;
};

const countCategory = (bom, category) => {
  return Object.entries(bom).reduce((sum, [id, qty]) => {
    const item = findItem(id);
    return sum + ((item?.category === category) ? qty : 0);
  }, 0);
};

const countAocType = (bom, type) => {
  return Object.entries(bom).reduce((sum, [id, qty]) => {
    const item = findItem(id);
    return sum + ((item?.category === 'aoc' && item.type_aoc === type) ? qty : 0);
  }, 0);
};

const scorePerfectComponents = (result) => {
  if (result.success) return 100;
  const penalty = Math.min(result.issues.length * 18, 100);
  return Math.max(20, 100 - penalty);
};

const scoreUnnecessaryComponents = (bom, level) => {
  const req = getReq(level);
  const categories = new Set(Object.entries(bom)
    .filter(([id, qty]) => qty > 0)
    .map(([id]) => findItem(id)?.category)
    .filter(Boolean));

  const needed = new Set(['chassis', 'railKit', 'motherboard', 'cpu', 'heatsink', 'memory', 'storage', 'pws']);
  if (req.tflops > 0 || req.needsNic) needed.add('aoc');
  if (req.needsRaid) needed.add('raid');
  if (req.needsTransceiver) needed.add('transceivers');
  if (countAocType(bom, 'GPU') > 0 || countCategory(bom, 'storage') > 0 || req.needsRaid) needed.add('cable');

  let extra = 0;
  categories.forEach((cat) => {
    if (!needed.has(cat)) extra += 1;
  });
  const score = Math.max(0, 100 - extra * 25);
  return score;
};

const scoreCostEffectiveness = (bom, level, suggested) => {
  const cost = buildCost(bom);
  if (cost > level.budget) return 0;
  const base = Math.max(suggested.cost, 1);
  const ratio = cost / base;
  if (ratio <= 1) return 100;
  const penalty = Math.min((ratio - 1) * 100, 100);
  return Math.max(0, 100 - penalty);
};

const scoreResult = (bom, level, result, suggested) => {
  const perfect = scorePerfectComponents(result);
  const unnecessary = scoreUnnecessaryComponents(bom, level);
  const cost = scoreCostEffectiveness(bom, level, suggested);
  return {
    perfect,
    unnecessary,
    cost,
    total: Math.round((perfect + unnecessary + cost) / 3)
  };
};

const chooseBestItem = (items, filter, rank) => {
  const candidates = items.filter(filter).sort(rank);
  return candidates[0] || null;
};

export function computeSuggestedBuild(level) {
  const req = getReq(level);
  const solution = { bom: {}, reasons: [] };
  const add = (id, qty = 1) => {
    if (qty <= 0) return;
    solution.bom[id] = (solution.bom[id] || 0) + qty;
  };
  const explain = (text) => solution.reasons.push(text);

  const cpus = Object.values(ITEM_INDEX).filter((item) => item.category === 'cpu');
  const gpus = Object.values(ITEM_INDEX).filter((item) => item.category === 'aoc' && item.type_aoc === 'GPU');
  const nics = Object.values(ITEM_INDEX).filter((item) => item.category === 'aoc' && item.type_aoc === 'NIC');
  const boards = Object.values(ITEM_INDEX).filter((item) => item.category === 'motherboard');
  const chassisList = Object.values(ITEM_INDEX).filter((item) => item.category === 'chassis');
  const heatsinks = Object.values(ITEM_INDEX).filter((item) => item.category === 'heatsink');
  const memories = Object.values(ITEM_INDEX).filter((item) => item.category === 'memory');
  const storages = Object.values(ITEM_INDEX).filter((item) => item.category === 'storage');
  const rails = Object.values(ITEM_INDEX).filter((item) => item.category === 'railKit');
  const raids = Object.values(ITEM_INDEX).filter((item) => item.category === 'raid');
  const cables = Object.values(ITEM_INDEX).filter((item) => item.category === 'cable');
  const pwss = Object.values(ITEM_INDEX).filter((item) => item.category === 'pws');
  const transceivers = Object.values(ITEM_INDEX).filter((item) => item.category === 'transceivers');

  const needGpus = req.tflops > 0;
  const gpuCount = req.tflops <= 30 ? 1
    : req.tflops <= 90 ? 1
    : req.tflops <= 180 ? 2
    : req.tflops <= 270 ? 3
    : req.tflops <= 600 ? 4
    : Math.ceil(req.tflops / 600);

  let chosenGpu = gpus[0];
  if (req.tflops <= 30) chosenGpu = gpus.find((i) => i.id === 'gpu4') || gpus[0];
  else if (req.tflops <= 90) chosenGpu = gpus.find((i) => i.id === 'gpu1') || gpus[0];
  else if (req.tflops <= 180) chosenGpu = gpus.find((i) => i.id === 'gpu3') || gpus[0];
  else if (req.tflops <= 1500) chosenGpu = gpus.find((i) => i.id === 'gpu2') || gpus[0];
  else chosenGpu = gpus.find((i) => i.id === 'gpu5') || gpus[0];

  const cpuNeedCores = Math.max(req.minCores, needGpus ? 16 : 16);
  let chosenCpu = null;
  let chosenBoard = null;
  if (req.dualCpu) {
    chosenBoard = chooseBestItem(boards.filter((board) => board.cpuSlots >= 2), () => true, (a, b) => a.price - b.price);
    if (chosenBoard) {
      const matchingCpus = cpus.filter((cpu) => cpu.socket === chosenBoard.socket).sort((a, b) => (a.price / a.cores) - (b.price / b.cores));
      chosenCpu = matchingCpus.find((cpu) => cpu.cores * 2 >= cpuNeedCores) || matchingCpus[0];
      if (chosenCpu) {
        explain(`Chose dual-socket board ${chosenBoard.name} for ${chosenBoard.socket} CPUs.`);
      }
    }
  }
  if (!chosenCpu) {
    chosenBoard = chooseBestItem(boards.filter((board) => board.cpuSlots === 1), () => true, (a, b) => a.price - b.price);
    if (chosenBoard) {
      const matchingCpus = cpus.filter((cpu) => cpu.socket === chosenBoard.socket).sort((a, b) => (a.price / a.cores) - (b.price / b.cores));
      chosenCpu = matchingCpus.find((cpu) => cpu.cores >= cpuNeedCores) || matchingCpus[0];
      if (chosenCpu) {
        explain(`Chose motherboard ${chosenBoard.name} for socket ${chosenBoard.socket}.`);
      }
    }
  }
  if (!chosenCpu) {
    chosenCpu = cpus[0];
    chosenBoard = boards[0] || null;
    explain(`Fallback CPU ${chosenCpu.name} selected due to available platform constraints.`);
  }

  if (chosenBoard) add(chosenBoard.id);
  const cpuCount = req.dualCpu ? 2 : 1;
  add(chosenCpu.id, cpuCount);
  explain(`Selected ${cpuCount}x ${chosenCpu.name} to satisfy core requirements.`);

  const chosenHeatsink = req.needsLiquidCooling
    ? chooseBestItem(heatsinks, (h) => h.liquid, (a, b) => a.price - b.price)
    : chooseBestItem(heatsinks, (h) => h.maxTdp >= chosenCpu.tdp, (a, b) => a.price - b.price);
  if (chosenHeatsink) {
    add(chosenHeatsink.id, cpuCount);
    explain(`Picked ${chosenHeatsink.name} to keep the CPU(s) cool.`);
  }

  const chosenMemory = req.ram <= 64
    ? memories.find((m) => m.cap === 64)
    : req.ram <= 128
      ? memories.find((m) => m.cap === 128)
      : req.ram <= 256
        ? memories.find((m) => m.cap === 256)
        : memories.find((m) => m.cap === 256) || memories[0];
  if (chosenMemory) {
    const modules = Math.max(1, Math.ceil(req.ram / chosenMemory.cap));
    add(chosenMemory.id, modules);
    explain(`Used ${modules}x ${chosenMemory.cap}GB RAM sticks to reach ${req.ram}GB.`);
  }

  let chosenStorage = storages.find((d) => d.capacity >= req.storage) || storages[storages.length - 1];
  if (req.storage > 30.7) chosenStorage = storages[storages.length - 1];
  if (req.storage > 15.3 && req.storage <= 30.7) chosenStorage = storages.find((d) => d.id === 'ssd5') || storages[storages.length - 1];
  if (!chosenStorage) chosenStorage = storages[0];
  const storageQty = Math.max(1, Math.ceil(req.storage / chosenStorage.capacity));
  add(chosenStorage.id, storageQty);
  explain(`Selected ${storageQty}x ${chosenStorage.name} to satisfy ${req.storage}TB storage.`);

  if (req.needsRaid) {
    const raid = chooseBestItem(raids, () => true, (a, b) => a.price - b.price);
    if (raid) { add(raid.id); explain(`Added RAID controller ${raid.name} for storage redundancy.`); }
  }

  if (needGpus) {
    add(chosenGpu.id, gpuCount);
    explain(`Added ${gpuCount}x ${chosenGpu.name} to meet TFLOPS requirements.`);
  }

  if (req.needsNic) {
    const nic = chooseBestItem(nics, () => true, (a, b) => a.price - b.price);
    if (nic) { add(nic.id); explain(`Added ${nic.name} for high-speed networking.`); }
  }

  if (req.needsTransceiver) {
    const transceiver = chooseBestItem(transceivers, () => true, (a, b) => a.price - b.price);
    if (transceiver) { add(transceiver.id); explain(`Added ${transceiver.name} for optical connectivity.`); }
  }

  if (countCategory(solution.bom, 'storage') > 0) {
    const storageCable = chooseBestItem(cables, (c) => c.id === 'cab1', (a, b) => a.price - b.price);
    if (storageCable) { add(storageCable.id); explain('Included SlimSAS cable to connect storage.'); }
  }
  if (countAocType(solution.bom, 'GPU') > 0) {
    const gpuCable = chooseBestItem(cables, (c) => c.id === 'cab2', (a, b) => a.price - b.price);
    if (gpuCable) { add(gpuCable.id, countAocType(solution.bom, 'GPU')); explain('Added PCIe power cables for GPUs.'); }
  }

  const loadPower = computeMetrics(solution.bom, level).power;
  const requiredPower = Math.ceil(loadPower * 1.2);
  const psu = chooseBestItem(pwss, (p) => p.wattage >= requiredPower, (a, b) => a.price - b.price) || pwss[pwss.length - 1];
  if (psu) {
    const count = req.redundantPower ? 2 : 1;
    add(psu.id, count);
    explain(`Added ${count}x ${psu.name} to meet ${requiredPower}W of power demand.`);
  }

  const chassisItem = chooseBestItem(chassisList, (c) => c.maxPcie >= (countAocType(solution.bom, 'GPU') + countAocType(solution.bom, 'NIC') + (req.needsRaid ? 1 : 0)), (a, b) => a.price - b.price) || chassisList[0];
  if (chassisItem) { add(chassisItem.id); explain(`Picked chassis ${chassisItem.name} for enough PCIe slots and PSU bays.`); }

  const rail = chooseBestItem(rails, (r) => (chassisItem?.maxPsu || 2) >= 4 ? r.id === 'rk2' : r.id === 'rk1', (a, b) => a.price - b.price);
  if (rail) { add(rail.id); explain(`Added ${rail.name} for the selected chassis.`); }

  const finalMetrics = computeMetrics(solution.bom, level);
  solution.metrics = finalMetrics;
  solution.cost = finalMetrics.cost;
  return solution;
}

// ---------------------------------------------------------------------------
// validate — runs the architecture through the "skeptic" checklist.
// Each issue carries a `concept` id so the UI can offer a "Learn why" link.
// Returns { success, issues:[{text, concept}], metrics, score, suggested }.
// ---------------------------------------------------------------------------
// Each issue carries a `concept` id so the UI can offer a "Learn why" link.
// Returns { success, issues:[{text, concept}], metrics, score }.
// ---------------------------------------------------------------------------
export function validate(bom, level, suggested) {
  const req = getReq(level);
  const m = computeMetrics(bom, level);
  const issues = [];
  const fail = (text, concept) => issues.push({ text, concept });

  // helper: any selected item from a category?
  const has = (cat) => Object.keys(bom).some(
    (id) => CATALOG[cat].some((i) => i.id === id) && bom[id] > 0
  );

  // 1) Core hardware must be present.
  if (!has('chassis')) fail('Missing Chassis — there is nothing to mount the parts in.', 'chassis');
  if (!has('railKit')) fail('Missing Rail Kit. How will this mount in the rack?', 'railKit');
  if (!has('motherboard')) fail('Missing Motherboard — nothing connects without it.', 'motherboard');
  if (!has('cpu')) fail('Missing CPU. The server has no brain.', 'cpu');
  if (!has('heatsink')) fail('Missing Heatsink! The CPU would cook itself on boot.', 'heatsink');
  if (!has('memory')) fail('Missing Memory (RAM). The OS has nowhere to run.', 'memory');
  if (!has('pws')) fail('Missing Power Supply. Nothing turns on.', 'pws');

  // 2) Cabling — present-but-unconnected is the skeptic's favourite trap.
  if (m.storageCount > 0 && !m.hasCab1)
    fail('Drives are installed but there is no SlimSAS data cable to the backplane.', 'cable');
  if (m.gpuCount > 0 && !m.hasCab2)
    fail('A GPU is installed but has no PCIe power cable — it will not power on.', 'cable');

  // 3) Compatibility.
  if (m.cpuCount > 0 && m.motherboard) {
    const cpu = findItem(Object.keys(bom).find((id) => findItem(id)?.category === 'cpu'));
    if (cpu && cpu.socket !== m.motherboard.socket)
      fail(`CPU socket (${cpu.socket}) does not match the motherboard (${m.motherboard.socket}).`, 'motherboard');
    if (m.cpuCount > m.motherboard.cpuSlots)
      fail(`Board has ${m.motherboard.cpuSlots} CPU socket(s) but ${m.cpuCount} CPUs were added.`, 'motherboard');
  }
  if (m.cpuCount > 0 && m.heatsinkCount < m.cpuCount)
    fail(`Each CPU needs its own cooler: ${m.cpuCount} CPUs but only ${m.heatsinkCount} heatsink(s).`, 'heatsink');
  if (m.cpuCount > 0 && m.heatsinkCount > 0 && m.minHeatsinkRating < m.maxCpuTdp)
    fail(`Heatsink rated for ${m.minHeatsinkRating}W can't cool a ${m.maxCpuTdp}W CPU — it will thermal-throttle.`, 'heatsink');

  // 4) Physical chassis limits.
  if (m.chassis && m.pcieUsed > m.maxPcie)
    fail(`Not enough PCIe slots: ${m.pcieUsed} cards (GPU/NIC/RAID) but the chassis has only ${m.maxPcie}.`, 'pcie-lanes');
  if (m.chassis && m.psuCount > m.maxPsu)
    fail(`Too many power supplies: ${m.psuCount} PSUs but the chassis has ${m.maxPsu} bays.`, 'chassis');

  // 5) Power budget.
  if (m.psuCount > 0 && m.powerProvided < m.power)
    fail(`Insufficient power: components draw ${m.power}W but the PSUs provide only ${m.powerProvided}W.`, 'pws');

  // 6) Client requirements.
  if (req.dualCpu && m.cpuCount < 2)
    fail('Client requires a dual-CPU node — add a second matching CPU (and its heatsink).', 'motherboard');
  if (req.needsRaid && m.raidCount === 0)
    fail('Client requires data redundancy — add a RAID / HBA controller.', 'raid');
  if (req.needsLiquidCooling && !m.hasLiquidCooler)
    fail('This node runs too hot for air — it requires D2C liquid cooling.', 'cooling-liquid');
  if (req.redundantPower && m.psuCount < 2)
    fail('Mission-critical: requires redundant (N+1) power — fit at least two PSUs.', 'redundancy');
  if (req.needsNic && m.nicCount === 0)
    fail('Cluster nodes need a high-speed NIC to talk to each other.', 'nic');
  if (req.needsTransceiver && !has('transceivers'))
    fail('Missing optical transceivers — the fiber link will never come up.', 'transceivers');

  // 7) Performance & capacity targets.
  if (m.tflops < req.tflops)
    fail(`Compute too low: need ${req.tflops} TFLOPS, you have ${m.tflops}.`, 'gpu');
  if (m.storage < req.storage)
    fail(`Storage too low: need ${req.storage}TB, you have ${m.storage.toFixed(1)}TB.`, 'storage');
  if (m.ram < req.ram)
    fail(`Memory too low: need ${req.ram}GB, you have ${m.ram}GB.`, 'memory');
  if (m.cores < req.minCores)
    fail(`Cores too low: need ${req.minCores}, you have ${m.cores}.`, 'cpu');

  // 8) Budget — last, like a real sign-off.
  if (m.cost > level.budget)
    fail(`Over budget by $${(m.cost - level.budget).toLocaleString()} (cap $${level.budget.toLocaleString()}).`, 'tco');

  const computedSuggested = suggested || computeSuggestedBuild(level);
  return {
    success: issues.length === 0,
    issues,
    metrics: m,
    score: scoreResult(bom, level, { success: issues.length === 0, issues }, computedSuggested),
    suggested: computedSuggested
  };
}
