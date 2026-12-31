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
// 2. HELPER FUNCTION: PRINT IDS
// ============================================
// Prints a list of property IDs with a readable label.
static void printIds(const string& label, const vector<Property>& records) {
    cout << label << ": ";
    for (const Property& record : records) {
        cout << record.id << " ";
    }
    cout << "\n";
}

// ============================================
// 3. MAIN DEMONSTRATION — CUSTOM BST
// ============================================
int main() {
    // Create our custom iterative Binary Search Tree (NO std::map / std::set)
    BST tree;

    // Step 1: Insert 7 properties in balanced order
    // (For sorted order demo, see 09_Main_Demo.cpp)
    vector<int> ids = {1004, 1002, 1006, 1001, 1003, 1005, 1007};
    for (int id : ids) {
        Property prop;
        prop.id = id;
        prop.name = "Property " + to_string(id);
        tree.insert(prop);
    }

    // Step 2: Try inserting a duplicate key (must be rejected safely)
    Property dup;
    dup.id = 1004;
    bool insertedDup = tree.insert(dup);
    cout << "Duplicate insert 1004 accepted? " << (insertedDup ? "YES" : "NO (rejected)") << "\n";

    // Step 3: Search for an existing key and trace the visited path
    auto found = tree.searchWithTrace(1003);
    cout << "Search 1003: " << (found.found ? found.record.name : "NOT FOUND")
         << " | comparisons=" << found.comparisons << "\n";

    // Step 4: Display height and traversals
    cout << "BST size=" << tree.size() << ", height=" << tree.height() << "\n";
    printIds("Inorder (sorted) ", tree.inorder());
    printIds("Preorder         ", tree.preorder());
    printIds("Postorder        ", tree.postorder());
    printIds("Level-Order (BFS)", tree.levelOrder());

    // Step 5: Inclusive range query [1002, 1005]
    printIds("Range [1002,1005]", tree.rangeQuery(1002, 1005));

    // Step 6: Minimum, Maximum, Predecessor, Successor
    Property result;
    if (tree.minimum(result)) cout << "Minimum ID  : " << result.id << "\n";
    if (tree.maximum(result)) cout << "Maximum ID  : " << result.id << "\n";
    if (tree.predecessor(1004, result)) cout << "Predecessor(1004): " << result.id << "\n";
    if (tree.successor(1004, result))   cout << "Successor(1004)  : " << result.id << "\n";

    // Step 7: Delete leaf (1001) and two-child root (1004)
    tree.erase(1001);
    tree.erase(1004);
    printIds("After deleting 1001 & 1004", tree.inorder());

    // Step 8: Validate BST ordering invariant
    auto check = tree.validate();
    cout << "BST Valid: " << (check.valid ? "YES" : "NO") << " (" << check.message << ")\n";
    return 0;
}
