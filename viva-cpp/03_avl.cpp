// 03_avl.cpp — Demonstrates AVL height-balancing with LL, RR, LR, and RL rotations.
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>

int main() {
    AVLTree avl;
    // Ascending keys trigger RR (left) rotations automatically
    for (int id : {10, 20, 30, 40, 50, 25}) {
        Property p; p.id = id; p.name = "P" + std::to_string(id);
        auto res = avl.insertWithTrace(p);
        std::cout << "Insert " << id << " -> " << res.event << " (h=" << avl.height() << ")\n";
    }
    auto v = avl.validate();
    std::cout << "AVL valid=" << v.valid << ", total rotations=" << avl.metrics().rotations << "\n";
    return 0;
}
