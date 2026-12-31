// ============================================
// MEMBER 2: 02_AVL.cpp
// Responsibility: Complete custom height-balanced
//   AVL Tree with LL, RR, LR, and RL rotations.
// ============================================

#include "common/tree_interface.hpp"
#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

using std::cout;
using std::function;
using std::max;
using std::queue;
using std::size_t;
using std::to_string;
using std::vector;

class AVLTree final : public ITree {
    struct Node {
        Property data;
        Node* left = nullptr;
        Node* right = nullptr;
        int ht = 1; // Cached subtree height (leaf = 1)
        explicit Node(const Property& p) : data(p) {}
    };

    Node* root = nullptr;
    size_t count = 0;
    mutable Metrics stats;

    // Height and balance factor helpers
    static int getHeight(const Node* n) { return n ? n->ht : 0; }
    static int getBalanceFactor(const Node* n) { return n ? getHeight(n->left) - getHeight(n->right) : 0; }
    static void updateHeight(Node* n) { n->ht = 1 + max(getHeight(n->left), getHeight(n->right)); }

    static void destroy(Node* start) {
        if (!start) return;
        vector<Node*> stack{start};
        while (!stack.empty()) {
            Node* n = stack.back(); stack.pop_back();
            if (n->left) stack.push_back(n->left);
            if (n->right) stack.push_back(n->right);
            delete n;
        }
    }

    // ============================================
    // 1. ROTATIONS (LL Right / RR Left)
    // ============================================
    Node* rotateRight(Node* y) {
        Node* x = y->left;     // x moves up as new root
        Node* t2 = x->right;   // Save inner subtree
        x->right = y;          // Place y below x
        y->left = t2;          // Reattach inner subtree
        updateHeight(y);       // Always update lower node first
        updateHeight(x);       // Then update new subtree root
        ++stats.rotations;
        return x;
    }

    Node* rotateLeft(Node* x) {
        Node* y = x->right;    // y moves up as new root
        Node* t2 = y->left;    // Save inner subtree
        y->left = x;           // Place x below y
        x->right = t2;         // Reattach inner subtree
        updateHeight(x);       // Update lower node first
        updateHeight(y);       // Then update new subtree root
        ++stats.rotations;
        return y;
    }

    // ============================================
    // 2. REBALANCING (LL, LR, RR, RL)
    // ============================================
    Node* rebalance(Node* node) {
        if (!node) return nullptr;
        updateHeight(node);
        int bf = getBalanceFactor(node);

        if (bf > 1) {
            if (getBalanceFactor(node->left) < 0) node->left = rotateLeft(node->left); // LR
            return rotateRight(node); // LL (or second step of LR)
        }
        if (bf < -1) {
            if (getBalanceFactor(node->right) > 0) node->right = rotateRight(node->right); // RL
            return rotateLeft(node); // RR (or second step of RL)
        }
        return node;
    }

    Node* insertRec(Node* node, const Property& p, bool& inserted) {
        if (!node) { inserted = true; return new Node(p); }
        ++stats.comparisons;
        if (p.id < node->data.id) node->left = insertRec(node->left, p, inserted);
        else if (p.id > node->data.id) node->right = insertRec(node->right, p, inserted);
        else { ++stats.duplicatesRejected; return node; }
        return rebalance(node);
    }

    Node* deleteRec(Node* node, int id, bool& erased) {
        if (!node) return nullptr;
        ++stats.comparisons;
        if (id < node->data.id) node->left = deleteRec(node->left, id, erased);
        else if (id > node->data.id) node->right = deleteRec(node->right, id, erased);
        else {
            erased = true;
            if (!node->left || !node->right) {
                Node* child = node->left ? node->left : node->right;
                delete node;
                return child;
            }
            Node* succ = node->right;
            while (succ->left) succ = succ->left;
            node->data = succ->data;
            bool dummy = false;
            node->right = deleteRec(node->right, succ->data.id, dummy);
        }
        return rebalance(node);
    }

public:
    AVLTree() = default;
    ~AVLTree() override { destroy(root); }

    void clear() override { destroy(root); root = nullptr; count = 0; stats = {}; }
    size_t size() const override { return count; }
    int height() const override { return getHeight(root); }
    const Metrics& metrics() const override { return stats; }
    void resetMetrics() override { stats = {}; }

    bool insert(const Property& property) override {
        bool ok = false;
        root = insertRec(root, property, ok);
        if (ok) { ++count; ++stats.operations; }
        return ok;
    }

    bool search(int id, Property& out) const override {
        Node* n = root;
        while (n) {
            ++stats.comparisons;
            if (id == n->data.id) { out = n->data; return true; }
            n = (id < n->data.id) ? n->left : n->right;
        }
        return false;
    }

    bool erase(int id) override {
        bool ok = false;
        root = deleteRec(root, id, ok);
        if (ok) { --count; ++stats.operations; }
        return ok;
    }

    bool minimum(Property& out) const override {
        if (!root) return false;
        Node* n = root; while (n->left) n = n->left; out = n->data; return true;
    }

    bool maximum(Property& out) const override {
        if (!root) return false;
        Node* n = root; while (n->right) n = n->right; out = n->data; return true;
    }

    bool predecessor(int id, Property& out) const override {
        Node* n = root; Node* cand = nullptr;
        while (n) { if (n->data.id < id) { cand = n; n = n->right; } else n = n->left; }
        if (!cand) return false; out = cand->data; return true;
    }

    bool successor(int id, Property& out) const override {
        Node* n = root; Node* cand = nullptr;
        while (n) { if (n->data.id > id) { cand = n; n = n->left; } else n = n->right; }
        if (!cand) return false; out = cand->data; return true;
    }

    vector<Property> rangeQuery(int lo, int hi) const override {
        vector<Property> result;
        if (lo > hi || !root) return result;
        vector<const Node*> stack; const Node* cur = root;
        while (cur || !stack.empty()) {
            while (cur) { stack.push_back(cur); cur = (cur->data.id > lo) ? cur->left : nullptr; }
            cur = stack.back(); stack.pop_back();
            if (cur->data.id >= lo && cur->data.id <= hi) result.push_back(cur->data);
            cur = (cur->data.id < hi) ? cur->right : nullptr;
        }
        return result;
    }

    vector<Property> inorder() const override {
        vector<Property> out; vector<const Node*> stack; const Node* cur = root;
        while (cur || !stack.empty()) {
            while (cur) { stack.push_back(cur); cur = cur->left; }
            cur = stack.back(); stack.pop_back();
            out.push_back(cur->data); cur = cur->right;
        }
        return out;
    }

    vector<Property> preorder() const override {
        vector<Property> out; if (!root) return out;
        vector<const Node*> stack{root};
        while (!stack.empty()) {
            const Node* n = stack.back(); stack.pop_back(); out.push_back(n->data);
            if (n->right) stack.push_back(n->right); if (n->left) stack.push_back(n->left);
        }
        return out;
    }

    vector<Property> postorder() const override {
        vector<Property> out; if (!root) return out;
        vector<const Node*> s1{root}, s2;
        while (!s1.empty()) {
            const Node* n = s1.back(); s1.pop_back(); s2.push_back(n);
            if (n->left) s1.push_back(n->left); if (n->right) s1.push_back(n->right);
        }
        for (auto it = s2.rbegin(); it != s2.rend(); ++it) out.push_back((*it)->data);
        return out;
    }

    vector<Property> levelOrder() const override {
        vector<Property> out; if (!root) return out;
        queue<const Node*> q; q.push(root);
        while (!q.empty()) {
            const Node* n = q.front(); q.pop(); out.push_back(n->data);
            if (n->left) q.push(n->left); if (n->right) q.push(n->right);
        }
        return out;
    }

    // ============================================
    // 3. AVL INVARIANT VALIDATOR
    // ============================================
    ValidationReport validate() const override {
        ValidationReport report;
        report.treeName = "AVL";
        report.height = height();
        int visited = 0;

        function<int(const Node*, bool, int, bool, int)> check =
            [&](const Node* n, bool hasLo, int lo, bool hasHi, int hi) -> int {
                if (!n) return 0;
                ++visited;
                if ((hasLo && n->data.id <= lo) || (hasHi && n->data.id >= hi)) {
                    report.valid = false;
                    report.message = "AVL ordering violation at ID " + to_string(n->data.id);
                    return -1;
                }
                int lh = check(n->left, hasLo, lo, true, n->data.id);
                if (lh < 0) return -1;
                int rh = check(n->right, true, n->data.id, hasHi, hi);
                if (rh < 0) return -1;
                int expectedH = 1 + max(lh, rh);
                if (n->ht != expectedH) {
                    report.valid = false;
                    report.message = "Stored height mismatch at ID " + to_string(n->data.id);
                    return -1;
                }
                if (lh - rh < -1 || lh - rh > 1) {
                    report.valid = false;
                    report.message = "Balance factor violation at ID " + to_string(n->data.id);
                    return -1;
                }
                return expectedH;
            };

        check(root, false, 0, false, 0);
        report.nodeCount = visited;
        if (report.valid) {
            report.checks = {"BST ordering satisfied", "Stored heights accurate", "All balance factors in {-1, 0, +1}"};
        }
        return report;
    }
};

ITree* createAVLTree() { return new AVLTree(); }

#ifdef MEMBER2_DEMO
int main() {
    ITree* avl = createAVLTree();
    for (int id : {10, 20, 30, 40, 50, 25}) avl->insert(Property(id, "Prop"));
    cout << "Member 2 AVL Demo | height=" << avl->height()
         << ", rotations=" << avl->metrics().rotations
         << ", valid=" << avl->validate().valid << "\n";
    avl->erase(40);
    cout << "After deleting 40 -> height=" << avl->height()
         << ", valid=" << avl->validate().valid << "\n";
    delete avl;
    return 0;
}
#endif
