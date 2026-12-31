// ============================================
// 1. HEADER FILES
// ============================================
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>
#include <vector>

using std::cout;
using std::vector;

// ============================================
// 2. MAIN DEMONSTRATION — INVARIANT VALIDATION
// ============================================
int main() {
    BST bst;
    AVLTree avl;
    RBTree rb;

    vector<int> ids = {40, 20, 60, 10, 30, 50, 70, 25};
    for (int id : ids) {
        Property p;
        p.id = id;
        bst.insert(p);
        avl.insert(p);
        rb.insert(p);
    }

    // Run validators for all three custom trees
    vector<ValidationResult> reports = {bst.validate(), avl.validate(), rb.validate()};
    cout << "=== Automated Invariant Validation ===\n";
    for (const ValidationResult& r : reports) {
        cout << "\n" << r.treeType
             << " | valid=" << (r.valid ? "YES" : "NO")
             << " | nodes=" << r.nodeCount
             << " | height=" << r.height;
        if (r.blackHeight >= 0) cout << " | blackHeight=" << r.blackHeight;
        cout << "\n";
        for (const auto& check : r.checks) {
            cout << "  [OK] " << check << "\n";
        }
    }
    return 0;
}
