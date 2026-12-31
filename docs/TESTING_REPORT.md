# PropertyIndex Pro — Testing & Benchmark Report

Date: 2026-12-31

## 1. Automated C++17 Test Suite (`cpp-engine/tests/full_tests.cpp`)
Compiled with `g++ -std=c++17 -O2 -static` (via local `build-win/no-manifest.specs`).

Command:
```powershell
.\cpp-engine\build-win\full_tests.exe
```

Actual Output:
```text
[PASS] BST edge cases, traversals, range & invariant checks
[PASS] AVL edge cases, traversals, range & invariant checks
[PASS] Red-Black edge cases, traversals, range & invariant checks
[PASS] AVL LL/RR/LR/RL rotation cases
[PASS] Randomized differential test vs sorted reference (600 ops)
[PASS] 200,000 unique random keys stress test:
  BST: height=41, insert=890.803 ms, valid=1
  AVL: height=21, insert=1011.24 ms, rotations=139399, valid=1
  RB : height=21, blackHeight=11, insert=829.772 ms, rotations=116391, valid=1

ALL TESTS PASSED (938 assertions)
```

## 2. Coverage Summary
- Empty tree, single node, duplicate rejection
- Search hit & search miss
- Delete leaf, one-child, two-child (inorder successor), and root
- Minimum, maximum, predecessor, successor
- Inclusive range query `[lo, hi]`
- Inorder, preorder, postorder, queue-based level-order traversals
- AVL LL, RR, LR, RL rotations + stored-height & balance-factor validation
- Red-Black insertion fix-up, deletion fix-up, NIL sentinel, black-height validation
- Differential testing against sorted reference (`600` random insert/delete ops)
- `200,000` unique random keys stress test + full invariant validation
