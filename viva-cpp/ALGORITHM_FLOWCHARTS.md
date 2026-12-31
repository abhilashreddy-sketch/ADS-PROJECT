# Algorithm Flowcharts — PropertyIndex Pro

## 1. BST Insertion (Iterative)
```text
Start(key)
  -> If root == nullptr: root = new Node(key); return true
  -> cur = root
  -> While cur != nullptr:
       comparisons++
       If key == cur.id: reject duplicate; return false
       parent = cur
       cur = (key < cur.id) ? cur.left : cur.right
  -> Attach new Node(key) as left or right child of parent
  -> Return true
```

## 2. AVL Rebalancing Cases
```text
bf = height(left) - height(right)
If bf > +1:
  - left.bf >= 0  ==> LL Case ==> RightRotate(node)
  - left.bf <  0  ==> LR Case ==> LeftRotate(node.left), then RightRotate(node)
If bf < -1:
  - right.bf <= 0 ==> RR Case ==> LeftRotate(node)
  - right.bf >  0 ==> RL Case ==> RightRotate(node.right), then LeftRotate(node)
```

## 3. Red-Black Insertion Fix-Up (CLRS)
```text
Insert new node z colored RED.
While z.parent is RED:
  - Let u = uncle of z.
  - Case 1 (u is RED):
      Recolor parent = BLACK, uncle = BLACK, grandparent = RED
      Move z = grandparent
  - Case 2 (u is BLACK, z is inner child):
      Rotate z.parent toward z to convert to Case 3
  - Case 3 (u is BLACK, z is outer child):
      Recolor parent = BLACK, grandparent = RED
      Rotate grandparent away from z
Set root.color = BLACK
```

## 4. Red-Black Deletion Fix-Up (CLRS)
```text
If removed/spliced node y was BLACK, node x carries an extra black.
While x != root and x is BLACK:
  - Case 1 (sibling w is RED): recolor w=BLACK, parent=RED, rotate parent, update w
  - Case 2 (w and both children BLACK): recolor w=RED, move x=parent
  - Case 3 (w's far child BLACK, near child RED): recolor + rotate w, update w
  - Case 4 (w's far child RED): copy parent color to w, parent=BLACK, far=BLACK, rotate parent, x=root
Set x.color = BLACK
```
