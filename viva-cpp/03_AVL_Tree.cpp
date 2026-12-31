// ============================================
// 1. HEADER FILES
// ============================================
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>
#include <string>
#include <vector>

using std::cout;
using std::to_string;
using std::vector;

// ============================================
// 2. MAIN DEMONSTRATION — CUSTOM AVL TREE
// ============================================
// An AVL tree maintains |height(left) - height(right)| <= 1
// at EVERY node using LL, RR, LR, and RL rotations.
int main() {
    AVLTree avl;

    // Inserting ascending keys would skew a normal BST into a chain,
    // but AVL automatically performs left/double rotations to stay balanced.
    vector<int> ids = {10, 20, 30, 40, 50, 25};

    cout << "=== AVL Tree Insertion Trace ===\n";
    for (int id : ids) {
        Property prop;
        prop.id = id;
        prop.name = "Property " + to_string(id);

        // insertWithTrace() returns which rotation (if any) occurred
        auto res = avl.insertWithTrace(prop);
        cout << "Insert " << id << " -> " << res.event
             << " | height=" << avl.height() << "\n";
    }

    // Delete a node and verify AVL rebalances correctly
    auto del = avl.eraseWithTrace(40);
    cout << "Delete 40 -> " << del.event << " | height=" << avl.height() << "\n";

    // Run full invariant validator (ordering + heights + balance factors in {-1,0,+1})
    auto validation = avl.validate();
    cout << "\nAVL Valid: " << (validation.valid ? "YES" : "NO") << "\n";
    cout << "Total Rotations: " << avl.metrics().rotations << "\n";
    cout << "Inorder (sorted): ";
    for (const Property& p : avl.inorder()) cout << p.id << " ";
    cout << "\n";
    return 0;
}
