import { CATALOG, findItem } from '../data/catalog.js';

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

// ---------------------------------------------------------------------------
// validate — runs the architecture through the "skeptic" checklist.
// Each issue carries a `concept` id so the UI can offer a "Learn why" link.
// Returns { success, issues:[{text, concept}] }.
// ---------------------------------------------------------------------------
export function validate(bom, level) {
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

  return { success: issues.length === 0, issues, metrics: m };
}
