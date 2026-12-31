// ============================================
// MEMBER 1: 01_BST.cpp
// Responsibility: Complete custom iterative
//   Binary Search Tree (BST) implementation.
//   NO std::map / std::set used.
// ============================================

#include "common/tree_interface.hpp"
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using std::cout;
using std::pair;
using std::queue;
using std::size_t;
using std::string;
using std::to_string;
using std::vector;

// ============================================
// 1. BST CLASS DEFINITION
// ============================================
class BST final : public ITree {
    // Each node stores one Property and pointers to left/right children
    struct Node {
        Property data;
        Node* left = nullptr;
        Node* right = nullptr;
        explicit Node(const Property& p) : data(p) {}
    };

    Node* root = nullptr;     // Pointer to top node (nullptr if tree is empty)
    size_t count = 0;         // Number of stored property records
    mutable Metrics stats;    // Comparison and operation counters

    // Iterative cleanup prevents stack overflow on 200,000+ skewed nodes
    static void destroyIterative(Node* start) {
        if (!start) return;
        vector<Node*> stack{start};
        while (!stack.empty()) {
            Node* node = stack.back();
            stack.pop_back();
            if (node->left) stack.push_back(node->left);
            if (node->right) stack.push_back(node->right);
            delete node;
        }
    }

public:
    BST() = default;
    ~BST() override { destroyIterative(root); }

    void clear() override {
        destroyIterative(root);
        root = nullptr;
        count = 0;
        stats = {};
    }

    size_t size() const override { return count; }
    const Metrics& metrics() const override { return stats; }
    void resetMetrics() override { stats = {}; }

    // ============================================
    // 2. INSERTION (Iterative — stack-safe)
    // ============================================
    bool insert(const Property& property) override {
        // Case 1: Empty tree -> new node becomes root
        if (!root) {
            root = new Node(property);
            ++count;
            ++stats.operations;
            return true;
        }

        // Case 2: Walk down comparing keys until we find a nullptr slot
        Node* current = root;
        Node* parent = nullptr;
        while (current) {
            parent = current;
            ++stats.comparisons;
            if (property.id == current->data.id) {
                ++stats.duplicatesRejected; // Reject duplicate primary keys
                return false;
            }
            current = (property.id < current->data.id) ? current->left : current->right;
        }

        // Attach new node to left or right of parent
        Node* newNode = new Node(property);
        if (property.id < parent->data.id) parent->left = newNode;
        else parent->right = newNode;
        ++count;
        ++stats.operations;
        return true;
    }

    // ============================================
    // 3. SEARCHING
    // ============================================
    bool search(int id, Property& out) const override {
        Node* current = root;
        while (current) {
            ++stats.comparisons;
            if (id == current->data.id) {
                out = current->data; // Copy found record to caller
                return true;
            }
            current = (id < current->data.id) ? current->left : current->right;
        }
        return false;
    }

    // ============================================
    // 4. DELETION (Leaf, 1-child, 2-child, Root)
    // ============================================
    bool erase(int id) override {
        Node* current = root;
        Node* parent = nullptr;

        // Locate the target node and its parent
        while (current && current->data.id != id) {
            parent = current;
            ++stats.comparisons;
            current = (id < current->data.id) ? current->left : current->right;
        }
        if (!current) return false;
        ++stats.comparisons;

        // Case A: Node has TWO children -> replace with inorder successor
        if (current->left && current->right) {
            Node* succParent = current;
            Node* succ = current->right;
            while (succ->left) {
                succParent = succ;
                succ = succ->left;
            }
            current->data = succ->data; // Copy successor data up
            Node* child = succ->right;
            if (succParent->left == succ) succParent->left = child;
            else succParent->right = child;
            delete succ;
        } else {
            // Case B/C: Leaf (0 children) or 1 child
            Node* child = current->left ? current->left : current->right;
            if (!parent) root = child; // Deleting the root
            else if (parent->left == current) parent->left = child;
            else parent->right = child;
            delete current;
        }
        --count;
        ++stats.operations;
        return true;
    }

    // ============================================
    // 5. HEIGHT, MIN, MAX, PREDECESSOR, SUCCESSOR
    // ============================================
    int height() const override {
        if (!root) return 0;
        int maxH = 0;
        queue<pair<const Node*, int>> q;
        q.push({root, 1});
        while (!q.empty()) {
            auto [node, depth] = q.front();
            q.pop();
            if (depth > maxH) maxH = depth;
            if (node->left) q.push({node->left, depth + 1});
            if (node->right) q.push({node->right, depth + 1});
        }
        return maxH;
    }

    bool minimum(Property& out) const override {
        if (!root) return false;
        const Node* n = root;
        while (n->left) n = n->left;
        out = n->data;
        return true;
    }

    bool maximum(Property& out) const override {
        if (!root) return false;
        const Node* n = root;
        while (n->right) n = n->right;
        out = n->data;
        return true;
    }

    bool predecessor(int id, Property& out) const override {
        const Node* n = root;
        const Node* candidate = nullptr;
        while (n) {
            if (n->data.id < id) { candidate = n; n = n->right; }
            else n = n->left;
        }
        if (!candidate) return false;
        out = candidate->data;
        return true;
    }

    bool successor(int id, Property& out) const override {
        const Node* n = root;
        const Node* candidate = nullptr;
        while (n) {
            if (n->data.id > id) { candidate = n; n = n->left; }
            else n = n->right;
        }
        if (!candidate) return false;
        out = candidate->data;
        return true;
    }

    // ============================================
    // 6. RANGE QUERY & TRAVERSALS
    // ============================================
    vector<Property> rangeQuery(int lo, int hi) const override {
        vector<Property> result;
        if (lo > hi || !root) return result;
        vector<const Node*> stack;
        const Node* cur = root;
        while (cur || !stack.empty()) {
            while (cur) {
                stack.push_back(cur);
                cur = (cur->data.id > lo) ? cur->left : nullptr;
            }
            cur = stack.back();
            stack.pop_back();
            if (cur->data.id >= lo && cur->data.id <= hi) result.push_back(cur->data);
            cur = (cur->data.id < hi) ? cur->right : nullptr;
        }
        return result;
    }

    vector<Property> inorder() const override {
        vector<Property> out;
        out.reserve(count);
        vector<const Node*> stack;
        const Node* cur = root;
        while (cur || !stack.empty()) {
            while (cur) { stack.push_back(cur); cur = cur->left; }
            cur = stack.back(); stack.pop_back();
            out.push_back(cur->data);
            cur = cur->right;
        }
        return out;
    }

    vector<Property> preorder() const override {
        vector<Property> out;
        if (!root) return out;
        vector<const Node*> stack{root};
        while (!stack.empty()) {
            const Node* n = stack.back(); stack.pop_back();
            out.push_back(n->data);
            if (n->right) stack.push_back(n->right);
            if (n->left) stack.push_back(n->left);
        }
        return out;
    }

    vector<Property> postorder() const override {
        vector<Property> out;
        if (!root) return out;
        vector<const Node*> s1{root}, s2;
        while (!s1.empty()) {
            const Node* n = s1.back(); s1.pop_back();
            s2.push_back(n);
            if (n->left) s1.push_back(n->left);
            if (n->right) s1.push_back(n->right);
        }
        for (auto it = s2.rbegin(); it != s2.rend(); ++it) out.push_back((*it)->data);
        return out;
    }

    vector<Property> levelOrder() const override {
        vector<Property> out;
        if (!root) return out;
        queue<const Node*> q;
        q.push(root);
        while (!q.empty()) {
            const Node* n = q.front(); q.pop();
            out.push_back(n->data);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
        return out;
    }

    // ============================================
    // 7. BST ORDERING VALIDATOR (Iterative)
    // ============================================
    ValidationReport validate() const override {
        ValidationReport report;
        report.treeName = "BST";
        report.height = height();
        struct Frame { const Node* n; bool hasLo; int lo; bool hasHi; int hi; };
        vector<Frame> stack;
        int visited = 0;
        if (root) stack.push_back({root, false, 0, false, 0});
        while (!stack.empty()) {
            Frame f = stack.back(); stack.pop_back();
            ++visited;
            if ((f.hasLo && f.n->data.id <= f.lo) || (f.hasHi && f.n->data.id >= f.hi)) {
                report.valid = false;
                report.message = "Ordering violation at ID " + to_string(f.n->data.id);
                report.nodeCount = visited;
                return report;
            }
            if (f.n->left) stack.push_back({f.n->left, f.hasLo, f.lo, true, f.n->data.id});
            if (f.n->right) stack.push_back({f.n->right, true, f.n->data.id, f.hasHi, f.hi});
        }
        report.nodeCount = visited;
        if (static_cast<size_t>(visited) != count) {
            report.valid = false;
            report.message = "Node count mismatch";
            return report;
        }
        report.checks = {"Strict BST ordering (left < node < right)", "No duplicate keys", "Exact node count"};
        return report;
    }
};

ITree* createBST() { return new BST(); }

// Standalone demo: compile with -DMEMBER1_DEMO
#ifdef MEMBER1_DEMO
int main() {
    ITree* bst = createBST();
    for (int id : {1004, 1002, 1006, 1001, 1003, 1005, 1007}) bst->insert(Property(id, "Prop"));
    Property p;
    cout << "Member 1 BST Demo | size=" << bst->size() << ", height=" << bst->height() << "\n";
    cout << "Search 1003: " << (bst->search(1003, p) ? "FOUND" : "MISSING") << "\n";
    bst->erase(1004);
    cout << "After deleting root 1004 -> valid=" << bst->validate().valid << ", size=" << bst->size() << "\n";
    delete bst;
    return 0;
}
#endif
