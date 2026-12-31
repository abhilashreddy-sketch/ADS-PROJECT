# PropertyIndex Pro — Simple Line-by-Line Viva Guide

## Why we use explicit `using` declarations
Instead of writing `std::cout` and `std::vector` everywhere — and instead of dangerous `using namespace std;` in headers — each `.cpp` file writes:
```cpp
using std::cout;
using std::string;
using std::vector;
```
This keeps the code clean, readable, and safe from name collisions.

## Key lines to explain to your lecturer

### 1. Creating a node (`BST::insertWithTrace`)
```cpp
Node* newNode = new Node(p);
```
- **What:** Allocates a new tree node on the heap holding the `Property`.
- **Why:** Nodes must survive after the `insert` function returns.
- **If removed:** Nothing gets added to the tree.

### 2. Choosing left vs. right (`BST::insertWithTrace`)
```cpp
cur = (p.id < cur->p.id) ? cur->l : cur->r;
```
- **What:** Moves left for smaller IDs, right for larger IDs.
- **Why:** Maintains the BST ordering invariant.

### 3. AVL Right Rotation (`LL` case)
```cpp
Node* x = y->l;   // x becomes the new subtree root
Node* t2 = x->r;  // save x's right subtree so we don't lose it
x->r = y;         // y becomes right child of x
y->l = t2;        // reattach t2 as left child of y
update(y);        // update LOWER node height first!
update(x);        // then update NEW root height
```
- **Why `update(y)` before `update(x)`?** Because `x`'s height depends on `y`'s updated height.

### 4. Red-Black NIL Sentinel (`RBTree::RBTree`)
```cpp
nil = new Node(Property{}, BLACK, nullptr);
nil->l = nil->r = nil->parent = nil;
root = nil;
```
- **What:** One shared dummy BLACK node represents all missing children.
- **Why:** Safely lets `fixInsert` / `fixDelete` read `node->c` without crashing on `nullptr`.

### 5. Clean memory cleanup (`destroyIterative`)
Every tree uses an iterative destructor that deletes every heap-allocated `Node` (and `nil` in `RBTree`) so there are zero memory leaks and zero stack overflows even at 200,000 skewed nodes.
