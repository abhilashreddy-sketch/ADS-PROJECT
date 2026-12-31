#pragma once

// ============================================
// SHARED HEADER: common/metrics.hpp
// Purpose: Shared performance counters and
//          validation report structures.
// ============================================

#include <cstdint>
#include <string>
#include <vector>

struct Metrics {
    std::uint64_t comparisons = 0;         // Key comparisons made
    std::uint64_t rotations = 0;           // Structural rotations (0 for BST)
    std::uint64_t recolorings = 0;         // Color flips (Red-Black only)
    std::uint64_t operations = 0;          // Successful inserts + deletes
    std::uint64_t duplicatesRejected = 0;  // Rejected duplicate keys
};

struct ValidationReport {
    std::string treeName;
    bool valid = true;
    int nodeCount = 0;
    int height = 0;
    int blackHeight = -1; // Used by Red-Black Tree only
    std::string message{"OK"};
    std::vector<std::string> checks;
};
