# PropertyIndex Pro — Function-by-Function Code Explanation

## 1. BST (`class BST`)
| Function | Purpose | Complexity | Viva Tip |
|---|---|---|---|
| `insert(p)` / `insertWithTrace(p)` | Walks iteratively from `root`, rejects duplicates, attaches new leaf node. | Avg `O(log n)`, Worst `O(n)` | Iterative so 200k sorted keys never stack-overflow. |
| `search(id, out)` / `searchWithTrace(id)` | Moves left if `id < cur.id`, right if `id > cur.id`; records visited path. | Avg `O(log n)`, Worst `O(n)` | Exact match stops immediately and increments `comparisons`. |
| `erase(id)` / `eraseWithTrace(id)` | Handles leaf, 1-child, and 2-child (replaces with inorder successor). | Avg `O(log n)`, Worst `O(n)` | Explain why inorder successor preserves BST ordering. |
| `minimum()` / `maximum()` | Walks all the way left (min) or right (max). | `O(h)` | Empty tree returns `false` safely. |
| `predecessor(id)` / `successor(id)` | Tracks last ancestor smaller/larger than `id` during walk. | `O(h)` | Works even when `id` itself is not in the tree. |
| `rangeQuery(lo, hi)` | Prunes subtrees outside `[lo, hi]` and returns matching records sorted. | `O(h + k)` | True tree range query on Property ID (primary key). |
| `inorder/preorder/postorder` | Iterative stack-based depth-first traversals. | `O(n)` | Inorder always produces sorted ascending Property IDs. |
| `levelOrder()` | Queue-based BFS traversal (`std::queue`). | `O(n)` | Shows the exact shape of the tree level by level. |
| `validate()` | Checks strict `left < node < right`, no duplicates, exact node count. | `O(n)` | Proves tree integrity after updates. |

## 2. AVL Tree (`class AVLTree`)
- Same public API as `BST`, plus stored `ht` (height) per node and:
  - `getHeight()` / `ht(n)`: returns `0` for `nullptr`, else `n->ht`.
  - `bf(n)`: `ht(left) - ht(right)`, guaranteed in `{-1, 0, +1}`.
  - `rightRotate(y)` / `leftRotate(x)`: `O(1)` pointer rewiring + height refresh.
  - `rebalance(n)`: handles **LL**, **LR**, **RR**, **RL** cases after every insert and delete.

## 3. Red-Black Tree (`class RBTree`)
- Shared black `NIL` sentinel (`nil->l = nil->r = nil->parent = nil`).
- `insertFix(z)`: resolves red-red violations (Case 1 recolor; Cases 2–3 rotate + recolor); forces `root` BLACK.
- `deleteFix(x)`: resolves double-black deficiency when a BLACK node is spliced out (4 CLRS cases).
- `validate()`: checks BST ordering, root & NIL BLACK, no red-red parent-child, equal black-height on every path.
