// 04_red_black.cpp — Demonstrates CLRS Red-Black insertion, deletion fix-up, and black-height.
#include "../cpp-engine/include/property_index.hpp"
#include <iostream>

int main() {
    RBTree rb;
    for (int id : {10, 20, 30, 15, 25, 5, 1}) {
        Property p; p.id = id; p.name = "P" + std::to_string(id);
        auto res = rb.insertWithTrace(p);
        std::cout << "Insert " << id << " -> " << res.event << "\n";
    }
    auto v = rb.validate();
    std::cout << "RB valid=" << v.valid << ", height=" << v.height << ", blackHeight=" << v.blackHeight
              << ", rotations=" << rb.metrics().rotations << ", recolorings=" << rb.metrics().recolorings << "\n";
    auto del = rb.eraseWithTrace(20);
    std::cout << "Delete 20 -> " << del.event << ", valid=" << rb.validate().valid << "\n";
    return 0;
}
