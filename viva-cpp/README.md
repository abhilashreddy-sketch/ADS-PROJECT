# C++ Viva Code Pack

The complete custom implementations are in `../cpp-engine/include/property_index.hpp` and the runnable demonstration is `../cpp-engine/src/main.cpp`.

## What to open when the lecturer asks
- **Property record:** `Property` structure near the top of `property_index.hpp`.
- **BST insertion/search/deletion:** `class BST`.
- **AVL balancing:** `class AVLTree`, especially `balance`, `leftRotate`, `rightRotate`, and `rebalance`.
- **Red-Black balancing:** `class RBTree`, especially `insertFix`, `deleteFix`, rotations and `transplant`.
- **Queue-based level order:** `BST::levelOrder()`.
- **Live demo:** `main.cpp`.

## Viva explanation
A BST orders keys so smaller IDs go left and larger IDs go right. Its height can become N for sorted input. AVL stores node heights and keeps each balance factor in {-1,0,1}; it uses rotations after insertions and deletions. A Red-Black tree uses node colours and recolouring/rotations to keep height logarithmic with looser balancing than AVL.

## Complexity
- BST search/insert/delete: O(h), worst-case O(N).
- AVL and Red-Black search/insert/delete: O(log N) worst-case.
- Inorder/level-order traversal: O(N).
- Space: O(N) for nodes; traversal output O(N).

## Important honesty note
This pack includes custom BST, AVL and Red-Black insert/search/delete implementations and a sample demo. Before final academic submission, add and run full invariant validators, predecessor/successor and min/max support for AVL/RB, a complete benchmark workload suite (sorted, reverse, random, duplicate-heavy), and a reproducible 200,000-unique-key test. Do not present unmeasured performance values as results.

## Separate files to present
The `viva-cpp/code/` folder contains a presentation copy of `property_index.hpp` and `main.cpp`. Open `main.cpp` first to demonstrate the program, then open `property_index.hpp` and navigate to the BST, AVL and RBTree classes to explain the implementation. These are copies for convenient presentation; make edits in `cpp-engine/` and recopy them if you change the implementation.
