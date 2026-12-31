# Implementation plan
1. Compile and demonstrate the current custom tree engine.
2. Add validators: strict BST bounds; AVL balance and stored-height consistency; Red-Black root black, no red-red edge, equal black-height, and ordering.
3. Add missing operation parity to AVL and Red-Black: min/max, predecessor/successor, range and queue-based level order.
4. Add sorted, reverse, seeded random and duplicate-heavy workload generators.
5. Cross-check every tree against `std::set<int>` or a sorted vector used only as a reference oracle, never as the assessed tree implementation.
6. Run invariant checks after each update in correctness mode.
7. Run performance mode at increasing N, including >=200,000 unique keys; report machine/compiler, seed, height, comparisons, rotations and timings.
8. Add tree snapshot JSON for frontend visualization and benchmark charts.
