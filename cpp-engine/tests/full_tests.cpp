// Comprehensive C++17 Automated Tests & 200,000 Unique-Key Validation Suite
#include "property_index.hpp"
#include <algorithm>
#include <cassert>
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>
#include <vector>

static int passed = 0;

static void check(bool cond, const char* msg) {
    if (!cond) {
        std::cerr << "FAIL: " << msg << "\n";
        std::exit(1);
    }
    ++passed;
}

static Property makeProp(int id) {
    Property p;
    p.id = id;
    p.name = "Prop_" + std::to_string(id);
    p.location = "Hyderabad";
    p.price = 1000000LL + id * 1000LL;
    p.bedrooms = (id % 4) + 1;
    p.bathrooms = (id % 3) + 1;
    p.area = 900.0 + (id % 15) * 100.0;
    p.type = "Apartment";
    return p;
}

template <typename TreeT>
static void testEdgeCasesAndOps(const char* label) {
    TreeT t;
    Property out;

    // Empty tree
    check(t.empty() && t.size() == 0 && t.height() == 0, "Empty tree stats");
    check(!t.search(10, out), "Search missing in empty tree");
    check(!t.erase(10), "Delete missing in empty tree");
    check(!t.minimum(out) && !t.maximum(out), "Min/max on empty tree");
    check(t.validate().valid, "Empty tree valid");

    // Single node
    check(t.insert(makeProp(50)), "Insert single node");
    check(!t.insert(makeProp(50)), "Reject duplicate single node");
    check(t.size() == 1 && t.height() == 1, "Single node size/height");
    check(t.search(50, out) && out.id == 50, "Search single node");
    check(t.erase(50) && t.empty(), "Delete single root node");
    check(t.validate().valid, "Valid after deleting single node");

    // Multi-node: leaf, 1-child, 2-child, root deletes
    for (int k : {50, 30, 70, 20, 40, 60, 80, 10, 25}) {
        check(t.insert(makeProp(k)), "Insert key");
        check(t.validate().valid, "Invariant valid after insert");
    }
    check(!t.insert(makeProp(40)), "Reject duplicate key");

    // Min/max/pred/succ
    check(t.minimum(out) && out.id == 10, "Minimum is 10");
    check(t.maximum(out) && out.id == 80, "Maximum is 80");
    check(t.predecessor(50, out) && out.id == 40, "Predecessor of 50 is 40");
    check(t.successor(50, out) && out.id == 60, "Successor of 50 is 60");
    check(!t.predecessor(10, out), "No predecessor of min");
    check(!t.successor(80, out), "No successor of max");

    // Range query & traversals
    auto rq = t.rangeQuery(25, 60);
    std::vector<int> expectedRq = {25, 30, 40, 50, 60};
    check(rq.size() == expectedRq.size(), "Range query size");
    for (std::size_t i = 0; i < rq.size(); ++i) check(rq[i].id == expectedRq[i], "Range query order");

    check(t.inorder().size() == 9, "Inorder count");
    check(t.preorder().size() == 9, "Preorder count");
    check(t.postorder().size() == 9, "Postorder count");
    check(t.levelOrder().size() == 9, "Level-order count");

    // Deletes: leaf (10), 1-child (20), 2-child (30), root (50)
    for (int d : {10, 20, 30, 50}) {
        check(t.erase(d), "Erase existing key");
        check(!t.search(d, out), "Erased key no longer found");
        check(t.validate().valid, "Invariant valid after delete");
    }
    std::cout << "[PASS] " << label << " edge cases, traversals, range & invariant checks\n";
}

static void testAVLRotations() {
    // LL
    { AVLTree t; for (int k : {30, 20, 10}) t.insert(makeProp(k)); check(t.height() == 2 && t.validate().valid, "AVL LL"); }
    // RR
    { AVLTree t; for (int k : {10, 20, 30}) t.insert(makeProp(k)); check(t.height() == 2 && t.validate().valid, "AVL RR"); }
    // LR
    { AVLTree t; for (int k : {30, 10, 20}) t.insert(makeProp(k)); check(t.height() == 2 && t.validate().valid, "AVL LR"); }
    // RL
    { AVLTree t; for (int k : {10, 30, 20}) t.insert(makeProp(k)); check(t.height() == 2 && t.validate().valid, "AVL RL"); }
    std::cout << "[PASS] AVL LL/RR/LR/RL rotation cases\n";
}

static void testDifferentialRandomized() {
    BST bst; AVLTree avl; RBTree rb;
    std::vector<int> ref;
    std::mt19937 rng(2026);

    for (int step = 0; step < 600; ++step) {
        int key = static_cast<int>(rng() % 250);
        if (rng() % 3 != 0) {
            bool rB = bst.insert(makeProp(key));
            bool rA = avl.insert(makeProp(key));
            bool rR = rb.insert(makeProp(key));
            auto it = std::lower_bound(ref.begin(), ref.end(), key);
            bool expected = (it == ref.end() || *it != key);
            if (expected) ref.insert(it, key);
            check(rB == expected && rA == expected && rR == expected, "Differential insert parity");
        } else {
            bool rB = bst.erase(key);
            bool rA = avl.erase(key);
            bool rR = rb.erase(key);
            auto it = std::lower_bound(ref.begin(), ref.end(), key);
            bool expected = (it != ref.end() && *it == key);
            if (expected) ref.erase(it);
            check(rB == expected && rA == expected && rR == expected, "Differential erase parity");
        }
        if (step % 50 == 0) {
            check(bst.validate().valid && avl.validate().valid && rb.validate().valid, "Differential invariants");
        }
    }
    auto ib = bst.inorder();
    auto ia = avl.inorder();
    auto ir = rb.inorder();
    check(ib.size() == ref.size() && ia.size() == ref.size() && ir.size() == ref.size(), "Differential final size");
    for (std::size_t i = 0; i < ref.size(); ++i) {
        check(ib[i].id == ref[i] && ia[i].id == ref[i] && ir[i].id == ref[i], "Differential inorder content");
    }
    std::cout << "[PASS] Randomized differential test vs sorted reference (600 ops)\n";
}

static void test200kUniqueKeys() {
    const int N = 200000;
    std::vector<int> keys(N);
    std::iota(keys.begin(), keys.end(), 1);
    std::mt19937 rng(42);
    std::shuffle(keys.begin(), keys.end(), rng);

    using Clock = std::chrono::steady_clock;

    BST bst; AVLTree avl; RBTree rb;
    auto t0 = Clock::now();
    for (int k : keys) bst.insert(makeProp(k));
    double bstMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();

    t0 = Clock::now();
    for (int k : keys) avl.insert(makeProp(k));
    double avlMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();

    t0 = Clock::now();
    for (int k : keys) rb.insert(makeProp(k));
    double rbMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();

    auto vb = bst.validate();
    auto va = avl.validate();
    auto vr = rb.validate();
    check(vb.valid && va.valid && vr.valid, "200k all three tree invariants valid");
    check(bst.size() == N && avl.size() == N && rb.size() == N, "200k exact size");

    std::cout << "[PASS] 200,000 unique random keys stress test:\n"
              << "  BST: height=" << bst.height() << ", insert=" << bstMs << " ms, valid=" << vb.valid << "\n"
              << "  AVL: height=" << avl.height() << ", insert=" << avlMs << " ms, rotations=" << avl.metrics().rotations << ", valid=" << va.valid << "\n"
              << "  RB : height=" << rb.height() << ", blackHeight=" << vr.blackHeight << ", insert=" << rbMs << " ms, rotations=" << rb.metrics().rotations << ", valid=" << vr.valid << "\n";
}

int main() {
    testEdgeCasesAndOps<BST>("BST");
    testEdgeCasesAndOps<AVLTree>("AVL");
    testEdgeCasesAndOps<RBTree>("Red-Black");
    testAVLRotations();
    testDifferentialRandomized();
    test200kUniqueKeys();
    std::cout << "\nALL TESTS PASSED (" << passed << " assertions)\n";
    return 0;
}
