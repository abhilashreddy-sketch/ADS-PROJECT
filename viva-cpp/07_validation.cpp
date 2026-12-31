// 07_validation.cpp — Runs invariant validators on BST, AVL, and Red-Black trees.
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>

int main() {
    BST bst; AVLTree avl; RBTree rb;
    for (int id : {40, 20, 60, 10, 30, 50, 70, 25}) {
        Property p; p.id = id;
        bst.insert(p); avl.insert(p); rb.insert(p);
    }
    for (const auto& v : {bst.validate(), avl.validate(), rb.validate()}) {
        std::cout << v.treeType << ": valid=" << v.valid << ", nodes=" << v.nodeCount
                  << ", height=" << v.height << ", msg=" << v.message << "\n";
        for (const auto& c : v.checks) std::cout << "  - " << c << "\n";
    }
    return 0;
}
