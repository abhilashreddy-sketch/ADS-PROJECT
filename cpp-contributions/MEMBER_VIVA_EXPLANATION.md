# PropertyIndex Pro — Member-by-Member Viva Questions & Answers

## Member 1 — `01_BST.cpp` (Binary Search Tree)
1. **Why is your BST implemented iteratively instead of recursively?**
   So that inserting or deleting 200,000 sorted keys (a skewed chain) never overflows the call stack.
2. **How do you handle duplicate Property IDs?**
   When `property.id == current->data.id`, `insert` increments `duplicatesRejected` and returns `false`.
3. **Explain the three BST deletion cases.**
   Leaf (unlink & delete), one child (link parent directly to child), two children (copy inorder successor from right subtree and delete the successor).
4. **Why does a BST degrade to `O(n)` on sorted input?**
   Every new key is larger than the previous one, so all nodes attach to `right`, forming a linked list.
5. **How does `destroyIterative` prevent memory leaks?**
   It uses an explicit `std::vector<Node*>` stack to delete every heap-allocated node safely without recursion.

## Member 2 — `02_AVL.cpp` (AVL Tree)
1. **What is the AVL balance factor?**
   `height(left) - height(right)`. Every node must stay in `{-1, 0, +1}`.
2. **Name the four AVL rotation cases.**
   LL (right rotate), RR (left rotate), LR (left rotate child, then right rotate parent), RL (right rotate child, then left rotate parent).
3. **Why must `updateHeight(y)` run before `updateHeight(x)` in `rotateRight(y)`?**
   After rotation, `y` is a child of `x`, so `x`'s height depends on `y`'s newly updated height.
4. **How does your AVL validator check correctness?**
   It verifies strict BST ordering, confirms every stored `ht` matches recomputed height, and ensures balance factor is in `{-1, 0, +1}`.
5. **When is AVL preferred over Red-Black?**
   For read-heavy workloads where slightly stricter height balance minimizes lookup depth.

## Member 3 — `03_RedBlack.cpp` (Red-Black Tree)
1. **Why use a shared black `NIL` sentinel?**
   Every missing child points to one valid BLACK node, avoiding `nullptr` crashes during `fixInsert` / `fixDelete`.
2. **State the Red-Black invariants.**
   Root & NIL are BLACK, no RED node has a RED child, and every root-to-NIL path has identical black-height.
3. **Why are newly inserted nodes colored RED?**
   Inserting RED preserves black-height immediately and can only create a local red-red violation.
4. **When is `fixDelete` executed?**
   Only when the spliced-out node was BLACK, because removing a BLACK node reduces black-height along paths through it.
5. **Why does `std::map` use Red-Black instead of AVL?**
   Red-Black performs at most 2 rotations on insert and 3 on delete, making frequent updates faster on average.

## Member 4 — `04_TreeOperations.cpp` (Integrated Operations)
1. **How does Member 4 avoid duplicating tree code?**
   By operating through the shared abstract interface `ITree` defined in `common/tree_interface.hpp`.
2. **Which traversal prints keys in sorted order?**
   Inorder traversal (`left -> node -> right`).
3. **Which data structure powers level-order traversal?**
   A FIFO queue (`std::queue`) performing breadth-first search.
4. **How do predecessor and successor work if the key isn't present?**
   They track the last visited ancestor smaller (`predecessor`) or larger (`successor`) than the target key during the walk.
5. **Why is ID range query faster than scanning every record?**
   It prunes entire left subtrees below `lo` and right subtrees above `hi`, achieving `O(h + k)`.

## Member 5 — `05_ValidationBenchmark.cpp` (Validation & Benchmarking)
1. **What is differential testing?**
   Running identical random insert/delete sequences on all three trees and a sorted `std::vector` reference, then asserting exact parity.
2. **Which clock do you use for benchmarking and why?**
   `std::chrono::steady_clock`, because it is monotonic and unaffected by OS wall-clock changes.
3. **Why use a fixed random seed (`42`)?**
   So benchmarks are reproducible and every tree is tested on the exact same dataset.
4. **What are the four workloads tested?**
   `random`, `sorted`, `reverse`, and `duplicates`.
5. **How did all three trees perform on 200,000 random unique keys?**
   See live output below from `property_index_team.exe` — BST had roughly 2× the height of AVL and Red-Black (`41` vs `21`), while all three passed invariant checks.
