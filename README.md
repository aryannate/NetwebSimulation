# Netweb AI Architect — Enterprise Presales Simulation

A full, interactive simulation game that teaches you how to build enterprise
servers from bare metal. Play the role of a pre-sales solution architect across
**50 levels**, from a single hospital edge box to a 16-node, liquid-cooled
frontier AI supercluster — learning every component and process along the way.

## Run it

```bash
npm install
npm run dev      # starts Vite on http://localhost:5173
```

Build for production:

```bash
npm run build    # outputs to dist/
npm run preview  # serve the production build
```

## How to play

1. **Read the client brief** — each level is a real-world scenario (healthcare,
   finance, AI, telecom, government…) with performance targets and a budget.
2. **Build the server** by adding compatible parts from the catalog tabs. For
   cluster levels you design **one node template**; its cost is multiplied by
   the node count.
3. **Hit "Validate Architecture."** The skeptic checks compatibility (sockets,
   cooling, PCIe slots, power), cabling, redundancy and cost — and explains
   every problem it finds.
4. **Learn as you go.** A "New Concept Unlocked" lesson pops up when a level
   introduces a new idea, every component has an **ⓘ Learn** button, and the
   full **Knowledge Base** is one click away.

Progress is saved in your browser, and the **Campaign Map** lets you jump to any
unlocked level.

## The four pillars it teaches

| Pillar | Components covered |
|--------|--------------------|
| **Compute** | CPU (cores, TDP), GPU (TFLOPS, VRAM), dual-socket, NUMA |
| **Memory** | DDR5, ECC, capacity, channels |
| **Storage** | SATA vs NVMe, IOPS, capacity tiers, RAID/HBA |
| **Plumbing** | Chassis & rack units, rails, motherboard sockets, cooling (air → liquid), cabling, NICs, optical transceivers, power supplies & N+1 redundancy, PCIe lanes, clustering & RDMA, the boot/BMC process, and TCO |

## Project structure

```
src/
├── App.jsx                 # main orchestrator: builder UI + all modals
├── lib/engine.js           # data-driven metrics + validation ("the skeptic")
├── data/
│   ├── catalog.js          # the component catalog + build categories
│   ├── concepts.js         # the Knowledge Base (every lesson)
│   └── levels.js           # all 50 levels
└── components/
    ├── Modal.jsx           # reusable overlay
    ├── ConceptView.jsx     # renders a single lesson
    ├── KnowledgeBase.jsx   # two-pane topic browser
    ├── WelcomeScreen.jsx   # landing screen
    └── LevelSelect.jsx     # the campaign map
```

### Adding or editing content

- **New level:** append an object to `LEVELS` in `src/data/levels.js`. Only list
  the requirements that matter — `getReq()` fills sensible defaults. Validation
  is fully data-driven, so no code changes are needed.
- **New component:** add it to the relevant category in `src/data/catalog.js`
  with the right attributes (`price`, `tdp`, `socket`, `capacity`, etc.).
- **New lesson:** add an entry to `CONCEPTS` in `src/data/concepts.js` and list
  its id in `CONCEPT_ORDER`.

Built with React + Vite + Tailwind CSS + lucide-react.
