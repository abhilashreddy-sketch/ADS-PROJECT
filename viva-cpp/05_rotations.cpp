// 05_rotations.cpp — Minimal visual demonstration of LL, RR, LR, and RL cases on AVLTree.
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>
#include <vector>

static void runCase(const char* name, const std::vector<int>& keys) {
    AVLTree t;
    std::cout << "\n=== " << name << " ===\n";
    for (int k : keys) {
        Property p; p.id = k; p.name = "K" + std::to_string(k);
        auto r = t.insertWithTrace(p);
        std::cout << "  insert " << k << ": " << r.event << "\n";
    }
    std::cout << "  final height=" << t.height() << ", level-order: ";
    for (const auto& x : t.levelOrder()) std::cout << x.id << " ";
    std::cout << "\n";
}

int main() {
    runCase("LL (Right Rotate)", {30, 20, 10});
    runCase("RR (Left Rotate)",  {10, 20, 30});
    runCase("LR (Left-Right)",   {30, 10, 20});
    runCase("RL (Right-Left)",   {10, 30, 20});
    return 0;
}
