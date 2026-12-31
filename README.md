# PropertyIndex Pro — Smart Property Search & Comparative Tree Engine

A complete Advanced Data Structures web application demonstrating and comparing custom C++17 implementations of **Binary Search Tree (BST)**, **AVL Tree**, and **Red-Black Tree** — zero STL ordered tree substitutes (`std::map`, `std::set`).

## Modules Implemented
1. **Overview Dashboard (`/`)** — Preserved dark navy hero (`"Search smarter. Understand the structure."`), live KPI metrics from C++ engine, tree comparison cards, last benchmark summary, and live C++ demo terminal.
2. **Property Management (`/properties`)** — Full CRUD (9 fields), exact ID tree search with comparison counts & path, inclusive ID range query, location/price/bedroom filters, sorting, and detail view.
3. **Interactive Tree Visualizers (`/bst`, `/avl`, `/rb`)** — Live SVG rendering of actual C++ engine tree state with Insert / Search / Delete / Reset, step-by-step path animation, before/after structure comparison, AVL balance factors (`bf`), Red-Black node colors, traversals, min/max/pred/succ, and live invariant checks.
4. **Tree Comparison (`/comparison`)** — Real Recharts bar charts, full metrics table, and asymptotic complexity reference.
5. **Benchmark Laboratory (`/benchmark`)** — Reproducible C++ `std::chrono::steady_clock` benchmarks (`random`, `sorted`, `reverse`, `duplicates`; up to `200,000+` keys; fixed seed; repeated trials).
6. **Documentation (`/docs`)** — Architecture, algorithms, REST API reference, and viva package pointer.
7. **Separate Viva C++ Package (`viva-cpp/`)** — `01_property_structure.cpp` through `09_main_demo.cpp`, `README_VIVA.md`, `ALGORITHM_FLOWCHARTS.md`, and `VIVA_QUESTIONS.md` (32 Q&As).

## Exact Run Commands

### Backend (Express + C++17 CLI on port `5000`)
```powershell
cd "c:\Users\Abhilash reddy\Downloads\PropertyIndex_Project\PropertyIndex\backend"
npm install
npm start
```
Endpoints: `http://localhost:5000/api/health`, `/api/properties`, `/api/trees`, `/api/validation`, `/api/benchmark/run`.

### Frontend (React + Vite + Tailwind + Recharts on port `5173`)
```powershell
cd "c:\Users\Abhilash reddy\Downloads\PropertyIndex_Project\PropertyIndex\frontend"
npm install
npm run dev
```
Open: `http://localhost:5173/`

### Compile & Run C++ Tests (200,000 unique keys)
```powershell
cd "c:\Users\Abhilash reddy\Downloads\PropertyIndex_Project\PropertyIndex\cpp-engine"
g++ -specs="build-win/no-manifest.specs" -std=c++17 -O2 -static -I include src/main.cpp -o build-win/property_index.exe
g++ -specs="build-win/no-manifest.specs" -std=c++17 -O2 -static -I include src/json_engine.cpp -o build-win/property_index_cli.exe
g++ -specs="build-win/no-manifest.specs" -std=c++17 -O2 -static -I include tests/full_tests.cpp -o build-win/full_tests.exe
.\build-win\full_tests.exe
```

## Notes & Platform Limitations
- On Windows with WinLibs MinGW installed under a username containing a space, `cpp-engine/build-win/no-manifest.specs` is passed locally to avoid `ld.exe` failing on `default-manifest.o`.
- On `sorted` and `reverse` workloads exceeding `25,000` keys, ordinary BST benchmarking is intentionally skipped in the UI benchmark endpoint to avoid multi-minute `O(n²)` waits; AVL and Red-Black still execute the full dataset.
