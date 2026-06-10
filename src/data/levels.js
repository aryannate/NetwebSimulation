// ---------------------------------------------------------------------------
// THE 50 LEVELS
// A deliberate learning curve across four acts:
//   I.   Foundations (1-10)   – meet every component, one new idea per level.
//   II.  Trade-offs (11-22)   – cooling, power, PCIe, dual-CPU, value engineering.
//   III. Scaling out (23-36)  – clusters, NICs, optics, RDMA, redundancy at scale.
//   IV.  Master builds (37-50)– multi-constraint expert scenarios at high budgets.
//
// `req` only lists what matters; the engine fills the rest with safe defaults:
//   nodes 1, tflops 0, storage 0, ram 0, minCores 0, and every boolean false.
//   Booleans: isCluster, needsNic, needsTransceiver, needsRaid,
//             needsLiquidCooling, redundantPower, dualCpu.
// `focus`      – concept spotlighted in the sidebar for this level.
// `newConcept` – concept introduced via a pop-up the first time you reach it.
// ---------------------------------------------------------------------------

export const LEVELS = [
  // ----------------------------- ACT I --------------------------------------
  {
    level: 1, title: 'Healthcare Edge Inference', client: 'St. Mary\'s Hospital', industry: 'Healthcare',
    budget: 25000, req: { tflops: 80, storage: 3 },
    focus: 'server-basics', newConcept: 'server-basics',
    brief: 'A local hospital needs ONE server to run computer-vision models on MRI scans. Hit at least 80 TFLOPS and 3TB of storage. As a skeptic, include every piece of mounting and cabling hardware — no shortcuts.',
    tutorial: [
      'Welcome to Netweb Pre-Sales. We build servers from bare metal up. Start by selecting a Chassis — the box everything lives in.',
      'Add a Rail Kit to mount it in the rack, then a Motherboard for everything to plug into.',
      'Add a CPU — and never forget its Heatsink. A CPU with no cooling fails validation instantly.',
      'Add Memory (RAM), an SSD for storage, and the internal Cables that connect the drive.',
      'Finally add a GPU to reach the TFLOPS target and a Power Supply to feed it all. Hit Validate when ready.'
    ]
  },
  {
    level: 2, title: 'Neighborhood File Server', client: 'Cedar & Co. Accounting', industry: 'Small Business',
    budget: 12000, req: { storage: 15, needsRaid: true },
    focus: 'raid', newConcept: 'raid',
    brief: 'An accounting firm needs reliable shared storage for tax records — 15TB, protected so a single dead disk never loses a client\'s data. Add a RAID controller to make the disks resilient.',
    tutorial: [
      'No GPU needed here — this is about safe, redundant storage.',
      'Add enough storage to reach 15TB, then add a RAID / HBA card so a failed drive doesn\'t mean lost data.',
      'Remember the SlimSAS cable that connects the drive backplane to the RAID card.'
    ]
  },
  {
    level: 3, title: 'Indie Web Hosting Node', client: 'Pixelforge Studios', industry: 'Web / SaaS',
    budget: 9000, req: { minCores: 32, ram: 128, storage: 4 },
    focus: 'cpu', newConcept: 'cpu',
    brief: 'A web host runs hundreds of small sites on one box — that means CPU cores, not GPUs. Deliver at least 32 cores, 128GB RAM and 4TB of storage on a tight budget.',
    tutorial: [
      'Web serving is CPU-bound: each visitor is a small task, so core count is king.',
      'Pick a CPU with 32+ cores and match it to a compatible motherboard socket.',
      'No GPU required — spend the budget on cores, RAM and storage instead.'
    ]
  },
  {
    level: 4, title: 'Transactional Database', client: 'QuickPay', industry: 'FinTech',
    budget: 14000, req: { minCores: 16, ram: 128, storage: 8, needsRaid: true },
    focus: 'storage', newConcept: 'storage',
    brief: 'A payments database lives and dies on fast, durable storage. Use NVMe (not slow SATA) for high IOPS, protect it with RAID, and give it 128GB RAM and 8TB.',
    tutorial: [
      'Databases are IOPS-hungry — choose NVMe U.3 drives over SATA for raw speed.',
      'Protect the data with a RAID card so a disk failure never corrupts a transaction.',
      'Match RAM and core count to the brief, and don\'t forget the drive cable.'
    ]
  },
  {
    level: 5, title: 'VFX Render Node', client: 'Mango Animation', industry: 'Media',
    budget: 30000, req: { tflops: 90, ram: 128, storage: 8 },
    focus: 'gpu', newConcept: 'gpu',
    brief: 'An animation studio needs a GPU render node — one capable pro GPU (~90 TFLOPS), plenty of RAM for scenes and 8TB of scratch space.',
    tutorial: [
      'Rendering is massively parallel — that\'s a GPU\'s home turf.',
      'A single NVIDIA L40S clears the 90 TFLOPS bar. Add it as an AOC (add-on card).',
      'Every power-hungry GPU needs its PCIe power cable — add one from the Cables tab.'
    ]
  },
  {
    level: 6, title: 'Aerodynamics CFD Box', client: 'Aero Dynamics', industry: 'Engineering',
    budget: 18000, req: { minCores: 96, ram: 128, storage: 4 },
    focus: 'heatsink', newConcept: 'heatsink',
    brief: 'Computational fluid dynamics needs a 96-core EPYC monster. That chip runs at 360W — hotter than a basic heatsink can handle. Match your cooling to the CPU\'s TDP or it will throttle.',
    tutorial: [
      'A 96-core CPU has a high TDP (360W) — lots of heat to remove.',
      'The basic air heatsink only handles 300W. Choose a cooler whose max-TDP rating meets or beats the CPU.',
      'Under-cooling doesn\'t crash — it silently slows the chip down (thermal throttling).'
    ]
  },
  {
    level: 7, title: 'Multi-GPU AI Startup', client: 'DeepVision AI', industry: 'AI Startup',
    budget: 40000, req: { tflops: 270, storage: 8 },
    focus: 'pws', newConcept: 'pws',
    brief: 'A startup needs ~270 TFLOPS — that\'s three L40S GPUs. Three GPUs plus a CPU draw serious wattage. Sum every component\'s power and size your PSU above it, or the box won\'t boot.',
    tutorial: [
      'Three L40S GPUs at 350W each is over a kilowatt before you add the CPU.',
      'Check the "Node Power Draw" meter — your PSU output must exceed total draw with headroom.',
      'A single 1200W supply won\'t cut it here. Step up to a larger PSU.'
    ]
  },
  {
    level: 8, title: 'In-Memory Analytics', client: 'Helios Retail', industry: 'Retail',
    budget: 14000, req: { minCores: 32, ram: 512, storage: 4 },
    focus: 'memory', newConcept: 'memory',
    brief: 'A retailer crunches sales analytics entirely in RAM for speed. Deliver a huge 512GB of ECC memory plus 32 cores. ECC matters — corrupt analytics are worse than slow ones.',
    tutorial: [
      'In-memory means the whole dataset lives in RAM — so capacity is everything.',
      'Stack high-density DDR5 modules to reach 512GB. ECC catches random bit-flips automatically.',
      'Balance the rest of the build to leave budget for all that memory.'
    ]
  },
  {
    level: 9, title: 'National Archive Vault', client: 'National Library', industry: 'Government',
    budget: 22000, req: { storage: 60, needsRaid: true },
    focus: 'storage', newConcept: null,
    brief: 'A digital archive needs 60TB of dense, protected storage. Use high-capacity NVMe to fit it in the available bays, with RAID so a failed drive never costs the nation a record.',
    tutorial: [
      'Capacity-first: use the densest drives so you need fewer bays.',
      'RAID is non-negotiable for archival data — protect against drive failure.',
      'Keep compute modest; the budget should go to disks.'
    ]
  },
  {
    level: 10, title: 'Always-On Clinic Server', client: 'Lakeside Clinic', industry: 'Healthcare',
    budget: 18000, req: { tflops: 30, storage: 8, redundantPower: true },
    focus: 'redundancy', newConcept: 'redundancy',
    brief: 'A clinic\'s server must never go dark mid-appointment. It needs light AI (30 TFLOPS) but, critically, REDUNDANT power — two supplies so one failure changes nothing.',
    tutorial: [
      'Mission-critical means no single point of failure. Power is the first place to add redundancy.',
      'Fit at least TWO power supplies (N+1) so a dead PSU doesn\'t take the server offline.',
      'A low-power L4 GPU easily covers the modest 30 TFLOPS target.'
    ]
  },

  // ----------------------------- ACT II -------------------------------------
  {
    level: 11, title: 'Dual-Socket Weather Model', client: 'Vortex Weather', industry: 'Research',
    budget: 20000, req: { minCores: 64, ram: 256, storage: 4, dualCpu: true },
    focus: 'motherboard', newConcept: 'motherboard',
    brief: 'Weather simulation scales with cores. Use a DUAL-socket motherboard with TWO matched CPUs (64 cores total) and 256GB RAM. Remember: two CPUs means two heatsinks.',
    tutorial: [
      'A dual-socket board runs two identical CPUs for double the cores and memory channels.',
      'Add two CPUs of the same model — and one heatsink for EACH of them.',
      'Make sure both CPUs match the board\'s socket family.'
    ]
  },
  {
    level: 12, title: 'CDN Origin Server', client: 'StreamBox', industry: 'Media / CDN',
    budget: 25000, req: { minCores: 32, ram: 128, storage: 40, needsRaid: true },
    focus: 'storage', newConcept: null,
    brief: 'A content-delivery origin server mixes a fast hot tier with bulk capacity — 40TB total, RAID-protected. Blend drive capacities to balance speed against cost.',
    tutorial: [
      'Tiered storage: fast NVMe for hot content, dense drives for the long tail.',
      'Reach 40TB with a sensible mix, all behind a RAID controller.',
      'Keep the CPU mid-range — this workload is storage-bound, not compute-bound.'
    ]
  },
  {
    level: 13, title: 'Imaging PCIe Crunch', client: 'Quantum Imaging', industry: 'Medical Imaging',
    budget: 40000, req: { tflops: 180, storage: 8, needsNic: true },
    focus: 'pcie-lanes', newConcept: 'pcie-lanes',
    brief: 'This box needs TWO GPUs plus a fast NIC — three PCIe cards. A 1U chassis only has two slots! Pick a chassis with enough PCIe slots to fit everything.',
    tutorial: [
      'Count your PCIe cards: 2 GPUs + 1 NIC = 3 slots needed.',
      'The 1U Edge chassis exposes only 2 slots — you\'ll need a roomier 2U+ chassis.',
      'PCIe slots are a hard physical limit; no budget can add a slot that isn\'t there.'
    ]
  },
  {
    level: 14, title: 'Single-GPU Liquid Trainer', client: 'Synapse Labs', industry: 'AI Research',
    budget: 80000, req: { tflops: 1979, storage: 15, needsLiquidCooling: true },
    focus: 'cooling-liquid', newConcept: 'cooling-liquid',
    brief: 'Training on a 700W H200 generates more heat than air can remove in this sled. This node REQUIRES direct-to-chip (D2C) liquid cooling. Spec the cold plate kit.',
    tutorial: [
      'The H200 nears 2000 TFLOPS but runs extremely hot.',
      'Air cooling tops out a few hundred watts — this build needs the D2C Liquid Cold Plate.',
      'Liquid moves heat far better than air, enabling these dense, high-wattage nodes.'
    ]
  },
  {
    level: 15, title: 'Shoestring Edu Lab', client: 'Sprout Education', industry: 'Non-Profit',
    budget: 7000, req: { tflops: 30, minCores: 16, ram: 64, storage: 4 },
    focus: 'tco', newConcept: 'tco',
    brief: 'A non-profit has almost no money. Meet every modest target with the cheapest valid combination of parts. This is pure value engineering — every dollar counts.',
    tutorial: [
      'The winning build here is the CHEAPEST one that still passes validation.',
      'Pick entry-level parts: budget CPU, single PSU, low-power L4 GPU.',
      'Over-spec anything and you\'ll blow the tiny budget.'
    ]
  },
  {
    level: 16, title: 'Speech Inference Node', client: 'Vox Transcribe', industry: 'SaaS',
    budget: 30000, req: { tflops: 60, minCores: 32, ram: 128, storage: 8 },
    focus: 'gpu', newConcept: null,
    brief: 'A transcription service needs balanced CPU+GPU: a solid CPU to pre-process audio and a couple of efficient GPUs for inference. Hit 60 TFLOPS and 32 cores.',
    tutorial: [
      'Two low-power L4 GPUs together clear 60 TFLOPS efficiently.',
      'Pair them with a 32-core CPU to feed the audio pipeline.',
      'Balanced nodes avoid bottlenecks — neither CPU nor GPU should starve.'
    ]
  },
  {
    level: 17, title: 'Telco Edge Density', client: 'NorthStar Telecom', industry: 'Telecom',
    budget: 35000, req: { tflops: 91, minCores: 32, ram: 128, storage: 8, redundantPower: true },
    focus: 'redundancy', newConcept: null,
    brief: 'A telco edge site needs one capable GPU, real CPU horsepower AND redundant power in a tight footprint. Combine performance with N+1 reliability.',
    tutorial: [
      'Edge sites are unmanned — redundant power keeps them alive between visits.',
      'Fit dual PSUs while still covering an L40S-class GPU and 32 cores.',
      'Mind total power draw against your (now redundant) supplies.'
    ]
  },
  {
    level: 18, title: 'Vision Data Loader', client: 'Pixel Harvest', industry: 'Computer Vision',
    budget: 45000, req: { tflops: 91, ram: 256, storage: 60, needsRaid: true },
    focus: 'storage', newConcept: null,
    brief: 'A vision-training rig must feed a GPU from a massive local dataset. Deliver 60TB of fast NVMe (RAID-protected), 256GB RAM as cache, and a GPU.',
    tutorial: [
      'A starved GPU is wasted money — storage throughput keeps it fed.',
      'Combine dense NVMe drives to reach 60TB behind a RAID/HBA card.',
      'Big RAM acts as a cache between disk and GPU.'
    ]
  },
  {
    level: 19, title: 'Dual-Xeon Workstation', client: 'CAD Forge', industry: 'Engineering',
    budget: 50000, req: { tflops: 182, minCores: 48, ram: 256, storage: 8, dualCpu: true },
    focus: 'motherboard', newConcept: null,
    brief: 'A high-end engineering workstation pairs two Intel Xeons with two GPUs. Watch socket compatibility (Intel CPU ↔ Intel board) and give every CPU its own heatsink.',
    tutorial: [
      'Choose the Intel platform: LGA4677 board with two matching Xeons.',
      'Two CPUs need two heatsinks — the validator checks one cooler per chip.',
      'Two L40S GPUs reach the 182 TFLOPS target.'
    ]
  },
  {
    level: 20, title: 'Resilient Payments Core', client: 'Meridian Bank', industry: 'Banking',
    budget: 42000, req: { minCores: 64, ram: 256, storage: 15, needsRaid: true, redundantPower: true, dualCpu: true },
    focus: 'redundancy', newConcept: null,
    brief: 'A bank\'s core ledger tolerates no single point of failure: dual CPUs, RAID storage and redundant power. Reliability beats raw speed here.',
    tutorial: [
      'Stack the reliability features: dual CPU, RAID array, dual PSU.',
      'Match two CPUs to a dual-socket board and two heatsinks.',
      '15TB on a RAID controller keeps the ledger safe.'
    ]
  },
  {
    level: 21, title: 'Confidential Health Compute', client: 'Aegis Health', industry: 'Healthcare / Privacy',
    budget: 35000, req: { tflops: 91, minCores: 32, ram: 128, storage: 8, redundantPower: true },
    focus: 'boot-process', newConcept: 'boot-process',
    brief: 'A HIPAA workload needs secure boot, remote management (BMC/IPMI) and redundant power, plus a GPU for de-identification models. Reliability and security together.',
    tutorial: [
      'Every enterprise board includes a BMC — a tiny always-on controller for remote management.',
      'Secure Boot + redundant power are baseline for regulated health data.',
      'Cover the 91 TFLOPS with an L40S and keep dual PSUs for uptime.'
    ]
  },
  {
    level: 22, title: 'Roadside AV Unit', client: 'AutoPilot Mobility', industry: 'Automotive',
    budget: 20000, req: { tflops: 60, minCores: 16, ram: 64, storage: 4, redundantPower: true },
    focus: 'tco', newConcept: null,
    brief: 'A roadside autonomous-vehicle unit is mass-produced — keep it compact, redundant and CHEAP, since every saving multiplies across thousands of units.',
    tutorial: [
      'Mass production magnifies per-unit cost — value-engineer hard.',
      'Two L4 GPUs hit 60 TFLOPS at low power; keep dual PSUs for roadside reliability.',
      'Trim everything else to the minimum that still validates.'
    ]
  },

  // ----------------------------- ACT III ------------------------------------
  {
    level: 23, title: 'First Cluster: Quant Pair', client: 'Helix Capital', industry: 'FinTech',
    budget: 130000, req: { nodes: 2, tflops: 1513, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true },
    focus: 'clustering-rdma', newConcept: 'clustering-rdma',
    brief: 'Your first multi-node build! A hedge fund wants two identical nodes linked by InfiniBand for distributed backtesting. Design ONE node template — its cost is multiplied by 2.',
    tutorial: [
      'You\'re building a NODE TEMPLATE; the bill of materials is stamped out ×2 nodes.',
      'Each node needs an H100 (1513 TFLOPS) to hit target.',
      'Clusters talk over RDMA: add a ConnectX NIC AND a matching optical transceiver to every node.'
    ]
  },
  {
    level: 24, title: 'Distributed Storage Cluster', client: 'CloudVault', industry: 'Cloud Storage',
    budget: 260000, req: { nodes: 3, storage: 60, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true },
    focus: 'nic', newConcept: 'nic',
    brief: 'A 3-node distributed storage system (Ceph-style) replicates data across nodes over the network. Each node: 60TB, RAID/HBA, and a fast NIC to keep replicas in sync.',
    tutorial: [
      'Distributed storage leans on the network to replicate between nodes.',
      'Give every node dense disks, an HBA/RAID card, and a high-speed NIC + transceiver.',
      'Three nodes means your per-node design is multiplied ×3.'
    ]
  },
  {
    level: 25, title: 'Cross-Building Optics', client: 'FiberReach ISP', industry: 'Telecom',
    budget: 80000, req: { nodes: 2, minCores: 32, storage: 8, isCluster: true, needsNic: true, needsTransceiver: true },
    focus: 'transceivers', newConcept: 'transceivers',
    brief: 'Two nodes sit in different rooms, linked by fiber. That means an optical transceiver on EACH end whose speed matches the NIC. Forget the optics and the link never comes up.',
    tutorial: [
      'A NIC port needs a transceiver to convert its signal to light for fiber.',
      'Match the transceiver type/speed to the NIC, and add one per node.',
      'For longer reaches, optics — not copper — are the only option.'
    ]
  },
  {
    level: 26, title: '4-Node Training Pod', client: 'Lumina AI', industry: 'AI Lab',
    budget: 620000, req: { nodes: 4, tflops: 1513, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true },
    focus: 'clustering-rdma', newConcept: null,
    brief: 'A 4-node H100 pod for distributed model training, wired all-to-all over InfiniBand. Each node carries an H100, fast NIC + optics, and power to match.',
    tutorial: [
      'Distributed training keeps GPUs in lockstep across nodes via RDMA.',
      'Replicate a clean H100 node template — it stamps out ×4.',
      'Each node\'s PSU must comfortably cover an H100 plus the CPU.'
    ]
  },
  {
    level: 27, title: 'Cable Management Audit', client: 'Datacenter Ops', industry: 'Internal',
    budget: 130000, req: { nodes: 2, tflops: 182, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true },
    focus: 'cable', newConcept: 'cable',
    brief: 'The skeptic\'s audit: a beautiful build is worthless if a GPU has no power cable or a drive has no data cable. Build a clean 2-node template with every cable accounted for.',
    tutorial: [
      'Every GPU needs its PCIe power cable; every drive backplane needs its SlimSAS cable.',
      'A part with no cable does not run slow — it does not run at all.',
      'Two L40S per node reach 182 TFLOPS; wire them properly.'
    ]
  },
  {
    level: 28, title: 'Redundant Training Cluster', client: 'SkyGrid', industry: 'Cloud',
    budget: 320000, req: { nodes: 3, tflops: 1513, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true },
    focus: 'redundancy', newConcept: null,
    brief: 'A production training cluster can\'t lose a node to a dead PSU mid-run. Each of the 3 nodes needs N+1 power alongside its H100 and InfiniBand link.',
    tutorial: [
      'Long training runs are expensive to restart — redundant power protects them.',
      'Each node: H100, dual PSUs sized for the load, NIC + transceiver.',
      'Watch total draw — big GPUs may need 2000W+ supplies.'
    ]
  },
  {
    level: 29, title: 'Inference Microservice Farm', client: 'Chatly', industry: 'SaaS',
    budget: 160000, req: { nodes: 4, tflops: 91, minCores: 32, ram: 128, storage: 8, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true },
    focus: 'nic', newConcept: null,
    brief: 'Four modest nodes serve an LLM behind a load balancer. Each: one L40S, real CPU, redundant power and a fast NIC. Scale horizontally for availability.',
    tutorial: [
      'Inference scales out: many smaller nodes beat one fragile giant.',
      'Per node: L40S, 32 cores, dual PSUs, NIC + transceiver.',
      'The template multiplies ×4 — keep each node lean but complete.'
    ]
  },
  {
    level: 30, title: 'Genomics HPC Grid', client: 'Helix Genomics', industry: 'Biotech',
    budget: 420000, req: { nodes: 4, tflops: 624, minCores: 64, ram: 256, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true, dualCpu: true },
    focus: 'clustering-rdma', newConcept: null,
    brief: 'A genomics pipeline needs heavy CPU (dual-socket, 64 cores) for assembly AND an A100 per node for alignment, across 4 RDMA-linked nodes.',
    tutorial: [
      'Hybrid HPC: dual CPUs for sequence assembly, GPU for alignment.',
      'Each node: two CPUs + two heatsinks, an A100, NIC + optics.',
      'Balance the heavy CPU and GPU power draw against your PSUs.'
    ]
  },
  {
    level: 31, title: 'Liquid-Cooled H200 Cluster', client: 'Inferno Compute', industry: 'AI',
    budget: 720000, req: { nodes: 4, tflops: 1979, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true, needsLiquidCooling: true, redundantPower: true },
    focus: 'cooling-liquid', newConcept: null,
    brief: 'An H200 cluster runs far too hot for air. Every node needs D2C liquid cooling, redundant power and InfiniBand. Four nodes of cutting-edge density.',
    tutorial: [
      'H200 nodes demand liquid cooling — air simply can\'t keep up.',
      'Per node: D2C cold plate, redundant PSUs, NIC + transceiver.',
      'These are premium nodes; budget reflects 4× the cost.'
    ]
  },
  {
    level: 32, title: 'Satellite Imagery Grid', client: 'Orbital Imaging', industry: 'Space',
    budget: 520000, req: { nodes: 3, tflops: 182, ram: 256, storage: 120, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true },
    focus: 'storage', newConcept: null,
    brief: 'Satellite imagery is enormous: 120TB per node, GPUs to process it, RAID for safety and a fabric to move it. Storage and compute in equal measure.',
    tutorial: [
      'Reach 120TB per node with the densest NVMe drives behind RAID.',
      'Add GPUs for image processing and a NIC + optics for the grid.',
      'Three such nodes — the per-node disk cost dominates.'
    ]
  },
  {
    level: 33, title: 'Exchange Failover Pair', client: 'TradeMatrix Exchange', industry: 'Finance',
    budget: 260000, req: { nodes: 2, minCores: 64, ram: 256, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true, redundantPower: true, dualCpu: true },
    focus: 'redundancy', newConcept: null,
    brief: 'An active/standby matching engine: two maxed-reliability nodes. Dual CPU, RAID, N+1 power and the lowest-latency NIC available. Everything redundant.',
    tutorial: [
      'Failover pairs mirror each other — both nodes are fully specced.',
      'Combine every reliability feature: dual CPU, RAID, dual PSU.',
      'Use the fastest NIC for microsecond matching latency.'
    ]
  },
  {
    level: 34, title: 'Multi-Tenant GPU Cloud', client: 'RentAGPU', industry: 'Cloud',
    budget: 820000, req: { nodes: 5, tflops: 1513, minCores: 32, ram: 256, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true },
    focus: 'tco', newConcept: null,
    brief: 'A 5-node H100 rental cloud. Each node is fully specced for paying tenants: H100, big RAM, redundant power, fast NIC. Per-node cost discipline matters ×5.',
    tutorial: [
      'Tenants expect reliability — redundant power on every node.',
      'Each node: H100, 256GB RAM, NIC + optics, dual PSUs.',
      'Five nodes multiply every choice — trim waste relentlessly.'
    ]
  },
  {
    level: 35, title: 'Packet-Processing Spine', client: 'CoreLink', industry: 'Telecom',
    budget: 200000, req: { nodes: 2, minCores: 56, ram: 128, storage: 8, isCluster: true, needsNic: true, needsTransceiver: true, dualCpu: true },
    focus: 'nic', newConcept: null,
    brief: 'A network spine processes packets at line rate: dual Intel Xeons and high-speed NICs with optics. Networking-first, GPU-free design.',
    tutorial: [
      'Packet processing is CPU + NIC bound — no GPU needed.',
      'Dual Xeons (56 cores) on an Intel board, two heatsinks.',
      'High-bandwidth NIC + transceiver per node carry the traffic.'
    ]
  },
  {
    level: 36, title: 'Disaster Recovery Mirror', client: 'Continuum', industry: 'Enterprise IT',
    budget: 360000, req: { nodes: 3, tflops: 91, minCores: 32, ram: 128, storage: 60, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true, redundantPower: true },
    focus: 'redundancy', newConcept: null,
    brief: 'A disaster-recovery site mirrors production in another region: storage-replicated, redundant everything, with a GPU for analytics. If production dies, this takes over.',
    tutorial: [
      'DR mirrors must be as robust as production — redundancy throughout.',
      'Per node: 60TB RAID storage, GPU, dual PSUs, NIC + optics for replication.',
      'Three nodes keep the mirror highly available.'
    ]
  },

  // ----------------------------- ACT IV -------------------------------------
  {
    level: 37, title: '8-GPU Monster Node', client: 'Goliath AI', industry: 'AI',
    budget: 360000, req: { tflops: 12104, ram: 256, storage: 15 },
    focus: 'pcie-lanes', newConcept: null,
    brief: 'A single 4U packed with EIGHT H100s — over 12,000 TFLOPS in one box. Mind the PCIe slots (you need an 8-GPU chassis), the colossal power draw, and every GPU cable.',
    tutorial: [
      'Eight H100s need eight PCIe slots — only the 4U/5U chassis qualifies.',
      'Eight GPUs at 350W each is 2800W before the CPU; you\'ll need multiple big PSUs.',
      'Every one of those eight GPUs needs its own power cable.'
    ]
  },
  {
    level: 38, title: 'Sovereign AI Supercluster', client: 'National AI Mission', industry: 'Government',
    budget: 5000000, req: { nodes: 8, tflops: 12104, storage: 30, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true, needsLiquidCooling: true, dualCpu: true },
    focus: 'clustering-rdma', newConcept: null,
    brief: 'A nation\'s flagship: 8 nodes × 8 H100, liquid-cooled, dual-CPU, redundant power, full InfiniBand fabric. Every constraint you\'ve learned, at once, at scale.',
    tutorial: [
      'This is the full stack: 8 GPUs/node, dual CPU, liquid, redundancy, fabric.',
      'Each node is a small fortune — and it multiplies ×8.',
      'Verify slots, power, cooling and cabling all simultaneously.'
    ]
  },
  {
    level: 39, title: 'Cost-Optimized Scale-Out', client: 'ThriftCloud', industry: 'Cloud',
    budget: 250000, req: { nodes: 6, tflops: 91, minCores: 32, ram: 128, storage: 8, isCluster: true, needsNic: true, needsTransceiver: true },
    focus: 'tco', newConcept: null,
    brief: 'Six modest nodes with ruthless cost optimization. The cheapest VALID node, multiplied by six, must fit the budget. Value-engineer every line item.',
    tutorial: [
      'Find the minimum node that meets every requirement — then ×6.',
      'Cheaper CPU, single PSU, one L40S, basic NIC + optics.',
      'A $1,000 per-node saving is $6,000 here. Hunt for it.'
    ]
  },
  {
    level: 40, title: 'Smart-City Edge Grid', client: 'StreetSense', industry: 'Smart City',
    budget: 180000, req: { nodes: 6, tflops: 30, minCores: 16, ram: 64, storage: 4, isCluster: true, needsNic: true, redundantPower: true },
    focus: 'nic', newConcept: null,
    brief: 'A citywide edge grid: six small, redundant, networked nodes with L4 GPUs. Short copper links between cabinets mean a NIC — but no long-haul optics needed.',
    tutorial: [
      'A cluster NIC is required, but same-cabinet copper means no transceiver this time.',
      'Keep each node tiny: L4 GPU, 16 cores, dual PSUs for unmanned reliability.',
      'Six nodes — compactness and cost matter most.'
    ]
  },
  {
    level: 41, title: 'Trillion-Edge Graph DB', client: 'Webgraph', industry: 'Search',
    budget: 130000, req: { nodes: 2, minCores: 64, ram: 1024, storage: 15, isCluster: true, needsNic: true, needsTransceiver: true, dualCpu: true },
    focus: 'memory', newConcept: null,
    brief: 'A graph database holds the whole graph in RAM — 1TB (1024GB) per node. Max out high-density DIMMs and use dual CPUs for the extra memory channels.',
    tutorial: [
      'Graph traversal is memory-bound — 1TB of RAM per node is the headline spec.',
      'Dual CPUs unlock more memory channels and bandwidth.',
      'Reach 1024GB with the highest-density modules.'
    ]
  },
  {
    level: 42, title: 'Petabyte Lakehouse', client: 'DataOcean', industry: 'Analytics',
    budget: 600000, req: { nodes: 5, storage: 120, minCores: 32, ram: 256, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true, redundantPower: true },
    focus: 'storage', newConcept: null,
    brief: 'A data lakehouse: 5 nodes × 120TB = 600TB of analytics storage. Dense NVMe, RAID, redundant power and a replication fabric across all nodes.',
    tutorial: [
      'Maximize density: the biggest drives minimize bay count toward 120TB.',
      'RAID + redundant power keep the lakehouse durable and online.',
      'NIC + optics replicate across the five nodes.'
    ]
  },
  {
    level: 43, title: 'Mixed-Precision Foundry', client: 'Cortex Foundry', industry: 'AI',
    budget: 900000, req: { nodes: 4, tflops: 9078, storage: 15, ram: 256, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true, needsLiquidCooling: true },
    focus: 'gpu', newConcept: null,
    brief: 'A model foundry: 4 nodes, each with SIX H100s (~9,000 TFLOPS/node), liquid-cooled, redundant, fully fabric-connected. Dense compute meets every constraint.',
    tutorial: [
      'Six H100s per node is huge compute — and huge heat and power.',
      'Liquid cooling and big redundant PSUs are mandatory at this density.',
      'Confirm the chassis has enough PCIe slots for six GPUs plus a NIC.'
    ]
  },
  {
    level: 44, title: '99.99% SaaS Tier', client: 'Helpdesk Hero', industry: 'SaaS',
    budget: 300000, req: { nodes: 6, tflops: 91, minCores: 32, ram: 128, storage: 8, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true, needsRaid: true },
    focus: 'redundancy', newConcept: null,
    brief: 'A customer-facing SaaS promising 99.99% uptime: every one of six nodes needs redundant power AND RAID, plus a GPU for AI features and full fabric.',
    tutorial: [
      'Four nines means redundancy everywhere — power and storage both.',
      'Per node: L40S, RAID array, dual PSUs, NIC + optics.',
      'Replicated across six nodes for true high availability.'
    ]
  },
  {
    level: 45, title: 'Hyperscale Inference Fleet', client: 'Nimbus Search', industry: 'Search',
    budget: 1200000, req: { nodes: 10, tflops: 91, minCores: 32, ram: 128, storage: 8, isCluster: true, needsNic: true, needsTransceiver: true, redundantPower: true },
    focus: 'tco', newConcept: null,
    brief: 'A 10-node inference fleet. At this scale, per-node discipline compounds enormously — a small saving becomes a large one ×10. Lean, complete, redundant nodes.',
    tutorial: [
      'Ten nodes: every per-node dollar is multiplied tenfold.',
      'Build the leanest node that still meets the GPU, power and fabric specs.',
      'Redundant power stays mandatory even while optimizing cost.'
    ]
  },
  {
    level: 46, title: 'Quantum Control Cluster', client: 'QuModal', industry: 'Research',
    budget: 520000, req: { nodes: 3, tflops: 1979, minCores: 64, ram: 512, storage: 30, isCluster: true, needsNic: true, needsTransceiver: true, needsLiquidCooling: true, redundantPower: true, dualCpu: true },
    focus: 'cooling-liquid', newConcept: null,
    brief: 'Control nodes for a quantum rig: H200 for simulation, 512GB RAM, dual CPU, liquid cooling, redundant power and fabric. Nearly every constraint at once, across 3 nodes.',
    tutorial: [
      'This build exercises everything: liquid, dual CPU, big RAM, redundancy, fabric.',
      'Per node: H200 (liquid-cooled), two CPUs + two cold plates, dual PSUs.',
      'Methodically tick off each requirement before validating.'
    ]
  },
  {
    level: 47, title: 'Edge-to-Core Video Pipeline', client: 'VisionStream', industry: 'Media',
    budget: 700000, req: { nodes: 8, tflops: 182, minCores: 32, ram: 256, storage: 60, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true, redundantPower: true },
    focus: 'storage', newConcept: null,
    brief: 'An 8-node video pipeline: ingest, transcode on GPUs, store 60TB with RAID, all redundant and fabric-linked. Balance compute and storage at scale.',
    tutorial: [
      'Each node both computes (2 GPUs) and stores (60TB RAID).',
      'Redundant power and a fabric NIC keep the pipeline flowing.',
      'Eight balanced nodes — verify every subsystem per node.'
    ]
  },
  {
    level: 48, title: 'Regulated Banking Core', client: 'Sterling Trust', industry: 'Banking',
    budget: 600000, req: { nodes: 4, minCores: 64, ram: 512, storage: 60, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true, redundantPower: true, dualCpu: true },
    focus: 'redundancy', newConcept: null,
    brief: 'A regulated banking core with zero tolerance for failure: dual CPU, 512GB RAM, 60TB RAID, N+1 power and redundant fabric — across 4 mirrored nodes.',
    tutorial: [
      'Regulators demand provable resilience — redundancy on every axis.',
      'Per node: dual CPU + dual heatsink, 512GB RAM, RAID, dual PSUs, NIC + optics.',
      'No GPU needed — this is a reliability and capacity build.'
    ]
  },
  {
    level: 49, title: 'Frontier Model Megacluster', client: 'Hyperion Labs', industry: 'AI',
    budget: 8000000, req: { nodes: 16, tflops: 9078, storage: 30, ram: 512, isCluster: true, needsNic: true, needsTransceiver: true, needsLiquidCooling: true, redundantPower: true, dualCpu: true },
    focus: 'clustering-rdma', newConcept: null,
    brief: 'A 16-node frontier-model cluster: six GPUs per node, liquid-cooled, dual CPU, redundant power and full InfiniBand. This is the big leagues of AI infrastructure.',
    tutorial: [
      'Sixteen nodes of six liquid-cooled H100s each — design the template with care.',
      'Every reliability and cooling feature applies simultaneously.',
      'The per-node spec multiplies ×16; precision pays off massively.'
    ]
  },
  {
    level: 50, title: 'The Netweb Flagship', client: 'Netweb Internal', industry: 'Capstone',
    budget: 12000000, req: { nodes: 16, tflops: 12104, minCores: 64, ram: 1024, storage: 60, isCluster: true, needsNic: true, needsTransceiver: true, needsRaid: true, needsLiquidCooling: true, redundantPower: true, dualCpu: true },
    focus: 'server-basics', newConcept: null,
    brief: 'The ultimate build. 16 nodes, each with EIGHT H100s, 1TB RAM, dual CPU, RAID, liquid cooling, redundant power and a full optical fabric. Prove you have mastered every component and every process.',
    tutorial: [
      'The capstone touches everything you\'ve learned across 49 levels.',
      'Per node: 8 H100s (liquid), dual CPU, 1TB RAM, RAID, redundant power, NIC + optics.',
      'Get one node perfect and the ×16 cluster falls into place. Make Netweb proud.'
    ]
  }
];
