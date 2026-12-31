// 06_traversals.cpp — Inorder, Preorder, Postorder, and Queue-based Level-Order traversals.
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>

static void printIds(const char* label, const std::vector<Property>& v) {
    std::cout << label << ": ";
    for (const auto& p : v) std::cout << p.id << " ";
    std::cout << "\n";
}

int main() {
    AVLTree t;
    for (int id : {50, 30, 70, 20, 40, 60, 80}) {
        Property p; p.id = id; t.insert(p);
    }
    printIds("Inorder    ", t.inorder());
    printIds("Preorder   ", t.preorder());
    printIds("Postorder  ", t.postorder());
    printIds("Level-Order", t.levelOrder());
    return 0;
}
