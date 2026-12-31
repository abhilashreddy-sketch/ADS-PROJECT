# PropertyIndex Pro — 5 Team Member C++ Contributions

All five source files share `common/property.hpp`, `common/metrics.hpp`, and `common/tree_interface.hpp`, compile together with zero duplicate symbols, and use **zero STL ordered tree containers** (`std::map` / `std::set`).

| Member | File | Contribution Title | Core Responsibilities | Time Complexity |
|---|---|---|---|---|
| **Member 1** | `01_BST.cpp` | Custom Binary Search Tree | Iterative node/insert/search/delete (leaf, 1-child, 2-child, root), height, min/max, pred/succ, range, traversals, ordering validator | Avg `O(log n)`, Worst `O(n)` |
| **Member 2** | `02_AVL.cpp` | Custom AVL Tree | Height tracking, balance factor, insert/delete, LL/RR/LR/RL rotations, rebalancing, AVL validator | Guaranteed `O(log n)` |
| **Member 3** | `03_RedBlack.cpp` | Custom Red-Black Tree | RED/BLACK coloring, shared black `NIL` sentinel, left/right rotations, insert & delete fix-ups, black-height validator | Guaranteed `O(log n)` |
| **Member 4** | `04_TreeOperations.cpp` | Integrated Tree Operations | Connects inorder, preorder, postorder, queue-based level-order, min/max, pred/succ, and range queries across all three real `ITree` instances | Traversals `O(n)`, Range `O(h + k)` |
| **Member 5** | `05_ValidationBenchmark.cpp` | Validation & Benchmarking | Workload generators (`random`, `sorted`, `reverse`, `duplicates`), differential testing vs sorted vector, `std::chrono::steady_clock` benchmarks, 200k+ stress test, integrated `main()` | Validation `O(n)`, Bench `O(n log n)` balanced |

## Build & Run Commands
### Integrated 5-member build
```powershell
g++ -specs="../cpp-engine/build-win/no-manifest.specs" -std=c++17 -O2 -static -I . `
  01_BST.cpp 02_AVL.cpp 03_RedBlack.cpp 04_TreeOperations.cpp 05_ValidationBenchmark.cpp `
  -o ../cpp-engine/build-win/property_index_team.exe
..\cpp-engine\build-win\property_index_team.exe
```

### Individual member demos
```powershell
g++ -specs="../cpp-engine/build-win/no-manifest.specs" -std=c++17 -O2 -static -I . -DMEMBER1_DEMO 01_BST.cpp -o ../cpp-engine/build-win/m1_demo.exe
g++ -specs="../cpp-engine/build-win/no-manifest.specs" -std=c++17 -O2 -static -I . -DMEMBER2_DEMO 02_AVL.cpp -o ../cpp-engine/build-win/m2_demo.exe
g++ -specs="../cpp-engine/build-win/no-manifest.specs" -std=c++17 -O2 -static -I . -DMEMBER3_DEMO 03_RedBlack.cpp -o ../cpp-engine/build-win/m3_demo.exe
```
