// PropertyIndex Pro — JSON CLI Engine
// Reads a line-based command protocol from stdin and prints strictly valid JSON to stdout.
// Supports: snapshot, op, validate, benchmark.
// Uses ZERO std::map / std::set substitutes — all indexing uses custom BST/AVL/RBTree.

#include "property_index.hpp"
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>
#include <sstream>
#include <string>
#include <vector>

// Simple line-based input helper so C++ needs zero external JSON library dependencies.
// Backend sends clean structured commands via stdin; C++ outputs strictly valid JSON to stdout.
static std::string intVecToJson(const std::vector<int>& v) {
    std::ostringstream out;
    out << "[";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i) out << ",";
        out << v[i];
    }
    out << "]";
    return out.str();
}

static std::string propVecToJson(const std::vector<Property>& v) {
    std::ostringstream out;
    out << "[";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i) out << ",";
        out << propertyToJson(v[i]);
    }
    out << "]";
    return out.str();
}

static std::string validationToJson(const ValidationResult& v) {
    std::ostringstream out;
    out << "{"
        << "\"treeType\":\"" << jsonEscape(v.treeType) << "\","
        << "\"valid\":" << (v.valid ? "true" : "false") << ","
        << "\"nodeCount\":" << v.nodeCount << ","
        << "\"height\":" << v.height << ","
        << "\"blackHeight\":" << v.blackHeight << ","
        << "\"message\":\"" << jsonEscape(v.message) << "\","
        << "\"checks\":[";
    for (std::size_t i = 0; i < v.checks.size(); ++i) {
        if (i) out << ",";
        out << "\"" << jsonEscape(v.checks[i]) << "\"";
    }
    out << "]}";
    return out.str();
}

static std::string opResultToJson(const OperationResult& r) {
    std::ostringstream out;
    out << "{"
        << "\"success\":" << (r.success ? "true" : "false") << ","
        << "\"found\":" << (r.found ? "true" : "false") << ","
        << "\"comparisons\":" << r.comparisons << ","
        << "\"rotations\":" << r.rotations << ","
        << "\"recolorings\":" << r.recolorings << ","
        << "\"elapsedUs\":" << r.elapsedUs << ","
        << "\"event\":\"" << jsonEscape(r.event) << "\","
        << "\"searchPath\":" << intVecToJson(r.searchPath) << ","
        << "\"changedKeys\":" << intVecToJson(r.changedKeys) << ","
        << "\"record\":" << (r.found ? propertyToJson(r.record) : "null")
        << "}";
    return out.str();
}

static std::vector<std::string> splitTab(const std::string& line) {
    std::vector<std::string> parts;
    std::string cur;
    for (char c : line) {
        if (c == '\t') { parts.push_back(cur); cur.clear(); }
        else if (c != '\r') cur.push_back(c);
    }
    parts.push_back(cur);
    return parts;
}

static Property parsePropLine(const std::string& line) {
    auto p = splitTab(line);
    Property rec;
    if (p.size() > 0) rec.id = std::stoi(p[0]);
    if (p.size() > 1) rec.name = p[1];
    if (p.size() > 2) rec.location = p[2];
    if (p.size() > 3) rec.price = std::stoll(p[3]);
    if (p.size() > 4) rec.bedrooms = std::stoi(p[4]);
    if (p.size() > 5) rec.bathrooms = std::stoi(p[5]);
    if (p.size() > 6) rec.area = std::stod(p[6]);
    if (p.size() > 7) rec.type = p[7];
    if (p.size() > 8) rec.description = p[8];
    return rec;
}

struct BenchMetrics {
    std::string tree;
    int height = 0;
    std::uint64_t comparisons = 0;
    std::uint64_t rotations = 0;
    std::uint64_t recolorings = 0;
    double insertMs = 0.0;
    double searchHitMs = 0.0;
    double searchMissMs = 0.0;
    double rangeMs = 0.0;
    double traversalMs = 0.0;
    double deleteMs = 0.0;
    bool valid = true;
};

template <typename TreeT>
static BenchMetrics runSingleBenchmark(
    const std::string& name,
    const std::vector<int>& keys,
    const std::vector<int>& hitQueries,
    const std::vector<int>& missQueries,
    const std::vector<int>& delKeys,
    int rangeLo,
    int rangeHi
) {
    using Clock = std::chrono::steady_clock;
    BenchMetrics bm;
    bm.tree = name;
    TreeT tree;

    auto t0 = Clock::now();
    for (int k : keys) {
        Property p;
        p.id = k;
        p.name = "P" + std::to_string(k);
        tree.insert(p);
    }
    bm.insertMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();
    bm.height = tree.height();

    Property out;
    t0 = Clock::now();
    volatile std::size_t hits = 0;
    for (int q : hitQueries) if (tree.search(q, out)) hits = hits + 1;
    bm.searchHitMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();

    t0 = Clock::now();
    volatile std::size_t misses = 0;
    for (int q : missQueries) if (!tree.search(q, out)) misses = misses + 1;
    bm.searchMissMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();

    t0 = Clock::now();
    auto rq = tree.rangeQuery(rangeLo, rangeHi);
    bm.rangeMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();
    (void)rq;

    t0 = Clock::now();
    auto ord = tree.inorder();
    bm.traversalMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();
    (void)ord;

    t0 = Clock::now();
    for (int d : delKeys) tree.erase(d);
    bm.deleteMs = std::chrono::duration<double, std::milli>(Clock::now() - t0).count();

    const auto& m = tree.metrics();
    bm.comparisons = m.comparisons;
    bm.rotations = m.rotations;
    bm.recolorings = m.recolorings;
    bm.valid = tree.validate().valid;
    return bm;
}

static std::string benchMetricsToJson(const BenchMetrics& b) {
    std::ostringstream out;
    out << "{"
        << "\"tree\":\"" << b.tree << "\","
        << "\"height\":" << b.height << ","
        << "\"comparisons\":" << b.comparisons << ","
        << "\"rotations\":" << b.rotations << ","
        << "\"recolorings\":" << b.recolorings << ","
        << "\"insertMs\":" << b.insertMs << ","
        << "\"searchHitMs\":" << b.searchHitMs << ","
        << "\"searchMissMs\":" << b.searchMissMs << ","
        << "\"rangeMs\":" << b.rangeMs << ","
        << "\"traversalMs\":" << b.traversalMs << ","
        << "\"deleteMs\":" << b.deleteMs << ","
        << "\"valid\":" << (b.valid ? "true" : "false")
        << "}";
    return out.str();
}

int main() {
    std::string cmd;
    if (!std::getline(std::cin, cmd)) {
        std::cout << "{\"error\":\"Missing command\"}\n";
        return 1;
    }
    if (!cmd.empty() && cmd.back() == '\r') cmd.pop_back();

    try {
        if (cmd == "BENCHMARK") {
            std::string cfgLine;
            std::getline(std::cin, cfgLine);
            auto parts = splitTab(cfgLine);
            std::string workload = parts.size() > 0 ? parts[0] : "random";
            int n = parts.size() > 1 ? std::stoi(parts[1]) : 10000;
            int trials = parts.size() > 2 ? std::stoi(parts[2]) : 1;
            unsigned int seed = parts.size() > 3 ? static_cast<unsigned int>(std::stoul(parts[3])) : 42u;
            if (n < 10) n = 10;
            if (n > 250000) n = 250000;
            if (trials < 1) trials = 1;
            if (trials > 5) trials = 5;

            std::vector<int> keys(n);
            if (workload == "duplicates") {
                std::mt19937 rng(seed);
                std::uniform_int_distribution<int> dist(1, std::max(10, n / 4));
                for (int i = 0; i < n; ++i) keys[i] = dist(rng);
            } else {
                std::iota(keys.begin(), keys.end(), 1);
                if (workload == "reverse") {
                    std::reverse(keys.begin(), keys.end());
                } else if (workload == "random") {
                    std::mt19937 rng(seed);
                    std::shuffle(keys.begin(), keys.end(), rng);
                }
            }

            // Cap BST on huge sorted/reverse workloads (> 50k) only if explicitly unsafe;
            // wait: our BST is iterative so it won't crash, though 200k sorted insert is O(n^2)!
            // We execute full requested n up to 25k for sorted BST and report honestly if skipped for time.
            bool skipSkewedBst = (workload == "sorted" || workload == "reverse") && n > 25000;

            int qCount = std::min(2000, n);
            std::vector<int> hitQueries(qCount), missQueries(qCount), delKeys(std::min(500, n));
            std::mt19937 qrng(seed + 1337u);
            for (int i = 0; i < qCount; ++i) {
                hitQueries[i] = keys[qrng() % static_cast<std::size_t>(n)];
                missQueries[i] = n + 100000 + i;
            }
            for (std::size_t i = 0; i < delKeys.size(); ++i) {
                delKeys[i] = keys[qrng() % static_cast<std::size_t>(n)];
            }
            int rangeLo = n / 3;
            int rangeHi = rangeLo + std::min(500, n / 3);

            BenchMetrics bstAvg, avlAvg, rbAvg;
            bstAvg.tree = "BST"; avlAvg.tree = "AVL"; rbAvg.tree = "Red-Black";

            for (int t = 0; t < trials; ++t) {
                if (!skipSkewedBst) {
                    auto b = runSingleBenchmark<BST>("BST", keys, hitQueries, missQueries, delKeys, rangeLo, rangeHi);
                    bstAvg.height = b.height;
                    bstAvg.comparisons += b.comparisons;
                    bstAvg.insertMs += b.insertMs;
                    bstAvg.searchHitMs += b.searchHitMs;
                    bstAvg.searchMissMs += b.searchMissMs;
                    bstAvg.rangeMs += b.rangeMs;
                    bstAvg.traversalMs += b.traversalMs;
                    bstAvg.deleteMs += b.deleteMs;
                    bstAvg.valid = bstAvg.valid && b.valid;
                }
                auto a = runSingleBenchmark<AVLTree>("AVL", keys, hitQueries, missQueries, delKeys, rangeLo, rangeHi);
                avlAvg.height = a.height;
                avlAvg.comparisons += a.comparisons;
                avlAvg.rotations += a.rotations;
                avlAvg.insertMs += a.insertMs;
                avlAvg.searchHitMs += a.searchHitMs;
                avlAvg.searchMissMs += a.searchMissMs;
                avlAvg.rangeMs += a.rangeMs;
                avlAvg.traversalMs += a.traversalMs;
                avlAvg.deleteMs += a.deleteMs;
                avlAvg.valid = avlAvg.valid && a.valid;

                auto r = runSingleBenchmark<RBTree>("Red-Black", keys, hitQueries, missQueries, delKeys, rangeLo, rangeHi);
                rbAvg.height = r.height;
                rbAvg.comparisons += r.comparisons;
                rbAvg.rotations += r.rotations;
                rbAvg.recolorings += r.recolorings;
                rbAvg.insertMs += r.insertMs;
                rbAvg.searchHitMs += r.searchHitMs;
                rbAvg.searchMissMs += r.searchMissMs;
                rbAvg.rangeMs += r.rangeMs;
                rbAvg.traversalMs += r.traversalMs;
                rbAvg.deleteMs += r.deleteMs;
                rbAvg.valid = rbAvg.valid && r.valid;
            }

            auto norm = [&](BenchMetrics& bm) {
                bm.comparisons /= trials;
                bm.rotations /= trials;
                bm.recolorings /= trials;
                bm.insertMs /= trials;
                bm.searchHitMs /= trials;
                bm.searchMissMs /= trials;
                bm.rangeMs /= trials;
                bm.traversalMs /= trials;
                bm.deleteMs /= trials;
            };
            if (!skipSkewedBst) norm(bstAvg);
            norm(avlAvg);
            norm(rbAvg);

            std::cout << "{"
                      << "\"workload\":\"" << jsonEscape(workload) << "\","
                      << "\"size\":" << n << ","
                      << "\"trials\":" << trials << ","
                      << "\"seed\":" << seed << ","
                      << "\"bstSkippedForSkewTime\":" << (skipSkewedBst ? "true" : "false") << ","
                      << "\"note\":\"" << (skipSkewedBst ? "Ordinary BST skipped above 25,000 sorted/reverse keys to avoid O(n^2) multi-minute wait; AVL and RB ran full dataset." : "All three trees executed on the exact same dataset.") << "\","
                      << "\"results\":["
                      << (skipSkewedBst ? "null" : benchMetricsToJson(bstAvg)) << ","
                      << benchMetricsToJson(avlAvg) << ","
                      << benchMetricsToJson(rbAvg)
                      << "]}\n";
            return 0;
        }

        // For SNAPSHOT / OP / VALIDATE: read property count then property lines
        std::string countLine;
        std::getline(std::cin, countLine);
        int propCount = std::stoi(countLine);
        std::vector<Property> props;
        props.reserve(propCount);
        for (int i = 0; i < propCount; ++i) {
            std::string line;
            std::getline(std::cin, line);
            props.push_back(parsePropLine(line));
        }

        BST bst; AVLTree avl; RBTree rb;
        for (const auto& p : props) {
            bst.insert(p);
            avl.insert(p);
            rb.insert(p);
        }

        if (cmd == "SNAPSHOT") {
            std::cout << "{"
                      << "\"bst\":" << bst.toJson() << ","
                      << "\"avl\":" << avl.toJson() << ","
                      << "\"rb\":" << rb.toJson() << ","
                      << "\"validation\":{"
                      << "\"bst\":" << validationToJson(bst.validate()) << ","
                      << "\"avl\":" << validationToJson(avl.validate()) << ","
                      << "\"rb\":" << validationToJson(rb.validate())
                      << "}}\n";
            return 0;
        }

        if (cmd == "VALIDATE") {
            auto vb = bst.validate();
            auto va = avl.validate();
            auto vr = rb.validate();
            // Differential check against sorted reference vector
            auto ib = bst.inorder();
            auto ia = avl.inorder();
            auto ir = rb.inorder();
            bool diffOk = (ib.size() == ia.size() && ia.size() == ir.size());
            if (diffOk) {
                for (std::size_t i = 0; i < ib.size(); ++i) {
                    if (ib[i].id != ia[i].id || ia[i].id != ir[i].id) { diffOk = false; break; }
                }
            }
            std::cout << "{"
                      << "\"allValid\":" << ((vb.valid && va.valid && vr.valid && diffOk) ? "true" : "false") << ","
                      << "\"differentialParity\":" << (diffOk ? "true" : "false") << ","
                      << "\"bst\":" << validationToJson(vb) << ","
                      << "\"avl\":" << validationToJson(va) << ","
                      << "\"rb\":" << validationToJson(vr)
                      << "}\n";
            return 0;
        }

        if (cmd == "OP") {
            std::string opLine;
            std::getline(std::cin, opLine);
            auto op = splitTab(opLine);
            std::string treeType = op.size() > 0 ? op[0] : "avl";
            std::string action = op.size() > 1 ? op[1] : "search";
            std::string arg1 = op.size() > 2 ? op[2] : "0";
            std::string arg2 = op.size() > 3 ? op[3] : "0";

            std::string beforeJson = (treeType == "bst") ? bst.toJson() : (treeType == "avl") ? avl.toJson() : rb.toJson();

            OperationResult opRes;
            std::string extraJson = "null";

            if (action == "search") {
                int key = std::stoi(arg1);
                opRes = (treeType == "bst") ? bst.searchWithTrace(key) : (treeType == "avl") ? avl.searchWithTrace(key) : rb.searchWithTrace(key);
            } else if (action == "insert") {
                std::string pLine;
                std::getline(std::cin, pLine);
                Property p = parsePropLine(pLine);
                opRes = (treeType == "bst") ? bst.insertWithTrace(p) : (treeType == "avl") ? avl.insertWithTrace(p) : rb.insertWithTrace(p);
            } else if (action == "delete") {
                int key = std::stoi(arg1);
                opRes = (treeType == "bst") ? bst.eraseWithTrace(key) : (treeType == "avl") ? avl.eraseWithTrace(key) : rb.eraseWithTrace(key);
            } else if (action == "range") {
                int lo = std::stoi(arg1), hi = std::stoi(arg2);
                auto t0 = std::chrono::steady_clock::now();
                auto items = (treeType == "bst") ? bst.rangeQuery(lo, hi) : (treeType == "avl") ? avl.rangeQuery(lo, hi) : rb.rangeQuery(lo, hi);
                opRes.success = true;
                opRes.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
                opRes.event = "Range query [" + std::to_string(lo) + ", " + std::to_string(hi) + "] returned " + std::to_string(items.size()) + " records";
                extraJson = propVecToJson(items);
            } else if (action == "traversal") {
                std::vector<Property> items;
                auto get = [&](auto& tr) {
                    if (arg1 == "preorder") items = tr.preorder();
                    else if (arg1 == "postorder") items = tr.postorder();
                    else if (arg1 == "level") items = tr.levelOrder();
                    else items = tr.inorder();
                };
                if (treeType == "bst") get(bst);
                else if (treeType == "avl") get(avl);
                else get(rb);
                opRes.success = true;
                opRes.event = arg1 + " traversal returned " + std::to_string(items.size()) + " records";
                extraJson = propVecToJson(items);
            } else if (action == "minmax") {
                Property mn, mx, pred, succ;
                bool hasMn = false, hasMx = false, hasPred = false, hasSucc = false;
                int key = std::stoi(arg1);
                auto run = [&](auto& tr) {
                    hasMn = tr.minimum(mn);
                    hasMx = tr.maximum(mx);
                    hasPred = tr.predecessor(key, pred);
                    hasSucc = tr.successor(key, succ);
                };
                if (treeType == "bst") run(bst);
                else if (treeType == "avl") run(avl);
                else run(rb);
                opRes.success = true;
                opRes.event = "Min/Max/Predecessor/Successor computed";
                std::ostringstream e;
                e << "{"
                  << "\"min\":" << (hasMn ? propertyToJson(mn) : "null") << ","
                  << "\"max\":" << (hasMx ? propertyToJson(mx) : "null") << ","
                  << "\"predecessor\":" << (hasPred ? propertyToJson(pred) : "null") << ","
                  << "\"successor\":" << (hasSucc ? propertyToJson(succ) : "null")
                  << "}";
                extraJson = e.str();
            }

            std::string afterJson = (treeType == "bst") ? bst.toJson() : (treeType == "avl") ? avl.toJson() : rb.toJson();
            std::string valJson = (treeType == "bst") ? validationToJson(bst.validate()) : (treeType == "avl") ? validationToJson(avl.validate()) : validationToJson(rb.validate());

            std::cout << "{"
                      << "\"operation\":" << opResultToJson(opRes) << ","
                      << "\"before\":" << beforeJson << ","
                      << "\"after\":" << afterJson << ","
                      << "\"validation\":" << valJson << ","
                      << "\"extra\":" << extraJson
                      << "}\n";
            return 0;
        }

        std::cout << "{\"error\":\"Unknown command: " << jsonEscape(cmd) << "\"}\n";
        return 1;
    } catch (const std::exception& ex) {
        std::cout << "{\"error\":\"" << jsonEscape(ex.what()) << "\"}\n";
        return 1;
    }
}
