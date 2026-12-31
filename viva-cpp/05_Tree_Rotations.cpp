// ============================================
// 1. HEADER FILES
// ============================================
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>
#include <string>
#include <vector>

using std::cout;
using std::string;
using std::to_string;
using std::vector;

// ============================================
// 2. ROTATION CASE RUNNER
// ============================================
static void demonstrateCase(const string& title, const vector<int>& keys) {
    AVLTree tree;
    cout << "\n=== " << title << " ===\n";
    for (int key : keys) {
        Property prop;
        prop.id = key;
        prop.name = "Key " + to_string(key);
        auto res = tree.insertWithTrace(prop);
        cout << "  insert " << key << ": " << res.event << "\n";
    }
    cout << "  Result height=" << tree.height() << " | Level-order: ";
    for (const Property& p : tree.levelOrder()) cout << p.id << " ";
    cout << "(root is now " << tree.levelOrder().front().id << ")\n";
}

// ============================================
// 3. MAIN DEMONSTRATION — ALL 4 AVL ROTATIONS
// ============================================
int main() {
    demonstrateCase("LL Case (Single Right Rotation)",  {30, 20, 10});
    demonstrateCase("RR Case (Single Left Rotation)",   {10, 20, 30});
    demonstrateCase("LR Case (Left then Right Rotate)", {30, 10, 20});
    demonstrateCase("RL Case (Right then Left Rotate)", {10, 30, 20});
    return 0;
}
