#pragma once

#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <functional>
#include <iomanip>
#include <queue>
#include <sstream>
#include <stack>
#include <string>
#include <vector>

// ============================================================================
// Property Record & Telemetry Structures
// ============================================================================

struct Property {
    int id{};
    std::string name;
    std::string location;
    long long price{};
    int bedrooms{};
    int bathrooms{};
    double area{};
    std::string type{"Apartment"};
    std::string description;
};

struct Metrics {
    std::uint64_t comparisons = 0;
    std::uint64_t rotations = 0;
    std::uint64_t recolorings = 0;
    std::uint64_t operations = 0;
    std::uint64_t duplicatesRejected = 0;
    std::string lastEvent{"Ready"};
};

struct OperationResult {
    bool success = false;
    bool found = false;
    Property record;
    std::vector<int> searchPath;
    std::vector<int> changedKeys;
    std::uint64_t comparisons = 0;
    std::uint64_t rotations = 0;
    std::uint64_t recolorings = 0;
    std::string event;
    double elapsedUs = 0.0;
};

struct ValidationResult {
    std::string treeType;
    bool valid = true;
    int nodeCount = 0;
    int height = 0;
    int blackHeight = -1; // RB only
    std::string message{"OK"};
    std::vector<std::string> checks;
};

// Minimal JSON string escaper for safe C++ -> Node.js JSON output
inline std::string jsonEscape(const std::string& s) {
    std::ostringstream out;
    for (unsigned char c : s) {
        switch (c) {
            case '"':  out << "\\\""; break;
            case '\\': out << "\\\\"; break;
            case '\b': out << "\\b"; break;
            case '\f': out << "\\f"; break;
            case '\n': out << "\\n"; break;
            case '\r': out << "\\r"; break;
            case '\t': out << "\\t"; break;
            default:
                if (c < 0x20) {
                    out << "\\u" << std::hex << std::setw(4) << std::setfill('0') << static_cast<int>(c) << std::dec;
                } else {
                    out << static_cast<char>(c);
                }
        }
    }
    return out.str();
}

inline std::string propertyToJson(const Property& p) {
    std::ostringstream out;
    out << "{"
        << "\"id\":" << p.id << ","
        << "\"name\":\"" << jsonEscape(p.name) << "\","
        << "\"location\":\"" << jsonEscape(p.location) << "\","
        << "\"price\":" << p.price << ","
        << "\"bedrooms\":" << p.bedrooms << ","
        << "\"bathrooms\":" << p.bathrooms << ","
        << "\"area\":" << p.area << ","
        << "\"type\":\"" << jsonEscape(p.type) << "\","
        << "\"description\":\"" << jsonEscape(p.description) << "\""
        << "}";
    return out.str();
}

inline std::string metricsToJson(const Metrics& m, int height, std::size_t size) {
    std::ostringstream out;
    out << "{"
        << "\"size\":" << size << ","
        << "\"height\":" << height << ","
        << "\"comparisons\":" << m.comparisons << ","
        << "\"rotations\":" << m.rotations << ","
        << "\"recolorings\":" << m.recolorings << ","
        << "\"operations\":" << m.operations << ","
        << "\"duplicatesRejected\":" << m.duplicatesRejected << ","
        << "\"lastEvent\":\"" << jsonEscape(m.lastEvent) << "\""
        << "}";
    return out.str();
}

// ============================================================================
// 1. Custom Ordinary Binary Search Tree (BST) — Iterative & Stack-Safe
//    Handles sorted 200,000+ inputs without recursion stack overflow.
// ============================================================================

class BST {
    struct Node {
        Property p;
        Node* l = nullptr;
        Node* r = nullptr;
        explicit Node(const Property& x) : p(x) {}
    };

    Node* root = nullptr;
    std::size_t count = 0;
    mutable Metrics m;

    // Iterative destruction to avoid stack overflow on skewed 200k+ trees
    static void destroyIterative(Node* start) {
        if (!start) return;
        std::vector<Node*> stk;
        stk.reserve(256);
        stk.push_back(start);
        while (!stk.empty()) {
            Node* n = stk.back();
            stk.pop_back();
            if (n->l) stk.push_back(n->l);
            if (n->r) stk.push_back(n->r);
            delete n;
        }
    }

    static std::string nodeToJson(const Node* n, int depth, int maxNodes, int& emitted) {
        if (!n || emitted >= maxNodes) return "null";
        ++emitted;
        std::ostringstream out;
        out << "{"
            << "\"id\":" << n->p.id << ","
            << "\"name\":\"" << jsonEscape(n->p.name) << "\","
            << "\"price\":" << n->p.price << ","
            << "\"depth\":" << depth << ","
            << "\"left\":" << nodeToJson(n->l, depth + 1, maxNodes, emitted) << ","
            << "\"right\":" << nodeToJson(n->r, depth + 1, maxNodes, emitted)
            << "}";
        return out.str();
    }

public:
    BST() = default;
    ~BST() { destroyIterative(root); }
    BST(const BST&) = delete;
    BST& operator=(const BST&) = delete;

    void clear() {
        destroyIterative(root);
        root = nullptr;
        count = 0;
        m = {};
    }

    std::size_t size() const { return count; }
    bool empty() const { return count == 0; }
    const Metrics& metrics() const { return m; }
    void resetMetrics() { m = {}; }

    // Iterative insert; duplicate IDs are rejected safely
    OperationResult insertWithTrace(const Property& p) {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons;

        if (!root) {
            root = new Node(p);
            ++count;
            ++m.operations;
            m.lastEvent = "Inserted root " + std::to_string(p.id);
            res.success = true;
            res.changedKeys.push_back(p.id);
            res.searchPath.push_back(p.id);
            res.event = m.lastEvent;
            res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
            return res;
        }

        Node* cur = root;
        Node* parent = nullptr;
        while (cur) {
            parent = cur;
            res.searchPath.push_back(cur->p.id);
            ++m.comparisons;
            if (p.id == cur->p.id) {
                ++m.duplicatesRejected;
                m.lastEvent = "Duplicate key rejected: " + std::to_string(p.id);
                res.success = false;
                res.event = m.lastEvent;
                res.comparisons = m.comparisons - c0;
                res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
                return res;
            }
            cur = (p.id < cur->p.id) ? cur->l : cur->r;
        }

        Node* nn = new Node(p);
        if (p.id < parent->p.id) parent->l = nn;
        else parent->r = nn;
        ++count;
        ++m.operations;
        m.lastEvent = "Inserted " + std::to_string(p.id) + (p.id < parent->p.id ? " as left child of " : " as right child of ") + std::to_string(parent->p.id);
        res.success = true;
        res.searchPath.push_back(p.id);
        res.changedKeys.push_back(p.id);
        res.comparisons = m.comparisons - c0;
        res.event = m.lastEvent;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool insert(const Property& p) { return insertWithTrace(p).success; }

    OperationResult searchWithTrace(int id) const {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons;
        Node* cur = root;
        while (cur) {
            res.searchPath.push_back(cur->p.id);
            ++m.comparisons;
            if (id == cur->p.id) {
                res.found = true;
                res.success = true;
                res.record = cur->p;
                res.event = "Found property " + std::to_string(id);
                break;
            }
            cur = (id < cur->p.id) ? cur->l : cur->r;
        }
        if (!res.found) res.event = "Key " + std::to_string(id) + " not found";
        res.comparisons = m.comparisons - c0;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool search(int id, Property& out) const {
        auto r = searchWithTrace(id);
        if (r.found) out = r.record;
        return r.found;
    }

    // Iterative delete handling leaf, one-child, two-child, and root deletion
    OperationResult eraseWithTrace(int id) {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons;

        Node* cur = root;
        Node* parent = nullptr;
        while (cur && cur->p.id != id) {
            parent = cur;
            res.searchPath.push_back(cur->p.id);
            ++m.comparisons;
            cur = (id < cur->p.id) ? cur->l : cur->r;
        }
        if (!cur) {
            res.success = false;
            res.event = "Cannot delete: key " + std::to_string(id) + " not found";
            res.comparisons = m.comparisons - c0;
            res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
            return res;
        }
        ++m.comparisons;
        res.searchPath.push_back(cur->p.id);

        if (cur->l && cur->r) {
            // Replace with inorder successor (minimum of right subtree)
            Node* succParent = cur;
            Node* succ = cur->r;
            while (succ->l) {
                succParent = succ;
                succ = succ->l;
            }
            cur->p = succ->p;
            res.changedKeys.push_back(cur->p.id);
            // Delete successor node (has at most right child)
            Node* child = succ->r;
            if (succParent->l == succ) succParent->l = child;
            else succParent->r = child;
            delete succ;
            m.lastEvent = "Deleted two-child node " + std::to_string(id) + " (replaced with successor " + std::to_string(cur->p.id) + ")";
        } else {
            Node* child = cur->l ? cur->l : cur->r;
            if (!parent) root = child;
            else if (parent->l == cur) parent->l = child;
            else parent->r = child;
            if (child) res.changedKeys.push_back(child->p.id);
            m.lastEvent = std::string(cur->l || cur->r ? "Deleted one-child node " : "Deleted leaf node ") + std::to_string(id);
            delete cur;
        }

        --count;
        ++m.operations;
        res.success = true;
        res.comparisons = m.comparisons - c0;
        res.event = m.lastEvent;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool erase(int id) { return eraseWithTrace(id).success; }

    // Iterative height (stack-safe for skewed 200k+ trees)
    int height() const {
        if (!root) return 0;
        int maxH = 0;
        std::queue<std::pair<const Node*, int>> q;
        q.push({root, 1});
        while (!q.empty()) {
            auto [n, d] = q.front();
            q.pop();
            if (d > maxH) maxH = d;
            if (n->l) q.push({n->l, d + 1});
            if (n->r) q.push({n->r, d + 1});
        }
        return maxH;
    }

    bool minimum(Property& out) const {
        if (!root) return false;
        const Node* n = root;
        while (n->l) n = n->l;
        out = n->p;
        return true;
    }

    bool maximum(Property& out) const {
        if (!root) return false;
        const Node* n = root;
        while (n->r) n = n->r;
        out = n->p;
        return true;
    }

    bool predecessor(int id, Property& out) const {
        const Node* n = root;
        const Node* cand = nullptr;
        while (n) {
            if (n->p.id < id) { cand = n; n = n->r; }
            else n = n->l;
        }
        if (!cand) return false;
        out = cand->p;
        return true;
    }

    bool successor(int id, Property& out) const {
        const Node* n = root;
        const Node* cand = nullptr;
        while (n) {
            if (n->p.id > id) { cand = n; n = n->l; }
            else n = n->r;
        }
        if (!cand) return false;
        out = cand->p;
        return true;
    }

    // Iterative traversals
    std::vector<Property> inorder() const {
        std::vector<Property> v;
        v.reserve(count);
        std::vector<const Node*> stk;
        const Node* cur = root;
        while (cur || !stk.empty()) {
            while (cur) { stk.push_back(cur); cur = cur->l; }
            cur = stk.back();
            stk.pop_back();
            v.push_back(cur->p);
            cur = cur->r;
        }
        return v;
    }

    std::vector<Property> preorder() const {
        std::vector<Property> v;
        if (!root) return v;
        v.reserve(count);
        std::vector<const Node*> stk{root};
        while (!stk.empty()) {
            const Node* n = stk.back();
            stk.pop_back();
            v.push_back(n->p);
            if (n->r) stk.push_back(n->r);
            if (n->l) stk.push_back(n->l);
        }
        return v;
    }

    std::vector<Property> postorder() const {
        std::vector<Property> v;
        if (!root) return v;
        v.reserve(count);
        std::vector<const Node*> s1{root};
        std::vector<const Node*> s2;
        s2.reserve(count);
        while (!s1.empty()) {
            const Node* n = s1.back();
            s1.pop_back();
            s2.push_back(n);
            if (n->l) s1.push_back(n->l);
            if (n->r) s1.push_back(n->r);
        }
        for (auto it = s2.rbegin(); it != s2.rend(); ++it) v.push_back((*it)->p);
        return v;
    }

    std::vector<Property> levelOrder() const {
        std::vector<Property> v;
        if (!root) return v;
        v.reserve(count);
        std::queue<const Node*> q;
        q.push(root);
        while (!q.empty()) {
            const Node* n = q.front();
            q.pop();
            v.push_back(n->p);
            if (n->l) q.push(n->l);
            if (n->r) q.push(n->r);
        }
        return v;
    }

    // Iterative inclusive range query [lo, hi]
    std::vector<Property> rangeQuery(int lo, int hi) const {
        std::vector<Property> v;
        if (lo > hi || !root) return v;
        std::vector<const Node*> stk;
        const Node* cur = root;
        while (cur || !stk.empty()) {
            while (cur) {
                stk.push_back(cur);
                cur = (cur->p.id > lo) ? cur->l : nullptr;
            }
            cur = stk.back();
            stk.pop_back();
            if (cur->p.id >= lo && cur->p.id <= hi) v.push_back(cur->p);
            cur = (cur->p.id < hi) ? cur->r : nullptr;
        }
        return v;
    }

    ValidationResult validate() const {
        ValidationResult r;
        r.treeType = "BST";
        r.height = height();
        struct Frame { const Node* n; bool hasLo; int lo; bool hasHi; int hi; };
        std::vector<Frame> stk;
        int visited = 0;
        if (root) stk.push_back({root, false, 0, false, 0});
        while (!stk.empty()) {
            Frame f = stk.back();
            stk.pop_back();
            ++visited;
            if ((f.hasLo && f.n->p.id <= f.lo) || (f.hasHi && f.n->p.id >= f.hi)) {
                r.valid = false;
                r.message = "BST ordering violation at key " + std::to_string(f.n->p.id);
                r.nodeCount = visited;
                return r;
            }
            if (f.n->l) stk.push_back({f.n->l, f.hasLo, f.lo, true, f.n->p.id});
            if (f.n->r) stk.push_back({f.n->r, true, f.n->p.id, f.hasHi, f.hi});
        }
        r.nodeCount = visited;
        if (static_cast<std::size_t>(visited) != count) {
            r.valid = false;
            r.message = "BST node count mismatch";
            return r;
        }
        r.checks = {"BST ordering strictly satisfied (left < node < right)", "No duplicate keys", "Node count matches size"};
        return r;
    }

    std::string toJson(int maxNodes = 80) const {
        int emitted = 0;
        std::ostringstream out;
        out << "{"
            << "\"type\":\"bst\","
            << "\"truncated\":" << (count > static_cast<std::size_t>(maxNodes) ? "true" : "false") << ","
            << "\"metrics\":" << metricsToJson(m, height(), count) << ","
            << "\"root\":" << nodeToJson(root, 0, maxNodes, emitted)
            << "}";
        return out.str();
    }
};

// ============================================================================
// 2. Custom AVL Tree — Strict Height-Balanced BST (LL, RR, LR, RL)
// ============================================================================

class AVLTree {
    struct Node {
        Property p;
        Node* l = nullptr;
        Node* r = nullptr;
        int ht = 1;
        explicit Node(const Property& x) : p(x) {}
    };

    Node* root = nullptr;
    std::size_t count = 0;
    mutable Metrics m;

    static int ht(const Node* n) { return n ? n->ht : 0; }
    static int bf(const Node* n) { return n ? ht(n->l) - ht(n->r) : 0; }
    static void update(Node* n) { n->ht = 1 + std::max(ht(n->l), ht(n->r)); }

    static void destroy(Node* n) {
        if (!n) return;
        std::vector<Node*> stk{n};
        while (!stk.empty()) {
            Node* c = stk.back();
            stk.pop_back();
            if (c->l) stk.push_back(c->l);
            if (c->r) stk.push_back(c->r);
            delete c;
        }
    }

    Node* rightRotate(Node* y) {
        Node* x = y->l;
        Node* t2 = x->r;
        x->r = y;
        y->l = t2;
        update(y);
        update(x);
        ++m.rotations;
        return x;
    }

    Node* leftRotate(Node* x) {
        Node* y = x->r;
        Node* t2 = y->l;
        y->l = x;
        x->r = t2;
        update(x);
        update(y);
        ++m.rotations;
        return y;
    }

    Node* rebalance(Node* n, std::string& rotEvent, std::vector<int>& changed) {
        if (!n) return nullptr;
        update(n);
        int b = bf(n);
        if (b > 1) {
            if (bf(n->l) >= 0) {
                rotEvent = "LL rotation (Right rotate at " + std::to_string(n->p.id) + ")";
                changed.push_back(n->p.id);
                return rightRotate(n);
            } else {
                rotEvent = "LR rotation (Left at " + std::to_string(n->l->p.id) + ", Right at " + std::to_string(n->p.id) + ")";
                changed.push_back(n->l->p.id);
                changed.push_back(n->p.id);
                n->l = leftRotate(n->l);
                return rightRotate(n);
            }
        }
        if (b < -1) {
            if (bf(n->r) <= 0) {
                rotEvent = "RR rotation (Left rotate at " + std::to_string(n->p.id) + ")";
                changed.push_back(n->p.id);
                return leftRotate(n);
            } else {
                rotEvent = "RL rotation (Right at " + std::to_string(n->r->p.id) + ", Left at " + std::to_string(n->p.id) + ")";
                changed.push_back(n->r->p.id);
                changed.push_back(n->p.id);
                n->r = rightRotate(n->r);
                return leftRotate(n);
            }
        }
        return n;
    }

    Node* put(Node* n, const Property& p, bool& inserted, OperationResult& trace) {
        if (!n) {
            inserted = true;
            trace.changedKeys.push_back(p.id);
            trace.searchPath.push_back(p.id);
            return new Node(p);
        }
        trace.searchPath.push_back(n->p.id);
        ++m.comparisons;
        if (p.id < n->p.id) n->l = put(n->l, p, inserted, trace);
        else if (p.id > n->p.id) n->r = put(n->r, p, inserted, trace);
        else return n;
        std::string rot;
        Node* out = rebalance(n, rot, trace.changedKeys);
        if (!rot.empty()) trace.event = rot;
        return out;
    }

    Node* minNode(Node* n) const {
        while (n && n->l) n = n->l;
        return n;
    }

    Node* eraseNode(Node* n, int id, bool& erased, OperationResult& trace) {
        if (!n) return nullptr;
        trace.searchPath.push_back(n->p.id);
        ++m.comparisons;
        if (id < n->p.id) n->l = eraseNode(n->l, id, erased, trace);
        else if (id > n->p.id) n->r = eraseNode(n->r, id, erased, trace);
        else {
            erased = true;
            if (!n->l || !n->r) {
                Node* child = n->l ? n->l : n->r;
                delete n;
                return child;
            }
            Node* succ = minNode(n->r);
            n->p = succ->p;
            trace.changedKeys.push_back(n->p.id);
            bool dummy = false;
            OperationResult sub;
            n->r = eraseNode(n->r, succ->p.id, dummy, sub);
        }
        std::string rot;
        Node* out = rebalance(n, rot, trace.changedKeys);
        if (!rot.empty()) trace.event = rot;
        return out;
    }

    static std::string nodeToJson(const Node* n, int depth, int maxNodes, int& emitted) {
        if (!n || emitted >= maxNodes) return "null";
        ++emitted;
        std::ostringstream out;
        out << "{"
            << "\"id\":" << n->p.id << ","
            << "\"name\":\"" << jsonEscape(n->p.name) << "\","
            << "\"price\":" << n->p.price << ","
            << "\"height\":" << n->ht << ","
            << "\"balanceFactor\":" << bf(n) << ","
            << "\"depth\":" << depth << ","
            << "\"left\":" << nodeToJson(n->l, depth + 1, maxNodes, emitted) << ","
            << "\"right\":" << nodeToJson(n->r, depth + 1, maxNodes, emitted)
            << "}";
        return out.str();
    }

public:
    AVLTree() = default;
    ~AVLTree() { destroy(root); }
    AVLTree(const AVLTree&) = delete;
    AVLTree& operator=(const AVLTree&) = delete;

    void clear() { destroy(root); root = nullptr; count = 0; m = {}; }
    std::size_t size() const { return count; }
    bool empty() const { return count == 0; }
    int height() const { return ht(root); }
    const Metrics& metrics() const { return m; }
    void resetMetrics() { m = {}; }

    OperationResult insertWithTrace(const Property& p) {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons, r0 = m.rotations;
        bool ok = false;
        root = put(root, p, ok, res);
        if (ok) {
            ++count;
            ++m.operations;
            if (res.event.empty()) res.event = "Inserted " + std::to_string(p.id) + " (tree remained balanced)";
            m.lastEvent = res.event;
        } else {
            ++m.duplicatesRejected;
            res.event = "Duplicate key rejected: " + std::to_string(p.id);
            m.lastEvent = res.event;
        }
        res.success = ok;
        res.comparisons = m.comparisons - c0;
        res.rotations = m.rotations - r0;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool insert(const Property& p) { return insertWithTrace(p).success; }

    OperationResult searchWithTrace(int id) const {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons;
        const Node* n = root;
        while (n) {
            res.searchPath.push_back(n->p.id);
            ++m.comparisons;
            if (id == n->p.id) {
                res.found = true;
                res.success = true;
                res.record = n->p;
                res.event = "Found property " + std::to_string(id);
                break;
            }
            n = (id < n->p.id) ? n->l : n->r;
        }
        if (!res.found) res.event = "Key " + std::to_string(id) + " not found";
        res.comparisons = m.comparisons - c0;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool search(int id, Property& out) const {
        auto r = searchWithTrace(id);
        if (r.found) out = r.record;
        return r.found;
    }

    OperationResult eraseWithTrace(int id) {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons, r0 = m.rotations;
        bool ok = false;
        root = eraseNode(root, id, ok, res);
        if (ok) {
            --count;
            ++m.operations;
            if (res.event.empty()) res.event = "Deleted " + std::to_string(id) + " (tree remained balanced)";
            m.lastEvent = res.event;
        } else {
            res.event = "Cannot delete: key " + std::to_string(id) + " not found";
        }
        res.success = ok;
        res.comparisons = m.comparisons - c0;
        res.rotations = m.rotations - r0;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool erase(int id) { return eraseWithTrace(id).success; }

    bool minimum(Property& out) const {
        if (!root) return false;
        const Node* n = root;
        while (n->l) n = n->l;
        out = n->p;
        return true;
    }

    bool maximum(Property& out) const {
        if (!root) return false;
        const Node* n = root;
        while (n->r) n = n->r;
        out = n->p;
        return true;
    }

    bool predecessor(int id, Property& out) const {
        const Node* n = root;
        const Node* cand = nullptr;
        while (n) {
            if (n->p.id < id) { cand = n; n = n->r; }
            else n = n->l;
        }
        if (!cand) return false;
        out = cand->p;
        return true;
    }

    bool successor(int id, Property& out) const {
        const Node* n = root;
        const Node* cand = nullptr;
        while (n) {
            if (n->p.id > id) { cand = n; n = n->l; }
            else n = n->r;
        }
        if (!cand) return false;
        out = cand->p;
        return true;
    }

    std::vector<Property> inorder() const {
        std::vector<Property> v;
        v.reserve(count);
        std::vector<const Node*> stk;
        const Node* cur = root;
        while (cur || !stk.empty()) {
            while (cur) { stk.push_back(cur); cur = cur->l; }
            cur = stk.back(); stk.pop_back();
            v.push_back(cur->p);
            cur = cur->r;
        }
        return v;
    }

    std::vector<Property> preorder() const {
        std::vector<Property> v;
        if (!root) return v;
        v.reserve(count);
        std::vector<const Node*> stk{root};
        while (!stk.empty()) {
            const Node* n = stk.back(); stk.pop_back();
            v.push_back(n->p);
            if (n->r) stk.push_back(n->r);
            if (n->l) stk.push_back(n->l);
        }
        return v;
    }

    std::vector<Property> postorder() const {
        std::vector<Property> v;
        if (!root) return v;
        v.reserve(count);
        std::vector<const Node*> s1{root}, s2;
        s2.reserve(count);
        while (!s1.empty()) {
            const Node* n = s1.back(); s1.pop_back();
            s2.push_back(n);
            if (n->l) s1.push_back(n->l);
            if (n->r) s1.push_back(n->r);
        }
        for (auto it = s2.rbegin(); it != s2.rend(); ++it) v.push_back((*it)->p);
        return v;
    }

    std::vector<Property> levelOrder() const {
        std::vector<Property> v;
        if (!root) return v;
        v.reserve(count);
        std::queue<const Node*> q;
        q.push(root);
        while (!q.empty()) {
            const Node* n = q.front(); q.pop();
            v.push_back(n->p);
            if (n->l) q.push(n->l);
            if (n->r) q.push(n->r);
        }
        return v;
    }

    std::vector<Property> rangeQuery(int lo, int hi) const {
        std::vector<Property> v;
        if (lo > hi || !root) return v;
        std::vector<const Node*> stk;
        const Node* cur = root;
        while (cur || !stk.empty()) {
            while (cur) { stk.push_back(cur); cur = (cur->p.id > lo) ? cur->l : nullptr; }
            cur = stk.back(); stk.pop_back();
            if (cur->p.id >= lo && cur->p.id <= hi) v.push_back(cur->p);
            cur = (cur->p.id < hi) ? cur->r : nullptr;
        }
        return v;
    }

    ValidationResult validate() const {
        ValidationResult r;
        r.treeType = "AVL";
        r.height = height();
        int visited = 0;
        std::function<int(const Node*, bool, int, bool, int)> check =
            [&](const Node* n, bool hasLo, int lo, bool hasHi, int hi) -> int {
                if (!n) return 0;
                ++visited;
                if ((hasLo && n->p.id <= lo) || (hasHi && n->p.id >= hi)) {
                    r.valid = false;
                    r.message = "AVL ordering violation at key " + std::to_string(n->p.id);
                    return -1;
                }
                int lh = check(n->l, hasLo, lo, true, n->p.id);
                if (lh < 0) return -1;
                int rh = check(n->r, true, n->p.id, hasHi, hi);
                if (rh < 0) return -1;
                int expectedH = 1 + std::max(lh, rh);
                if (n->ht != expectedH) {
                    r.valid = false;
                    r.message = "AVL stored height mismatch at key " + std::to_string(n->p.id);
                    return -1;
                }
                int b = lh - rh;
                if (b < -1 || b > 1) {
                    r.valid = false;
                    r.message = "AVL balance factor violation (" + std::to_string(b) + ") at key " + std::to_string(n->p.id);
                    return -1;
                }
                return expectedH;
            };
        check(root, false, 0, false, 0);
        r.nodeCount = visited;
        if (r.valid && static_cast<std::size_t>(visited) != count) {
            r.valid = false;
            r.message = "AVL node count mismatch";
        }
        if (r.valid) {
            r.checks = {
                "BST ordering strictly satisfied",
                "Stored heights match computed heights",
                "All balance factors strictly in {-1, 0, +1}"
            };
        }
        return r;
    }

    std::string toJson(int maxNodes = 80) const {
        int emitted = 0;
        std::ostringstream out;
        out << "{"
            << "\"type\":\"avl\","
            << "\"truncated\":" << (count > static_cast<std::size_t>(maxNodes) ? "true" : "false") << ","
            << "\"metrics\":" << metricsToJson(m, height(), count) << ","
            << "\"root\":" << nodeToJson(root, 0, maxNodes, emitted)
            << "}";
        return out.str();
    }
};

// ============================================================================
// 3. Custom Red-Black Tree (CLRS-style with shared black NIL sentinel)
// ============================================================================

class RBTree {
    enum Color { RED, BLACK };
    struct Node {
        Property p;
        Color c;
        Node* l;
        Node* r;
        Node* parent;
        Node(const Property& x, Color color, Node* nilPtr)
            : p(x), c(color), l(nilPtr), r(nilPtr), parent(nilPtr) {}
    };

    Node* nil;
    Node* root;
    std::size_t count = 0;
    mutable Metrics m;

    void leftRotate(Node* x) {
        Node* y = x->r;
        x->r = y->l;
        if (y->l != nil) y->l->parent = x;
        y->parent = x->parent;
        if (x->parent == nil) root = y;
        else if (x == x->parent->l) x->parent->l = y;
        else x->parent->r = y;
        y->l = x;
        x->parent = y;
        ++m.rotations;
    }

    void rightRotate(Node* y) {
        Node* x = y->l;
        y->l = x->r;
        if (x->r != nil) x->r->parent = y;
        x->parent = y->parent;
        if (y->parent == nil) root = x;
        else if (y == y->parent->r) y->parent->r = x;
        else y->parent->l = x;
        x->r = y;
        y->parent = x;
        ++m.rotations;
    }

    void insertFix(Node* z, std::vector<std::string>& events, std::vector<int>& changed) {
        while (z->parent->c == RED) {
            if (z->parent == z->parent->parent->l) {
                Node* y = z->parent->parent->r; // uncle
                if (y->c == RED) {
                    z->parent->c = BLACK;
                    y->c = BLACK;
                    z->parent->parent->c = RED;
                    m.recolorings += 3;
                    changed.push_back(z->parent->p.id);
                    changed.push_back(y->p.id);
                    changed.push_back(z->parent->parent->p.id);
                    events.push_back("Recolor parent/uncle BLACK & grandparent RED");
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->r) {
                        z = z->parent;
                        leftRotate(z);
                        events.push_back("Left rotate at " + std::to_string(z->p.id));
                    }
                    z->parent->c = BLACK;
                    z->parent->parent->c = RED;
                    m.recolorings += 2;
                    changed.push_back(z->parent->p.id);
                    changed.push_back(z->parent->parent->p.id);
                    rightRotate(z->parent->parent);
                    events.push_back("Recolor + Right rotate at " + std::to_string(z->parent->r->p.id));
                }
            } else {
                Node* y = z->parent->parent->l; // uncle
                if (y->c == RED) {
                    z->parent->c = BLACK;
                    y->c = BLACK;
                    z->parent->parent->c = RED;
                    m.recolorings += 3;
                    changed.push_back(z->parent->p.id);
                    changed.push_back(y->p.id);
                    changed.push_back(z->parent->parent->p.id);
                    events.push_back("Recolor parent/uncle BLACK & grandparent RED");
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->l) {
                        z = z->parent;
                        rightRotate(z);
                        events.push_back("Right rotate at " + std::to_string(z->p.id));
                    }
                    z->parent->c = BLACK;
                    z->parent->parent->c = RED;
                    m.recolorings += 2;
                    changed.push_back(z->parent->p.id);
                    changed.push_back(z->parent->parent->p.id);
                    leftRotate(z->parent->parent);
                    events.push_back("Recolor + Left rotate at " + std::to_string(z->parent->l->p.id));
                }
            }
        }
        if (root->c != BLACK) {
            root->c = BLACK;
            ++m.recolorings;
        }
    }

    void transplant(Node* u, Node* v) {
        if (u->parent == nil) root = v;
        else if (u == u->parent->l) u->parent->l = v;
        else u->parent->r = v;
        v->parent = u->parent;
    }

    Node* minimumNode(Node* n) const {
        while (n->l != nil) n = n->l;
        return n;
    }

    void deleteFix(Node* x, std::vector<std::string>& events) {
        while (x != root && x->c == BLACK) {
            if (x == x->parent->l) {
                Node* w = x->parent->r;
                if (w->c == RED) {
                    w->c = BLACK;
                    x->parent->c = RED;
                    m.recolorings += 2;
                    leftRotate(x->parent);
                    events.push_back("Delete fix: Case 1 left rotate");
                    w = x->parent->r;
                }
                if (w->l->c == BLACK && w->r->c == BLACK) {
                    w->c = RED;
                    ++m.recolorings;
                    x = x->parent;
                    events.push_back("Delete fix: Case 2 recolor sibling RED");
                } else {
                    if (w->r->c == BLACK) {
                        w->l->c = BLACK;
                        w->c = RED;
                        m.recolorings += 2;
                        rightRotate(w);
                        events.push_back("Delete fix: Case 3 right rotate sibling");
                        w = x->parent->r;
                    }
                    w->c = x->parent->c;
                    x->parent->c = BLACK;
                    w->r->c = BLACK;
                    m.recolorings += 2;
                    leftRotate(x->parent);
                    events.push_back("Delete fix: Case 4 left rotate parent");
                    x = root;
                }
            } else {
                Node* w = x->parent->l;
                if (w->c == RED) {
                    w->c = BLACK;
                    x->parent->c = RED;
                    m.recolorings += 2;
                    rightRotate(x->parent);
                    events.push_back("Delete fix: Case 1 right rotate");
                    w = x->parent->l;
                }
                if (w->r->c == BLACK && w->l->c == BLACK) {
                    w->c = RED;
                    ++m.recolorings;
                    x = x->parent;
                    events.push_back("Delete fix: Case 2 recolor sibling RED");
                } else {
                    if (w->l->c == BLACK) {
                        w->r->c = BLACK;
                        w->c = RED;
                        m.recolorings += 2;
                        leftRotate(w);
                        events.push_back("Delete fix: Case 3 left rotate sibling");
                        w = x->parent->l;
                    }
                    w->c = x->parent->c;
                    x->parent->c = BLACK;
                    w->l->c = BLACK;
                    m.recolorings += 2;
                    rightRotate(x->parent);
                    events.push_back("Delete fix: Case 4 right rotate parent");
                    x = root;
                }
            }
        }
        x->c = BLACK;
    }

    void destroySubtree(Node* start) {
        if (start == nil) return;
        std::vector<Node*> stk{start};
        while (!stk.empty()) {
            Node* c = stk.back();
            stk.pop_back();
            if (c->l != nil) stk.push_back(c->l);
            if (c->r != nil) stk.push_back(c->r);
            delete c;
        }
    }

    std::string nodeToJson(const Node* n, int depth, int maxNodes, int& emitted) const {
        if (n == nil || emitted >= maxNodes) return "null";
        ++emitted;
        std::ostringstream out;
        out << "{"
            << "\"id\":" << n->p.id << ","
            << "\"name\":\"" << jsonEscape(n->p.name) << "\","
            << "\"price\":" << n->p.price << ","
            << "\"color\":\"" << (n->c == RED ? "RED" : "BLACK") << "\","
            << "\"depth\":" << depth << ","
            << "\"left\":" << nodeToJson(n->l, depth + 1, maxNodes, emitted) << ","
            << "\"right\":" << nodeToJson(n->r, depth + 1, maxNodes, emitted)
            << "}";
        return out.str();
    }

public:
    RBTree() {
        nil = new Node(Property{}, BLACK, nullptr);
        nil->l = nil->r = nil->parent = nil;
        root = nil;
    }
    ~RBTree() { destroySubtree(root); delete nil; }
    RBTree(const RBTree&) = delete;
    RBTree& operator=(const RBTree&) = delete;

    void clear() { destroySubtree(root); root = nil; count = 0; m = {}; }
    std::size_t size() const { return count; }
    bool empty() const { return count == 0; }
    const Metrics& metrics() const { return m; }
    void resetMetrics() { m = {}; }

    int height() const {
        if (root == nil) return 0;
        int maxH = 0;
        std::queue<std::pair<const Node*, int>> q;
        q.push({root, 1});
        while (!q.empty()) {
            auto [n, d] = q.front(); q.pop();
            if (d > maxH) maxH = d;
            if (n->l != nil) q.push({n->l, d + 1});
            if (n->r != nil) q.push({n->r, d + 1});
        }
        return maxH;
    }

    OperationResult insertWithTrace(const Property& p) {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons, r0 = m.rotations, rec0 = m.recolorings;
        Node* y = nil;
        Node* x = root;
        while (x != nil) {
            y = x;
            res.searchPath.push_back(x->p.id);
            ++m.comparisons;
            if (p.id == x->p.id) {
                ++m.duplicatesRejected;
                res.success = false;
                res.event = "Duplicate key rejected: " + std::to_string(p.id);
                res.comparisons = m.comparisons - c0;
                res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
                return res;
            }
            x = (p.id < x->p.id) ? x->l : x->r;
        }
        Node* z = new Node(p, RED, nil);
        z->parent = y;
        if (y == nil) root = z;
        else if (p.id < y->p.id) y->l = z;
        else y->r = z;

        std::vector<std::string> events;
        res.changedKeys.push_back(p.id);
        insertFix(z, events, res.changedKeys);
        ++count;
        ++m.operations;
        res.success = true;
        res.searchPath.push_back(p.id);
        res.comparisons = m.comparisons - c0;
        res.rotations = m.rotations - r0;
        res.recolorings = m.recolorings - rec0;
        res.event = events.empty() ? ("Inserted " + std::to_string(p.id) + " (root black / valid RED child)") : events.back();
        m.lastEvent = res.event;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool insert(const Property& p) { return insertWithTrace(p).success; }

    OperationResult searchWithTrace(int id) const {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons;
        const Node* n = root;
        while (n != nil) {
            res.searchPath.push_back(n->p.id);
            ++m.comparisons;
            if (id == n->p.id) {
                res.found = true;
                res.success = true;
                res.record = n->p;
                res.event = "Found property " + std::to_string(id);
                break;
            }
            n = (id < n->p.id) ? n->l : n->r;
        }
        if (!res.found) res.event = "Key " + std::to_string(id) + " not found";
        res.comparisons = m.comparisons - c0;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool search(int id, Property& out) const {
        auto r = searchWithTrace(id);
        if (r.found) out = r.record;
        return r.found;
    }

    OperationResult eraseWithTrace(int id) {
        auto t0 = std::chrono::steady_clock::now();
        OperationResult res;
        std::uint64_t c0 = m.comparisons, r0 = m.rotations, rec0 = m.recolorings;
        Node* z = root;
        while (z != nil && z->p.id != id) {
            res.searchPath.push_back(z->p.id);
            ++m.comparisons;
            z = (id < z->p.id) ? z->l : z->r;
        }
        if (z == nil) {
            res.success = false;
            res.event = "Cannot delete: key " + std::to_string(id) + " not found";
            res.comparisons = m.comparisons - c0;
            res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
            return res;
        }
        ++m.comparisons;
        res.searchPath.push_back(z->p.id);

        Node* y = z;
        Color original = y->c;
        Node* x = nil;
        if (z->l == nil) {
            x = z->r;
            transplant(z, z->r);
        } else if (z->r == nil) {
            x = z->l;
            transplant(z, z->l);
        } else {
            y = minimumNode(z->r);
            original = y->c;
            x = y->r;
            if (y->parent == z) x->parent = y;
            else {
                transplant(y, y->r);
                y->r = z->r;
                y->r->parent = y;
            }
            transplant(z, y);
            y->l = z->l;
            y->l->parent = y;
            y->c = z->c;
            res.changedKeys.push_back(y->p.id);
        }
        delete z;
        std::vector<std::string> events;
        if (original == BLACK) deleteFix(x, events);
        --count;
        ++m.operations;
        res.success = true;
        res.comparisons = m.comparisons - c0;
        res.rotations = m.rotations - r0;
        res.recolorings = m.recolorings - rec0;
        res.event = events.empty() ? ("Deleted " + std::to_string(id) + " (red node removed; black-height preserved)") : events.back();
        m.lastEvent = res.event;
        res.elapsedUs = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count();
        return res;
    }

    bool erase(int id) { return eraseWithTrace(id).success; }

    bool minimum(Property& out) const {
        if (root == nil) return false;
        out = minimumNode(root)->p;
        return true;
    }

    bool maximum(Property& out) const {
        if (root == nil) return false;
        const Node* n = root;
        while (n->r != nil) n = n->r;
        out = n->p;
        return true;
    }

    bool predecessor(int id, Property& out) const {
        const Node* n = root;
        const Node* cand = nil;
        while (n != nil) {
            if (n->p.id < id) { cand = n; n = n->r; }
            else n = n->l;
        }
        if (cand == nil) return false;
        out = cand->p;
        return true;
    }

    bool successor(int id, Property& out) const {
        const Node* n = root;
        const Node* cand = nil;
        while (n != nil) {
            if (n->p.id > id) { cand = n; n = n->l; }
            else n = n->r;
        }
        if (cand == nil) return false;
        out = cand->p;
        return true;
    }

    std::vector<Property> inorder() const {
        std::vector<Property> v;
        v.reserve(count);
        std::vector<const Node*> stk;
        const Node* cur = root;
        while (cur != nil || !stk.empty()) {
            while (cur != nil) { stk.push_back(cur); cur = cur->l; }
            cur = stk.back(); stk.pop_back();
            v.push_back(cur->p);
            cur = cur->r;
        }
        return v;
    }

    std::vector<Property> preorder() const {
        std::vector<Property> v;
        if (root == nil) return v;
        v.reserve(count);
        std::vector<const Node*> stk{root};
        while (!stk.empty()) {
            const Node* n = stk.back(); stk.pop_back();
            v.push_back(n->p);
            if (n->r != nil) stk.push_back(n->r);
            if (n->l != nil) stk.push_back(n->l);
        }
        return v;
    }

    std::vector<Property> postorder() const {
        std::vector<Property> v;
        if (root == nil) return v;
        v.reserve(count);
        std::vector<const Node*> s1{root}, s2;
        s2.reserve(count);
        while (!s1.empty()) {
            const Node* n = s1.back(); s1.pop_back();
            s2.push_back(n);
            if (n->l != nil) s1.push_back(n->l);
            if (n->r != nil) s1.push_back(n->r);
        }
        for (auto it = s2.rbegin(); it != s2.rend(); ++it) v.push_back((*it)->p);
        return v;
    }

    std::vector<Property> levelOrder() const {
        std::vector<Property> v;
        if (root == nil) return v;
        v.reserve(count);
        std::queue<const Node*> q;
        q.push(root);
        while (!q.empty()) {
            const Node* n = q.front(); q.pop();
            v.push_back(n->p);
            if (n->l != nil) q.push(n->l);
            if (n->r != nil) q.push(n->r);
        }
        return v;
    }

    std::vector<Property> rangeQuery(int lo, int hi) const {
        std::vector<Property> v;
        if (lo > hi || root == nil) return v;
        std::vector<const Node*> stk;
        const Node* cur = root;
        while (cur != nil || !stk.empty()) {
            while (cur != nil) { stk.push_back(cur); cur = (cur->p.id > lo) ? cur->l : nil; }
            cur = stk.back(); stk.pop_back();
            if (cur->p.id >= lo && cur->p.id <= hi) v.push_back(cur->p);
            cur = (cur->p.id < hi) ? cur->r : nil;
        }
        return v;
    }

    ValidationResult validate() const {
        ValidationResult r;
        r.treeType = "Red-Black";
        r.height = height();
        if (nil->c != BLACK) {
            r.valid = false;
            r.message = "NIL sentinel is not BLACK";
            return r;
        }
        if (root != nil && root->c != BLACK) {
            r.valid = false;
            r.message = "Root is not BLACK";
            return r;
        }
        int visited = 0;
        int refBH = -1;
        std::function<bool(const Node*, bool, int, bool, int, int)> check =
            [&](const Node* n, bool hasLo, int lo, bool hasHi, int hi, int blackCount) -> bool {
                if (n == nil) {
                    if (refBH == -1) refBH = blackCount;
                    else if (blackCount != refBH) {
                        r.valid = false;
                        r.message = "Black-height mismatch across root-to-NIL paths";
                        return false;
                    }
                    return true;
                }
                ++visited;
                if ((hasLo && n->p.id <= lo) || (hasHi && n->p.id >= hi)) {
                    r.valid = false;
                    r.message = "RB BST ordering violation at key " + std::to_string(n->p.id);
                    return false;
                }
                if (n->c == RED && (n->l->c == RED || n->r->c == RED)) {
                    r.valid = false;
                    r.message = "Red-Red parent-child violation at key " + std::to_string(n->p.id);
                    return false;
                }
                int nextB = blackCount + (n->c == BLACK ? 1 : 0);
                return check(n->l, hasLo, lo, true, n->p.id, nextB) &&
                       check(n->r, true, n->p.id, hasHi, hi, nextB);
            };
        check(root, false, 0, false, 0, 0);
        r.nodeCount = visited;
        r.blackHeight = refBH == -1 ? 0 : refBH;
        if (r.valid && static_cast<std::size_t>(visited) != count) {
            r.valid = false;
            r.message = "RB node count mismatch";
        }
        if (r.valid) {
            r.checks = {
                "BST ordering strictly satisfied",
                "Root and NIL sentinel are BLACK",
                "No Red-Red parent-child violations",
                "Equal black-height (" + std::to_string(r.blackHeight) + ") on all root-to-NIL paths"
            };
        }
        return r;
    }

    std::string toJson(int maxNodes = 80) const {
        int emitted = 0;
        std::ostringstream out;
        out << "{"
            << "\"type\":\"rb\","
            << "\"truncated\":" << (count > static_cast<std::size_t>(maxNodes) ? "true" : "false") << ","
            << "\"metrics\":" << metricsToJson(m, height(), count) << ","
            << "\"root\":" << nodeToJson(root, 0, maxNodes, emitted)
            << "}";
        return out.str();
    }
};
