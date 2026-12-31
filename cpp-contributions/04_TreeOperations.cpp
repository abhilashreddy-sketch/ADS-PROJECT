// ============================================
// MEMBER 4: 04_TreeOperations.cpp
// Responsibility: Integrates common traversals,
//   min/max, predecessor/successor, range queries,
//   and ordered ID output across ALL three real
//   tree implementations (NO duplicate trees).
// ============================================

#include "common/tree_interface.hpp"
#include <iostream>
#include <string>
#include <vector>

using std::cout;
using std::string;
using std::vector;

// Shared helper to display ordered property IDs cleanly
void printOrderedIds(const string& label, const vector<Property>& records) {
    cout << "  " << label << ": ";
    for (const Property& p : records) cout << p.id << " ";
    if (records.empty()) cout << "(none)";
    cout << "\n";
}

// Demonstrates identical query behavior on BST, AVL, and Red-Black
static void inspectOneTree(const string& name, const ITree& tree, int queryKey, int lo, int hi) {
    cout << "\n--- " << name << " (size=" << tree.size() << ", height=" << tree.height() << ") ---\n";
    printOrderedIds("Inorder    ", tree.inorder());
    printOrderedIds("Preorder   ", tree.preorder());
    printOrderedIds("Postorder  ", tree.postorder());
    printOrderedIds("Level-Order", tree.levelOrder());
    printOrderedIds("Range [" + std::to_string(lo) + "," + std::to_string(hi) + "]", tree.rangeQuery(lo, hi));

    Property out;
    if (tree.minimum(out)) cout << "  Minimum     : " << out.id << "\n";
    if (tree.maximum(out)) cout << "  Maximum     : " << out.id << "\n";
    if (tree.predecessor(queryKey, out)) cout << "  Predecessor(" << queryKey << "): " << out.id << "\n";
    if (tree.successor(queryKey, out))   cout << "  Successor(" << queryKey << ")  : " << out.id << "\n";
}

void runCommonOperationsDemo(ITree& bst, ITree& avl, ITree& rb) {
    cout << "\n========================================\n";
    cout << "MEMBER 4: INTEGRATED TREE OPERATIONS\n";
    cout << "========================================\n";
    inspectOneTree("BST", bst, 1003, 1002, 1004);
    inspectOneTree("AVL Tree", avl, 1003, 1002, 1004);
    inspectOneTree("Red-Black Tree", rb, 1003, 1002, 1004);
}
