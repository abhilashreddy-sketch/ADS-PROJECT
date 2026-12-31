# PropertyIndex Pro — Viva C++ Package

This folder contains clean, independently runnable C++17 files matching the **exact same** custom `BST`, `AVLTree`, and `RBTree` implementations used by the PropertyIndex Pro web application (`../cpp-engine/include/property_index.hpp`). Zero STL ordered containers (`std::map`, `std::set`) are used.

## Files
- `01_property_structure.cpp` — `Property` record and `Metrics` counter structs.
- `02_bst.cpp` — Custom iterative BST demo (insert, inorder, level-order, range query, validator).
- `03_avl.cpp` — Height-balanced AVL tree demo showing rotations and balance factors.
- `04_red_black.cpp` — CLRS Red-Black tree demo showing black-height, insertion/deletion fix-ups.
- `05_rotations.cpp` — Dedicated LL, RR, LR, and RL rotation showcase.
- `06_traversals.cpp` — Inorder, preorder, postorder, and queue-based level-order traversals.
- `07_validation.cpp` — Invariant validators for all three trees.
- `08_benchmark.cpp` — Fair `std::chrono::steady_clock` benchmark (50,000 random keys, fixed seed 42).
- `09_main_demo.cpp` — Complete walkthrough comparing sorted input on BST vs AVL vs Red-Black.
- `ALGORITHM_FLOWCHARTS.md` — Visual ASCII/Mermaid flowcharts for insert, delete, and rotations.
- `VIVA_QUESTIONS.md` — 32 likely Advanced Data Structures viva questions with concise answers.

## How to Compile Any Viva File
On Linux/macOS:
```bash
g++ -std=c++17 -O2 viva-cpp/09_main_demo.cpp -o demo && ./demo
```
On Windows with this project's MinGW spec workaround:
```powershell
g++ -specs="cpp-engine/build-win/no-manifest.specs" -std=c++17 -O2 -static viva-cpp/09_main_demo.cpp -o cpp-engine/build-win/viva_demo.exe
.\cpp-engine\build-win\viva_demo.exe
```
