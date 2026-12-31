// 08_benchmark.cpp — Fair comparative benchmark using std::chrono::steady_clock.
#include "../cpp-engine/include/property_index.hpp"
#include <algorithm>
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>

template <typename TreeT>
static void bench(const char* name, const std::vector<int>& keys) {
    TreeT t;
    auto t0 = std::chrono::steady_clock::now();
    for (int k : keys) { Property p; p.id = k; t.insert(p); }
    double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
    std::cout << name << ": height=" << t.height()
              << ", comparisons=" << t.metrics().comparisons
              << ", rotations=" << t.metrics().rotations
              << ", insert_ms=" << ms
              << ", valid=" << t.validate().valid << "\n";
}

int main() {
    const int N = 50000;
    std::vector<int> keys(N);
    std::iota(keys.begin(), keys.end(), 1);
    std::mt19937 rng(42);
    std::shuffle(keys.begin(), keys.end(), rng);
    std::cout << "=== Random Benchmark (N=" << N << ", seed=42) ===\n";
    bench<BST>("BST", keys);
    bench<AVLTree>("AVL", keys);
    bench<RBTree>("RB ", keys);
    return 0;
}
