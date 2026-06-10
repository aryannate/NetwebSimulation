import {
  Server, Wrench, CircuitBoard, Cpu, Zap, MemoryStick, HardDrive,
  Network, Cable, Activity, Layers, ShieldCheck, Share2, Power,
  Thermometer, DollarSign, Cog
} from 'lucide-react';

// ---------------------------------------------------------------------------
// KNOWLEDGE BASE
// Every component and every "process" the game teaches lives here. The UI pulls
// these to power the "Learn" message boxes, the per-level concept spotlight and
// the New Concept Unlocked pop-ups. Keep each explanation plain-English: a
// curious beginner should finish it understanding *what it is, why it matters,
// and how a pro chooses one.*
// ---------------------------------------------------------------------------

export const CONCEPTS = {
  'server-basics': {
    icon: Server,
    title: 'Anatomy of a Server',
    tagline: 'The four pillars every machine is built from.',
    what: [
      'A server is just a very reliable computer designed to run 24/7 in a rack. Strip away the branding and every server is built from four pillars: COMPUTE (CPU + GPU that do the work), MEMORY (fast RAM the work lives in), STORAGE (disks that keep data when the power is off), and the PLUMBING that ties them together (motherboard, power, cooling, cabling and networking).',
      'Your job in this sim is the job of a real pre-sales solution architect: read what a client actually needs, then pick parts that are compatible, powered, cooled, mounted and within budget. Miss any one of those and the build fails validation — exactly like it would fail in a real datacenter.'
    ],
    why: 'Understanding the four pillars lets you reason about ANY machine: a phone, a laptop and a $400k AI node are the same ideas at different scales.',
    analogy: 'Think of a server like a professional kitchen: chefs (CPU/GPU), the prep counter (RAM), the walk-in fridge (storage), and the building with its power, ventilation and delivery doors (the plumbing).',
    proTip: 'Always build in this order: enclosure → board → compute → memory → storage → networking → power. Each layer depends on the one before it.'
  },

  chassis: {
    icon: Server,
    title: 'The Chassis & Rack Units (U)',
    tagline: 'The steel box everything bolts into.',
    what: [
      'The chassis is the enclosure that holds every other part and directs airflow front-to-back. Datacenter racks are measured in "U" — one rack unit (1U) is 44.5mm / 1.75 inches tall. A standard rack is 42U.',
      'Taller boxes (2U, 4U, 5U) fit bigger heatsinks, more drive bays and more full-height PCIe cards, but they eat more rack space. A 1U "pizza box" is dense and cheap but can barely fit two add-in cards.'
    ],
    why: 'The chassis sets hard ceilings: how many GPUs (PCIe slots), how many power supplies, and how much airflow you get. Pick it wrong and nothing else fits.',
    analogy: 'Choosing a chassis is like choosing a vehicle before a road trip — a motorbike (1U) is nimble but a moving truck (4U) carries the whole house.',
    proTip: 'Count your PCIe cards (GPUs + NICs + RAID) and power supplies FIRST, then choose the smallest chassis that fits them with airflow to spare.'
  },

  railKit: {
    icon: Wrench,
    title: 'Rail Kits & Rack Mounting',
    tagline: 'How the server actually hangs in the rack.',
    what: [
      'A rail kit is the pair of sliding rails that bolt the chassis into the rack posts. Tool-less rails snap in; heavy-duty rails are rated for the 80–120kg of a fully-loaded GPU server so it can slide out for service without tipping the rack.',
      'It is the cheapest part on the bill of materials and the one most often forgotten — until the loading dock realizes the server has no way to mount.'
    ],
    why: 'A server with no rails is a very expensive paperweight sitting on the datacenter floor. Validation will reject a build with no way to mount it.',
    analogy: 'Rails are the drawer slides of the datacenter — without them the "drawer" has nothing to ride on.',
    proTip: 'Match the rail rating to the LOADED weight. A 4U packed with 8 GPUs needs the heavy-duty kit, not the light 1U/2U rails.'
  },

  motherboard: {
    icon: CircuitBoard,
    title: 'Motherboard & CPU Sockets',
    tagline: 'The nervous system that connects everything.',
    what: [
      'The motherboard is the printed circuit board that every other component plugs into. Its most important spec is the SOCKET — the physical+electrical interface for the CPU. AMD EPYC uses "SP5"; Intel Xeon uses "LGA4677". A CPU only fits its matching socket, full stop.',
      'Boards are single-socket or dual-socket. A dual-socket board runs two CPUs (more cores and more memory channels) but those two CPUs must be identical and each needs its own cooler. Two sockets also create "NUMA" — memory is faster for the CPU it is physically attached to.'
    ],
    why: 'The socket is the #1 source of incompatibility. An AMD chip on an Intel board is the most common rookie mistake — and an instant validation failure here.',
    analogy: 'A socket is like a wall plug standard: a UK plug physically cannot go into a US outlet no matter how hard you push.',
    proTip: 'Lock the platform first (AMD SP5 *or* Intel LGA4677), then only shop CPUs from that family. Need two CPUs? You need a dual-socket board AND two heatsinks.'
  },

  cpu: {
    icon: Cpu,
    title: 'CPU — Cores, Threads & TDP',
    tagline: 'The general-purpose brain of the server.',
    what: [
      'The CPU (Central Processing Unit) runs the operating system and any work that is not offloaded to a GPU. Server CPUs trade raw clock speed for CORE COUNT — modern EPYC chips pack 16 to 128 cores, each able to run an independent task in parallel.',
      'TDP (Thermal Design Power, in watts) tells you two things at once: roughly how much electricity the chip draws and exactly how much heat your cooler must remove. A 360W 96-core part is a furnace compared to a 150W 12-core part.'
    ],
    why: 'Cores decide how many things run at once (web requests, VMs, simulation threads). TDP decides your cooling and a big slice of your power bill.',
    analogy: 'Cores are checkout lanes at a supermarket — more lanes clear the queue faster, even if each cashier works at the same speed.',
    proTip: 'Match cores to the workload: many small jobs (web, VMs) love high core counts; GPU-bound AI mostly needs the CPU to feed data, so a mid-range CPU is fine.'
  },

  heatsink: {
    icon: Thermometer,
    title: 'Cooling, TDP & Thermal Throttling',
    tagline: 'Heat is the enemy of every chip.',
    what: [
      'Every watt a chip consumes becomes heat that must be carried away, or the silicon cooks itself. A heatsink (plus the chassis fans blowing through it) does that job. Each cooler has a maximum TDP it can handle — a 300W air heatsink physically cannot keep up with a 360W CPU.',
      'When a chip gets too hot it "thermal throttles": it slows itself down to survive, quietly destroying the performance you paid for. Past a few hundred watts air gives up entirely and you move to Direct-to-Chip (D2C) liquid cooling, where coolant flows over a cold plate sitting on the chip.'
    ],
    why: 'Under-cooling does not always crash the server — it silently throttles it, so the client pays for an H100 and gets H100-shaped disappointment.',
    analogy: 'A heatsink is a radiator and the fans are the engine cooling fan; overload it and the engine "limps home" in reduced-power mode.',
    proTip: 'The heatsink\'s max-TDP rating must be ≥ the CPU\'s TDP, and you need ONE cooler per CPU. Above ~400W, only liquid (D2C) qualifies.'
  },

  memory: {
    icon: MemoryStick,
    title: 'Memory (RAM) & ECC',
    tagline: 'The fast scratchpad the CPU thinks in.',
    what: [
      'RAM (Random Access Memory) is volatile, extremely fast working memory. Active data — the database, the model weights, the open files — lives here while the server runs, and vanishes when power is lost. Servers use DDR5 RDIMMs in capacities from 32GB to 256GB per stick.',
      'Server RAM is ECC (Error-Correcting Code): extra bits let it detect and repair the random single-bit flips caused by cosmic rays and electrical noise. On a machine running for years, ECC is the difference between a corrected glitch and silent data corruption.'
    ],
    why: 'Too little RAM forces the server to "swap" to disk — thousands of times slower. For in-memory databases and large models, RAM capacity is the whole ball game.',
    analogy: 'RAM is your desk: a bigger desk lets you keep more papers open at once. Storage is the filing cabinet — vast, but slow to fetch from.',
    proTip: 'Fill memory channels evenly (populate sockets symmetrically) for full bandwidth, and always size RAM to hold your working set with headroom.'
  },

  storage: {
    icon: HardDrive,
    title: 'Storage — NVMe vs SATA & Capacity',
    tagline: 'Where data lives when the lights go off.',
    what: [
      'Storage is non-volatile: it keeps data without power. The key choice is the interface. SATA SSDs are cheap and fine for boot/OS drives (~550 MB/s). NVMe U.3 drives talk straight to the CPU over PCIe and are 5–12× faster with far higher IOPS — essential for databases and feeding hungry GPUs.',
      'Capacity is measured in terabytes (TB). Denser drives (up to 30TB) fit more data per bay but cost more per drive; you balance speed, capacity, bay count and price.'
    ],
    why: 'A GPU that costs $28,000 sits idle if storage can\'t deliver data fast enough. "IOPS-bound" workloads live and die on NVMe.',
    analogy: 'SATA is a single-lane country road; NVMe is a multi-lane motorway wired directly to the CPU.',
    proTip: 'Use a small SATA SSD for the OS, fast NVMe for the hot data tier, and high-capacity NVMe for the warm/bulk tier. Every drive bay needs its backplane cable.'
  },

  raid: {
    icon: ShieldCheck,
    title: 'RAID & HBA — Surviving a Dead Disk',
    tagline: 'Turning many disks into one resilient pool.',
    what: [
      'Disks fail — it is a question of when, not if. RAID (Redundant Array of Independent Disks) combines several drives so the array survives losing one (RAID-5/6) or even mirrors data outright (RAID-1). A hardware RAID card does this in dedicated silicon; an HBA in "IT mode" instead passes raw disks to the OS for software RAID like ZFS.',
      'When a drive dies you hot-swap it and the array "rebuilds" the lost data onto the new disk from the surviving ones — ideally with zero downtime.'
    ],
    why: 'Without redundancy, one dead disk = lost data. For tax records, patient data or a bank ledger, that is a business-ending event, not an inconvenience.',
    analogy: 'RAID is keeping photocopies of every document in different drawers — lose one drawer and you reprint from the others.',
    proTip: 'RAID protects against hardware failure, NOT mistakes or ransomware. It is not a backup — you still need real off-box backups.'
  },

  cable: {
    icon: Cable,
    title: 'Internal Cabling',
    tagline: 'The unglamorous wires that make it work.',
    what: [
      'Inside the chassis, signal and power must physically reach each part. SlimSAS cables carry data from the drive backplane to the motherboard or RAID card. Stiff "12VHPWR / 8-pin to 16-pin" cables deliver the hundreds of watts a GPU demands.',
      'These are cheap, easy to forget, and absolutely required — a GPU with no power cable does not "run slow", it does not turn on.'
    ],
    why: 'The skeptic\'s rule: a part that is present but not connected is a part that does not work. Validation checks that your drives and GPUs actually have their cables.',
    analogy: 'You can buy a lamp and a wall socket, but with no cord between them the room stays dark.',
    proTip: 'Rule of thumb: every drive backplane needs a SlimSAS data cable, and every power-hungry GPU needs its dedicated PCIe power cable.'
  },

  gpu: {
    icon: Activity,
    title: 'GPUs & TFLOPS — The AI Engine',
    tagline: 'Thousands of tiny cores doing math in parallel.',
    what: [
      'A GPU (Graphics Processing Unit) has thousands of small cores that crunch the same math across huge batches of data — perfect for AI training/inference, rendering and simulation. Performance is quoted in TFLOPS (trillions of floating-point operations per second); for AI we care about low-precision FP8/FP16 TFLOPS where an H100 hits ~1500 and an H200 nearly 2000.',
      'GPUs are add-in cards (AOCs) that occupy PCIe slots and draw 70W–700W each, so they drive your slot count, your cooling and your power supply sizing all at once.'
    ],
    why: 'For modern AI the GPU is the product — it can be 80% of the bill of materials. Everything else exists to keep the GPUs fed and cool.',
    analogy: 'A CPU is a few PhD professors solving any problem; a GPU is a stadium of students all doing the same multiplication at once.',
    proTip: 'Right-size the GPU to the job: L4 for light inference, L40S for universal work, A100/H100/H200 for serious training. More VRAM = bigger models fit.'
  },

  nic: {
    icon: Network,
    title: 'NICs & Network Fabric',
    tagline: 'How servers talk to each other.',
    what: [
      'A NIC (Network Interface Card) connects a server to the network. A basic 25G NIC is plenty for ordinary traffic. But to make many servers act as one supercomputer you need ultra-fast, ultra-low-latency NICs like the 400G ConnectX-7 InfiniBand card.',
      'These high-end NICs support RDMA (Remote Direct Memory Access): one server reads/writes another\'s memory directly, bypassing the CPU and OS, cutting latency to microseconds — the backbone of GPU training clusters.'
    ],
    why: 'In a cluster, the network is the bottleneck. Slow inter-node links leave expensive GPUs waiting on each other instead of computing.',
    analogy: 'A 25G NIC is the postal service; RDMA InfiniBand is a private hyperloop laid directly between two warehouses\' shelves.',
    proTip: 'Single server? A 25G NIC is fine. Building a cluster? You need RDMA-class NICs (ConnectX) AND matching optical transceivers on both ends.'
  },

  transceivers: {
    icon: Share2,
    title: 'Optical Transceivers & Fiber',
    tagline: 'Turning electrical signals into light.',
    what: [
      'A transceiver is a small module that plugs into a NIC or switch port and converts electrical signals into laser light for fiber optics (and back). The form factor and speed must match the port: SFP28 for 25G, OSFP for 400G InfiniBand.',
      'For short reaches inside a rack, a copper DAC cable can replace optics entirely. For anything across a room or building, you need a transceiver on EACH end plus the fiber between them.'
    ],
    why: 'A 400G NIC with no transceiver is a port with nowhere to plug the fiber. The link simply will not come up — a classic forgotten line item.',
    analogy: 'The NIC is a power tool; the transceiver is the specific bit that fits both the tool and the screw. Wrong bit, no connection.',
    proTip: 'Match transceiver speed/type to the NIC, and remember you need TWO per link (one each end). Same-rack? Consider a cheaper copper DAC instead.'
  },

  pws: {
    icon: Power,
    title: 'Power Supplies & Redundancy',
    tagline: 'Clean, sufficient, redundant electricity.',
    what: [
      'The PSU (Power Supply Unit) converts wall AC into the DC rails components use. You must size total PSU output ABOVE the summed draw of every part (CPUs + GPUs + drives + everything) with headroom — running a PSU at 100% is asking for instability.',
      '"Titanium" is an efficiency rating (~96% efficient) — less waste heat, lower power bills at datacenter scale. Enterprise PSUs are also "redundant": fit two (N+1) so if one dies or a feed drops, the server keeps running on the other.'
    ],
    why: 'Undersized power means random reboots under load — the hardest fault to diagnose. No redundancy means one PSU failure takes a "mission-critical" server offline.',
    analogy: 'Sizing a PSU is like sizing a bridge: you build it for more than the heaviest expected truck, never exactly the truck.',
    proTip: 'Sum every component\'s watts, add ~25% headroom, then for critical systems fit a second PSU (N+1) so a single failure changes nothing.'
  },

  // -------------------------- PROCESS CONCEPTS ----------------------------
  'pcie-lanes': {
    icon: Layers,
    title: 'PCIe Lanes & Slots',
    tagline: 'The high-speed bus add-in cards fight over.',
    what: [
      'PCIe (Peripheral Component Interconnect Express) is the high-speed bus connecting GPUs, NICs and RAID cards to the CPU. Bandwidth comes in "lanes" (x1, x4, x8, x16); a GPU wants a full x16 of lanes, and a CPU only has so many to hand out.',
      'Physically, the chassis exposes a fixed number of slots. You cannot install five PCIe cards in a box with two slots — no matter the budget. This is why a dense GPU build starts with a big chassis.'
    ],
    why: 'PCIe slots are a hard, physical ceiling. Architects who forget to count slots end up with cards they literally cannot plug in.',
    analogy: 'PCIe slots are parking spaces: it does not matter how many cars (cards) you own if the lot only has two bays.',
    proTip: 'Tally GPUs + NICs + RAID cards. That sum must be ≤ the chassis\'s slot count. Out of slots? Move to a taller chassis.'
  },

  redundancy: {
    icon: ShieldCheck,
    title: 'Redundancy & High Availability (N+1)',
    tagline: 'No single part should be able to kill the server.',
    what: [
      'High availability means designing so that any single failure is survivable. "N+1" means: if you need N of something, install one extra. Need one working PSU? Fit two. The classic redundancy points are power supplies, fans, network links and disks (via RAID).',
      'Hot-swap lets you replace a failed redundant part while the server keeps running — no downtime, no maintenance window.'
    ],
    why: 'Hardware fails. For hospitals, banks and exchanges, "the server went down" is measured in lost lives or millions of dollars, so redundancy is mandatory.',
    analogy: 'N+1 is a spare tire that is already mounted and spinning — blow a tire at speed and you simply keep driving.',
    proTip: 'Redundancy is decided by the client\'s uptime needs, not by performance. When a brief says "mission-critical" or "always-on", fit dual PSUs.'
  },

  'clustering-rdma': {
    icon: Share2,
    title: 'Clustering — Many Nodes, One Computer',
    tagline: 'Scaling out when one box isn\'t enough.',
    what: [
      'Some jobs are too big for a single server, so you "scale out" to a cluster of identical NODES wired together by a fast fabric. Because the nodes are identical, you design ONE node template and stamp it out — which is why your bill of materials gets multiplied by the node count here.',
      'For AI training the nodes must share data constantly, so they use RDMA over InfiniBand: GPUs on different nodes exchange data directly at 400G with microsecond latency, behaving like one giant machine.'
    ],
    why: 'Frontier AI models need thousands of GPUs cooperating. The cluster fabric is what turns a room full of servers into a single supercomputer.',
    analogy: 'A cluster is a rowing eight: identical rowers (nodes) only go fast if perfectly synchronized by the cox (the fabric).',
    proTip: 'Design the per-node template to be self-sufficient AND well-connected: every node needs its own RDMA NIC + transceivers, and the cost scales linearly with node count.'
  },

  'boot-process': {
    icon: Cog,
    title: 'Boot, UEFI & the BMC',
    tagline: 'What happens between power-on and a login prompt.',
    what: [
      'Press power and the server runs POST (Power-On Self-Test): firmware checks the CPU, memory and devices before handing off to UEFI, the modern BIOS that initializes hardware and launches the OS. "Secure Boot" cryptographically verifies the OS hasn\'t been tampered with.',
      'Crucially, every enterprise server has a BMC (Baseboard Management Controller) — a tiny always-on computer-within-the-computer (Redfish/IPMI). It lets admins power-cycle, reinstall and watch the console of a server in another country, even when the main system is off.'
    ],
    why: 'The BMC is why a datacenter with thousands of servers needs almost no one physically present. It is remote hands for the whole fleet.',
    analogy: 'The BMC is the building\'s security office: awake even when the offices are dark, able to unlock any door remotely.',
    proTip: 'Secure Boot + a locked-down BMC network is baseline security hygiene for regulated workloads (health, finance, government).'
  },

  'cooling-liquid': {
    icon: Thermometer,
    title: 'Liquid Cooling (D2C)',
    tagline: 'When air physically can\'t keep up.',
    what: [
      'Air cooling runs out of headroom around a few hundred watts per chip. A 700W H200 or a packed 8-GPU node produces more heat than fans can carry away in a 1-2U space. Direct-to-Chip (D2C) liquid cooling pumps coolant through a cold plate sitting directly on the chip, moving heat to a rack manifold and out of the building.',
      'Liquid carries heat far more effectively than air, enabling dense, quiet, efficient racks — at the cost of plumbing, manifolds and leak engineering.'
    ],
    why: 'The newest, most powerful accelerators are simply not deployable on air at density. Liquid is becoming standard for AI training halls.',
    analogy: 'Air cooling is sweating in a breeze; liquid cooling is jumping in a pool — water pulls heat away vastly faster than air.',
    proTip: 'When a single chip exceeds ~400W or you\'re packing many GPUs into few U, spec the D2C liquid cold plate instead of an air heatsink.'
  },

  tco: {
    icon: DollarSign,
    title: 'Budget & Total Cost of Ownership',
    tagline: 'The best build is the cheapest one that still works.',
    what: [
      'Pre-sales is constant trade-off: meet every requirement for the lowest cost. Over-spec and you lose the deal on price; under-spec and the solution fails. The sticker price (CapEx) is only part of the story — power and cooling (OpEx) run for years, which is why efficient Titanium PSUs and right-sized parts matter.',
      'In a cluster, every per-node saving multiplies by the node count, so disciplined component choices compound dramatically at scale.'
    ],
    why: 'A technically perfect build that blows the budget is a losing proposal. Value engineering — meeting the spec exactly — is the actual skill.',
    analogy: 'It\'s like packing for a trip with a weight limit: bring everything you NEED and nothing you don\'t, or you pay the overage.',
    proTip: 'Hit the requirements with margin, not excess. A 10-node cluster turns a $500 per-node overspend into $5,000 of lost margin.'
  }
};

export const CONCEPT_ORDER = [
  'server-basics', 'chassis', 'railKit', 'motherboard', 'cpu', 'heatsink',
  'memory', 'storage', 'raid', 'cable', 'gpu', 'nic', 'transceivers', 'pws',
  'pcie-lanes', 'redundancy', 'clustering-rdma', 'boot-process',
  'cooling-liquid', 'tco'
];
