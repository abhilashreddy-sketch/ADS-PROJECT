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
// 2. MAIN DEMONSTRATION — RED-BLACK TREE
// ============================================
// CLRS Red-Black invariants:
//   1. Root and shared NIL sentinel are BLACK.
//   2. A RED node can never have a RED child.
//   3. Every root-to-NIL path has equal black-height.
int main() {
    RBTree rb;
    vector<int> ids = {10, 20, 30, 15, 25, 5, 1};

    cout << "=== Red-Black Tree Insertion Trace ===\n";
    for (int id : ids) {
        Property prop;
        prop.id = id;
        prop.name = "Property " + to_string(id);

        auto res = rb.insertWithTrace(prop);
        cout << "Insert " << id << " -> " << res.event
             << " (rot=" << res.rotations << ", recolor=" << res.recolorings << ")\n";
    }

    // Validate all Red-Black properties
    auto before = rb.validate();
    cout << "\nAfter Inserts -> valid=" << (before.valid ? "YES" : "NO")
         << ", height=" << before.height
         << ", blackHeight=" << before.blackHeight << "\n";

    // Delete a node and trigger CLRS delete fix-up if a BLACK node was removed
    auto del = rb.eraseWithTrace(20);
    cout << "Delete 20 -> " << del.event << "\n";

    auto after = rb.validate();
    cout << "After Delete  -> valid=" << (after.valid ? "YES" : "NO")
         << ", height=" << after.height
         << ", blackHeight=" << after.blackHeight << "\n";
    cout << "Total Rotations=" << rb.metrics().rotations
         << ", Total Recolorings=" << rb.metrics().recolorings << "\n";
    return 0;
}
