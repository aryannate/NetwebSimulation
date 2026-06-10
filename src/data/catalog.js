import {
  Server, HardDrive, Cpu, MemoryStick, Zap,
  Network, Activity, Wrench, CircuitBoard, Cable
} from 'lucide-react';

// ---------------------------------------------------------------------------
// ENTERPRISE COMPONENT CATALOG
// Each item carries the physical/electrical attributes the validation engine
// needs to reason about compatibility, power, cooling, capacity and cost.
//   price     – USD, per unit
//   tdp       – heat/power the part *consumes* (W)
//   power     – idle/extra draw for non-CPU parts (W)
//   wattage   – power a PSU *provides* (W)
//   socket    – CPU/motherboard socket family (must match)
//   maxTdp    – the hottest CPU a heatsink can cool (W)
//   cores     – CPU core count (per chip)
//   cap       – RAM capacity (GB) / storage capacity uses `capacity` (TB)
//   maxPcie   – PCIe card slots a chassis exposes
//   maxPsu    – power-supply bays a chassis exposes
//   cpuSlots  – CPU sockets on a motherboard
//   liquid    – heatsink uses direct-to-chip liquid cooling
//   type_aoc  – 'GPU' or 'NIC' for add-on cards
// ---------------------------------------------------------------------------

export const CATALOG = {
  chassis: [
    { id: 'c1', name: 'Tyrone 1U Edge', type: 'chassis', price: 800, maxPcie: 2, maxPsu: 2, desc: 'Compact 1U for edge inference. Very limited expansion.' },
    { id: 'c2', name: 'Tyrone 2U 4-GPU', type: 'chassis', price: 1500, maxPcie: 6, maxPsu: 2, desc: 'Standard 2U for moderate GPU workloads.' },
    { id: 'c3', name: 'Tyrone 4U 8-GPU', type: 'chassis', price: 3000, maxPcie: 10, maxPsu: 4, desc: 'High-density 4U for LLM training (up to 8 GPUs).' },
    { id: 'c4', name: 'Tyrone 5U HGX Trainer', type: 'chassis', price: 5200, maxPcie: 12, maxPsu: 4, desc: 'Flagship 5U with massive airflow + liquid manifold support.' }
  ],
  railKit: [
    { id: 'rk1', name: '1U/2U Tool-less Sliding Rail', type: 'railKit', price: 150, desc: 'Standard rack mount kit for light chassis.' },
    { id: 'rk2', name: '4U/5U Heavy Duty Rail Kit', type: 'railKit', price: 250, desc: 'Supports 100kg+ loaded GPU servers.' }
  ],
  motherboard: [
    { id: 'mb1', name: 'Tyrone Dual SP5 (AMD)', type: 'motherboard', price: 1200, socket: 'SP5', cpuSlots: 2, desc: 'Dual-socket board for two EPYC 9004 CPUs.' },
    { id: 'mb2', name: 'Tyrone Dual LGA4677 (Intel)', type: 'motherboard', price: 1100, socket: 'LGA4677', cpuSlots: 2, desc: 'Dual-socket board for two Xeon Scalable CPUs.' },
    { id: 'mb3', name: 'Tyrone Single SP5 (AMD)', type: 'motherboard', price: 850, socket: 'SP5', cpuSlots: 1, desc: 'Budget single-socket EPYC board.' }
  ],
  cpu: [
    { id: 'cpu1', name: 'AMD EPYC 9354 (32C)', type: 'cpu', price: 3500, tdp: 280, socket: 'SP5', cores: 32, desc: 'Balanced 32-core compute.' },
    { id: 'cpu2', name: 'AMD EPYC 9754 (128C)', type: 'cpu', price: 9000, tdp: 360, socket: 'SP5', cores: 128, desc: 'Maximum multi-threading density.' },
    { id: 'cpu3', name: 'Intel Xeon Platinum 8480+ (56C)', type: 'cpu', price: 8500, tdp: 350, socket: 'LGA4677', cores: 56, desc: 'Enterprise standard, strong per-core.' },
    { id: 'cpu4', name: 'AMD EPYC 9124 (16C)', type: 'cpu', price: 1200, tdp: 200, socket: 'SP5', cores: 16, desc: 'Entry 16-core, low cost & power.' },
    { id: 'cpu5', name: 'Intel Xeon Silver 4410Y (12C)', type: 'cpu', price: 700, tdp: 150, socket: 'LGA4677', cores: 12, desc: 'Budget Intel for light workloads.' },
    { id: 'cpu6', name: 'AMD EPYC 9654 (96C)', type: 'cpu', price: 11500, tdp: 360, socket: 'SP5', cores: 96, desc: 'High-core HPC flagship.' }
  ],
  heatsink: [
    { id: 'hs1', name: 'Passive Air Heatsink (≤300W)', type: 'heatsink', price: 100, maxTdp: 300, desc: 'Standard datacenter air cooling.' },
    { id: 'hs2', name: 'High-Performance EVAC Heatsink (≤400W)', type: 'heatsink', price: 250, maxTdp: 400, desc: 'Vapor-chamber for hot CPUs.' },
    { id: 'hs3', name: 'D2C Liquid Cold Plate (≤1000W)', type: 'heatsink', price: 800, maxTdp: 1000, liquid: true, desc: 'Direct-to-chip liquid cooling.' }
  ],
  memory: [
    { id: 'ram3', name: '32GB DDR5-4800 ECC RDIMM', type: 'memory', price: 160, power: 8, cap: 32, desc: 'Budget capacity.' },
    { id: 'ram1', name: '64GB DDR5-4800 ECC RDIMM', type: 'memory', price: 300, power: 10, cap: 64, desc: 'Base enterprise RAM.' },
    { id: 'ram2', name: '128GB DDR5-4800 ECC RDIMM', type: 'memory', price: 650, power: 12, cap: 128, desc: 'High density.' },
    { id: 'ram4', name: '256GB DDR5-5600 ECC RDIMM', type: 'memory', price: 1400, power: 16, cap: 256, desc: 'Max density, fastest speed.' }
  ],
  storage: [
    { id: 'ssd1', name: '1.92TB SATA Enterprise SSD', type: 'storage', price: 250, capacity: 1.9, power: 5, desc: 'Boot/OS drive, low IOPS.' },
    { id: 'ssd2', name: '3.84TB NVMe U.3 Gen4', type: 'storage', price: 600, capacity: 3.8, power: 15, desc: 'High IOPS tier.' },
    { id: 'ssd4', name: '7.68TB NVMe U.3 Gen4', type: 'storage', price: 1100, capacity: 7.6, power: 18, desc: 'Balanced performance/capacity.' },
    { id: 'ssd3', name: '15.36TB NVMe U.3 Gen4', type: 'storage', price: 2200, capacity: 15.3, power: 20, desc: 'Dense warm storage.' },
    { id: 'ssd5', name: '30.72TB NVMe U.3 Gen4', type: 'storage', price: 4200, capacity: 30.7, power: 25, desc: 'Maximum density per bay.' }
  ],
  raid: [
    { id: 'raid1', name: 'Broadcom 9560-16i Tri-Mode RAID', type: 'raid', price: 900, power: 15, desc: 'Hardware RAID for SATA/SAS/NVMe.' },
    { id: 'raid2', name: 'Tyrone PCIe Gen4 HBA (IT Mode)', type: 'raid', price: 400, power: 12, desc: 'Pass-through for software RAID / ZFS.' }
  ],
  cable: [
    { id: 'cab1', name: 'Internal SlimSAS → U.3 NVMe Cable', type: 'cable', price: 45, desc: 'Connects the drive backplane to the board/RAID.' },
    { id: 'cab2', name: 'Dual 8-pin → 16-pin PCIe GPU Cable', type: 'cable', price: 60, desc: 'High-wattage GPU power delivery.' }
  ],
  aoc: [
    { id: 'gpu4', name: 'NVIDIA L4 24GB', type: 'aoc', price: 2500, tdp: 72, tflops: 30, type_aoc: 'GPU', desc: 'Low-power inference & video.' },
    { id: 'gpu1', name: 'NVIDIA L40S 48GB', type: 'aoc', price: 8500, tdp: 350, tflops: 91, type_aoc: 'GPU', desc: 'Universal AI & graphics.' },
    { id: 'gpu3', name: 'NVIDIA A100 80GB PCIe', type: 'aoc', price: 18000, tdp: 300, tflops: 624, type_aoc: 'GPU', desc: 'Proven training/HPC accelerator.' },
    { id: 'gpu2', name: 'NVIDIA H100 80GB PCIe', type: 'aoc', price: 28000, tdp: 350, tflops: 1513, type_aoc: 'GPU', desc: 'LLM workhorse (FP8).' },
    { id: 'gpu5', name: 'NVIDIA H200 141GB', type: 'aoc', price: 35000, tdp: 600, tflops: 1979, type_aoc: 'GPU', desc: 'Frontier training, runs hot.' },
    { id: 'nic3', name: 'Intel E810 25G SFP28 NIC', type: 'aoc', price: 350, tdp: 12, tflops: 0, type_aoc: 'NIC', desc: 'Standard data/copper networking.' },
    { id: 'nic2', name: 'ConnectX-6 Dx 200G', type: 'aoc', price: 1000, tdp: 20, tflops: 0, type_aoc: 'NIC', desc: 'Mid-tier RDMA networking.' },
    { id: 'nic1', name: 'ConnectX-7 400G NDR InfiniBand', type: 'aoc', price: 1800, tdp: 25, tflops: 0, type_aoc: 'NIC', desc: 'Top-tier cluster interconnect.' }
  ],
  transceivers: [
    { id: 'tr2', name: '10G SFP+ Base-T Transceiver', type: 'transceivers', price: 80, desc: 'Management network optics.' },
    { id: 'tr3', name: '25G SFP28 SR Transceiver', type: 'transceivers', price: 150, desc: 'For 25G data NICs.' },
    { id: 'tr1', name: '400G OSFP SR4 Transceiver', type: 'transceivers', price: 800, desc: 'For ConnectX-7 InfiniBand optics.' }
  ],
  pws: [
    { id: 'pws1', name: '1200W Titanium Redundant PWS', type: 'pws', price: 300, wattage: 1200, desc: 'Standard 1U/2U power.' },
    { id: 'pws2', name: '2000W Titanium Redundant PWS', type: 'pws', price: 500, wattage: 2000, desc: 'GPU server power.' },
    { id: 'pws3', name: '3000W Titanium Redundant PWS', type: 'pws', price: 800, wattage: 3000, desc: 'Max density power.' }
  ]
};

// Order + presentation of the build tabs. `concept` links a tab to a topic in
// the Knowledge Base so the "Learn" buttons know what to open.
export const CATEGORIES = [
  { key: 'chassis', icon: Server, label: 'Chassis', concept: 'chassis' },
  { key: 'railKit', icon: Wrench, label: 'Rail Kit', concept: 'railKit' },
  { key: 'motherboard', icon: CircuitBoard, label: 'Motherboard', concept: 'motherboard' },
  { key: 'cpu', icon: Cpu, label: 'CPU', concept: 'cpu' },
  { key: 'heatsink', icon: Zap, label: 'Cooling', concept: 'heatsink' },
  { key: 'memory', icon: MemoryStick, label: 'Memory', concept: 'memory' },
  { key: 'storage', icon: HardDrive, label: 'Storage', concept: 'storage' },
  { key: 'raid', icon: HardDrive, label: 'RAID / HBA', concept: 'raid' },
  { key: 'cable', icon: Cable, label: 'Cables', concept: 'cable' },
  { key: 'aoc', icon: Activity, label: 'GPU & NIC', concept: 'gpu' },
  { key: 'transceivers', icon: Network, label: 'Transceivers', concept: 'transceivers' },
  { key: 'pws', icon: Zap, label: 'Power Supply', concept: 'pws' }
];

// Quick lookup: id -> item (with its category attached).
export const ITEM_INDEX = (() => {
  const idx = {};
  for (const cat in CATALOG) {
    for (const item of CATALOG[cat]) idx[item.id] = { ...item, category: cat };
  }
  return idx;
})();

export const findItem = (id) => ITEM_INDEX[id] || null;
