// ============================================
// 1. HEADER FILES
// ============================================
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>
#include <string>
#include <vector>

using std::cout;
using std::string;
using std::vector;

// ============================================
// 2. HELPER FUNCTION
// ============================================
static void printOrder(const string& name, const vector<Property>& list) {
    cout << name << ": ";
    for (const Property& p : list) cout << p.id << " ";
    cout << "\n";
}

// ============================================
// 3. MAIN DEMONSTRATION — ALL 4 TRAVERSALS
// ============================================
int main() {
    AVLTree tree;
    for (int id : {50, 30, 70, 20, 40, 60, 80}) {
        Property p;
        p.id = id;
        tree.insert(p);
    }

    cout << "=== Tree Traversals on {50, 30, 70, 20, 40, 60, 80} ===\n";
    printOrder("Inorder     (L -> Root -> R)", tree.inorder());     // Always sorted ascending
    printOrder("Preorder    (Root -> L -> R)", tree.preorder());    // Useful to serialize structure
    printOrder("Postorder   (L -> R -> Root)", tree.postorder());   // Useful for bottom-up deletion
    printOrder("Level-Order (BFS via queue) ", tree.levelOrder());  // Prints level by level
    return 0;
}
