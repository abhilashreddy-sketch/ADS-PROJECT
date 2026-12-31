// ============================================
// MEMBER 5: 05_ValidationBenchmark.cpp
// Responsibility: Tree validation, differential
//   testing, workload generation (random, sorted,
//   reverse, duplicates), 200,000+ unique-key
//   stress test, and integrated main().
// ============================================

#include "common/tree_interface.hpp"
#include <algorithm>
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>
#include <string>
#include <vector>

using std::cout;
using std::iota;
using std::lower_bound;
using std::mt19937;
using std::reverse;
using std::shuffle;
using std::string;
using std::uniform_int_distribution;
using std::vector;
using std::chrono::duration;
using std::chrono::steady_clock;

// ============================================
// 1. WORKLOAD GENERATORS
// ============================================
static vector<int> makeWorkload(const string& kind, int n, unsigned int seed = 42u) {
    vector<int> keys(n);
    if (kind == "duplicates") {
        mt19937 rng(seed);
        uniform_int_distribution<int> dist(1, std::max(10, n / 4));
        for (int& k : keys) k = dist(rng);
        return keys;
    }
    iota(keys.begin(), keys.end(), 1);
    if (kind == "reverse") reverse(keys.begin(), keys.end());
    else if (kind == "random") {
        mt19937 rng(seed);
        shuffle(keys.begin(), keys.end(), rng);
    }
    return keys;
}

// ============================================
// 2. DIFFERENTIAL TESTING AGAINST SORTED VECTOR
// ============================================
static bool runDifferentialTest(ITree& bst, ITree& avl, ITree& rb) {
    bst.clear(); avl.clear(); rb.clear();
    vector<int> ref;
    mt19937 rng(2026);

    for (int step = 0; step < 500; ++step) {
        int key = static_cast<int>(rng() % 200);
        if (rng() % 3 != 0) {
            bool rB = bst.insert(Property(key, "P"));
            bool rA = avl.insert(Property(key, "P"));
            bool rR = rb.insert(Property(key, "P"));
            auto it = lower_bound(ref.begin(), ref.end(), key);
            bool expected = (it == ref.end() || *it != key);
            if (expected) ref.insert(it, key);
            if (rB != expected || rA != expected || rR != expected) return false;
        } else {
            bool rB = bst.erase(key);
            bool rA = avl.erase(key);
            bool rR = rb.erase(key);
            auto it = lower_bound(ref.begin(), ref.end(), key);
            bool expected = (it != ref.end() && *it == key);
            if (expected) ref.erase(it);
            if (rB != expected || rA != expected || rR != expected) return false;
        }
    }
    auto ib = bst.inorder(), ia = avl.inorder(), ir = rb.inorder();
    if (ib.size() != ref.size() || ia.size() != ref.size() || ir.size() != ref.size()) return false;
    for (size_t i = 0; i < ref.size(); ++i) {
        if (ib[i].id != ref[i] || ia[i].id != ref[i] || ir[i].id != ref[i]) return false;
    }
    return bst.validate().valid && avl.validate().valid && rb.validate().valid;
}

// ============================================
// 3. FAIR BENCHMARK RUNNER
// ============================================
static void benchmarkOne(const string& label, ITree& tree, const vector<int>& keys) {
    tree.clear();
    auto t0 = steady_clock::now();
    for (int k : keys) tree.insert(Property(k, "P"));
    double insertMs = duration<double, std::milli>(steady_clock::now() - t0).count();

    auto val = tree.validate();
    cout << "  " << label
         << " | height=" << tree.height()
         << " | cmp=" << tree.metrics().comparisons
         << " | rot=" << tree.metrics().rotations
         << " | insert=" << insertMs << " ms"
         << " | valid=" << (val.valid ? "YES" : "NO") << "\n";
}

// ============================================
// 4. INTEGRATED MAIN — ALL 5 MEMBERS TOGETHER
// ============================================
int main() {
    ITree* bst = createBST();
    ITree* avl = createAVLTree();
    ITree* rb  = createRBTree();

    // Load 5 sample properties (sorted IDs to show BST skew vs AVL/RB balance)
    vector<Property> sample = {
        {1001, "Green Valley", "Hyderabad", 6500000},
        {1002, "Sunrise Residency", "Hyderabad", 4500000},
        {1003, "Royal Heights", "Secunderabad", 8500000},
        {1004, "City View", "Hyderabad", 5500000},
        {1005, "Lake Homes", "Kondapur", 7500000},
    };
    for (const Property& p : sample) { bst->insert(p); avl->insert(p); rb->insert(p); }

    // Member 4: Common traversals, min/max, predecessor/successor, range query
    runCommonOperationsDemo(*bst, *avl, *rb);

    // Member 5: Differential correctness testing
    cout << "\n========================================\n";
    cout << "MEMBER 5: VALIDATION & BENCHMARKING\n";
    cout << "========================================\n";
    bool diffPass = runDifferentialTest(*bst, *avl, *rb);
    cout << "Differential Test (500 random ops): " << (diffPass ? "PASS" : "FAIL") << "\n";

    // Member 5: 200,000 unique random keys stress test
    const int N = 200000;
    auto randomKeys = makeWorkload("random", N, 42u);
    cout << "\n200,000 Unique Random Keys Benchmark (seed=42):\n";
    benchmarkOne("BST      ", *bst, randomKeys);
    benchmarkOne("AVL      ", *avl, randomKeys);
    benchmarkOne("Red-Black", *rb,  randomKeys);

    delete bst;
    delete avl;
    delete rb;
    return diffPass ? 0 : 1;
}
