// ============================================
// 1. HEADER FILES
// ============================================
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>
#include <vector>

using std::cout;
using std::vector;

// ============================================
// 2. MAIN PRESENTATION DEMO
// ============================================
// Shows WHY self-balancing trees are required:
// inserting sorted IDs 1001..1005 makes BST skewed (height 5),
// while AVL and Red-Black keep height 3.
int main() {
    BST bst;
    AVLTree avl;
    RBTree rb;

    vector<Property> sample = {
        {1001, "Green Valley",      "Hyderabad",    6500000, 3, 3, 1450, "Villa",     ""},
        {1002, "Sunrise Residency", "Hyderabad",    4500000, 2, 2, 1100, "Apartment", ""},
        {1003, "Royal Heights",     "Secunderabad", 8500000, 3, 3, 1800, "Apartment", ""},
        {1004, "City View",         "Hyderabad",    5500000, 2, 2, 1200, "Apartment", ""},
        {1005, "Lake Homes",        "Kondapur",     7500000, 3, 3, 1600, "Villa",     ""},
    };

    // Insert the exact same dataset into all three custom trees
    for (const Property& p : sample) {
        bst.insert(p);
        avl.insert(p);
        rb.insert(p);
    }

    cout << "==============================================\n";
    cout << "PropertyIndex Pro - Complete Viva Walkthrough\n";
    cout << "==============================================\n";
    cout << "Sorted ascending IDs 1001..1005 inserted:\n";
    cout << "  BST height = " << bst.height() << " (skewed linked-list!)\n";
    cout << "  AVL height = " << avl.height() << " (rotations=" << avl.metrics().rotations << ")\n";
    cout << "  RB  height = " << rb.height()  << " (rotations=" << rb.metrics().rotations
         << ", blackHeight=" << rb.validate().blackHeight << ")\n";

    // Range query example
    cout << "\nRange Query [1002, 1004] on AVL: ";
    for (const Property& p : avl.rangeQuery(1002, 1004)) cout << p.id << " ";
    cout << "\n";

    // Synchronized deletion across all three trees
    bool dB = bst.erase(1002);
    bool dA = avl.erase(1002);
    bool dR = rb.erase(1002);
    cout << "Delete 1002 -> BST=" << dB << ", AVL=" << dA << ", RB=" << dR << "\n";

    // Final invariant verification
    cout << "All valid   -> BST=" << bst.validate().valid
         << ", AVL=" << avl.validate().valid
         << ", RB=" << rb.validate().valid << "\n";
    return 0;
}
