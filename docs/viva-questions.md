# Viva questions

**Why use property ID as key?** It is unique and stable; price or location can change.

**What is a BST?** A binary tree where keys in the left subtree are smaller and keys in the right subtree are larger.

**Why can BST be slow?** Sorted insertion can make it skewed, producing height N and O(N) search.

**What is AVL?** A self-balancing BST that maintains balance factor -1, 0 or 1 at each node.

**Name AVL rotations.** LL, RR, LR and RL; single right/left rotations and double rotations.

**What is a Red-Black tree?** A BST with colour invariants that bound height to O(log N).

**Why compare all three?** To observe how balancing policies affect height, comparisons, rotations and operation time under different insertion orders.

**Why level-order uses a queue?** A queue processes nodes breadth-first, visiting each level from left to right.

**What is range query?** Return keys between inclusive lower and upper bounds while pruning subtrees that cannot contain answers.
