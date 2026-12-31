// ============================================
// 1. HEADER FILES
// ============================================
#include "../cpp-engine/include/property_index.hpp"
#include <algorithm>
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>
#include <string>
#include <vector>

using std::cout;
using std::iota;
using std::mt19937;
using std::shuffle;
using std::string;
using std::vector;
using std::chrono::duration;
using std::chrono::steady_clock;

// ============================================
// 2. FAIR BENCHMARK HELPER
// ============================================
template <typename TreeType>
static void runBenchmark(const string& label, const vector<int>& keys) {
    TreeType tree;

    // Measure insertion time using monotonic steady_clock
    auto start = steady_clock::now();
    for (int key : keys) {
        Property p;
        p.id = key;
        tree.insert(p);
    }
    double insertMs = duration<double, std::milli>(steady_clock::now() - start).count();

    cout << label
         << " | height=" << tree.height()
         << " | comparisons=" << tree.metrics().comparisons
         << " | rotations=" << tree.metrics().rotations
         << " | insert=" << insertMs << " ms"
         << " | valid=" << (tree.validate().valid ? "YES" : "NO") << "\n";
}

// ============================================
// 3. MAIN BENCHMARK (50,000 RANDOM KEYS)
// ============================================
int main() {
    const int N = 50000;
    vector<int> keys(N);
    iota(keys.begin(), keys.end(), 1);

    // Fixed seed (42) guarantees reproducible results
    mt19937 rng(42);
    shuffle(keys.begin(), keys.end(), rng);

    cout << "=== Fair Benchmark: N=" << N << " Random Keys (seed=42) ===\n";
    runBenchmark<BST>("BST      ", keys);
    runBenchmark<AVLTree>("AVL      ", keys);
    runBenchmark<RBTree>("Red-Black", keys);
    return 0;
}
