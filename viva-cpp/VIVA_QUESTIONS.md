# PropertyIndex Pro — 32 Viva Questions & Clear Answers

1. **What problem does PropertyIndex Pro solve?**
   It indexes unique property records by Property ID using three custom C++17 search trees (BST, AVL, Red-Black) and compares their real performance on identical workloads.
2. **Why did you NOT use `std::map` or `std::set`?**
   Because the academic goal is implementing BST, AVL, and Red-Black trees from scratch rather than calling a library container.
3. **What is the BST invariant?**
   Every key in a node's left subtree is strictly smaller than the node's key, and every key in its right subtree is strictly larger.
4. **Why can an ordinary BST become skewed?**
   Inserting sorted or reverse-sorted keys always appends to one side, creating a linked-list-like chain of height `n`.
5. **How did you prevent stack overflow on 200,000 sorted keys in BST?**
   By implementing BST `insert`, `search`, `erase`, `height`, traversals, destructor, and `validate` **iteratively** using explicit stacks/queues.
6. **How does BST deletion handle a node with two children?**
   It finds the inorder successor (minimum of the right subtree), copies its record into the node, and deletes the successor node (which has at most one child).
7. **What is the balance factor in an AVL tree?**
   `balanceFactor = height(leftSubtree) - height(rightSubtree)`. Every node must remain in `{-1, 0, +1}`.
8. **What is the maximum height of an AVL tree with `n` nodes?**
   Approximately `1.44 * log2(n + 2)`. For `n = 200,000`, our measured height was **21**.
9. **Name the four AVL rotation cases.**
   LL (single right), RR (single left), LR (left then right), and RL (right then left).
10. **What is the difference between a single and double rotation?**
    Single rotations (LL, RR) fix outer straight-line imbalances; double rotations (LR, RL) first straighten a zig-zag path and then rotate the unbalanced ancestor.
11. **How many rotations can an AVL insertion trigger?**
    At most 2 (one double rotation or one single rotation), because rebalancing the lowest unbalanced ancestor restores height.
12. **How many rotations can an AVL deletion trigger?**
    Up to `O(log n)` rotations as height reductions propagate upward toward the root.
13. **State the five Red-Black tree invariants.**
    (1) Every node is RED or BLACK; (2) Root is BLACK; (3) Every NIL leaf sentinel is BLACK; (4) No RED node has a RED child; (5) Every root-to-NIL path has the same black-height.
14. **Why use a shared black `NIL` sentinel instead of `nullptr`?**
    It simplifies parent/color checks in rotation and fix-up code because `x->c` and `w->l->c` are always safe to read without null branches.
15. **What is black-height?**
    The number of BLACK nodes along any path from a node (excluding itself) down to any descendant NIL leaf.
16. **What is the worst-case height of a Red-Black tree?**
    At most `2 * log2(n + 1)`. For `n = 200,000` random keys, our measured height was **21** with black-height **11**.
17. **Why are newly inserted Red-Black nodes colored RED?**
    Inserting a RED node never changes black-height; it can only cause a local red-red violation, which is easier to repair.
18. **What happens during Red-Black insert Case 1 (red uncle)?**
    Parent and uncle are recolored BLACK, grandparent becomes RED, and fixing continues from the grandparent upward (no rotation).
19. **When does Red-Black deletion require `deleteFix`?**
    Only when the node actually spliced out of the tree was **BLACK**, because removing a BLACK node reduces black-height along paths through it.
20. **How many rotations can a Red-Black deletion perform?**
    At most **3** rotations in the worst case (`O(1)` rotations), plus `O(log n)` recolorings.
21. **AVL vs Red-Black: which is faster for read-heavy workloads?**
    AVL trees are slightly more strictly balanced (lower or equal height), favoring lookup-heavy workloads.
22. **AVL vs Red-Black: which is preferred for write-heavy workloads?**
    Red-Black trees generally perform fewer rotations during frequent inserts/deletes (which is why `std::map`, Java `TreeMap`, and Linux `CFS` use Red-Black trees).
23. **In our 200,000-key random test, how did rotations compare?**
    AVL performed **139,399** rotations while Red-Black performed **116,391** rotations — both valid with height **21**.
24. **How are duplicate Property IDs handled?**
    Duplicate IDs are rejected safely and counted in `metrics.duplicatesRejected`.
25. **How do you update a property's indexed key safely?**
    By deleting the old key from all three trees and inserting the updated record (preventing stale ordering violations).
26. **What is the difference between a tree range query and a price filter?**
    The trees are keyed by Property ID, so ID `[lo, hi]` is a true pruned tree range query (`O(log n + k)`). Price filtering is an application-level filter over records.
27. **What are predecessor and successor?**
    Predecessor is the largest key strictly smaller than `k`; successor is the smallest key strictly larger than `k`.
28. **Which traversal prints keys in sorted ascending order?**
    **Inorder** traversal (`left -> node -> right`).
29. **Which data structure powers level-order traversal?**
    A FIFO **queue** (`std::queue`) performing breadth-first traversal.
30. **What is differential testing?**
    Maintaining an independent sorted reference vector and verifying after random insert/delete sequences that all three trees match it identically.
31. **Which clock is used for C++ benchmarking?**
    `std::chrono::steady_clock`, which is monotonic and unaffected by system clock adjustments.
32. **How does the Node.js backend talk to C++ safely?**
    It spawns `property_index_cli.exe` via `child_process.spawn` (no shell) passing structured commands on `stdin` and parsing strictly valid JSON from `stdout`.
