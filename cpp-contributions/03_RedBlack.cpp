// ============================================
// MEMBER 3: 03_RedBlack.cpp
// Responsibility: Complete CLRS Red-Black Tree
//   with shared black NIL sentinel, insert and
//   delete fix-ups, rotations, and validation.
// ============================================

#include "common/tree_interface.hpp"
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

using std::cout;
using std::function;
using std::pair;
using std::queue;
using std::size_t;
using std::to_string;
using std::vector;

class RBTree final : public ITree {
    enum Color { RED, BLACK };

    struct Node {
        Property data;
        Color color;
        Node* left;
        Node* right;
        Node* parent;
        Node(const Property& p, Color c, Node* nilPtr)
            : data(p), color(c), left(nilPtr), right(nilPtr), parent(nilPtr) {}
    };

    Node* nil;                // Shared black NIL sentinel for all missing children
    Node* root;               // Always BLACK when non-empty
    size_t count = 0;
    mutable Metrics stats;

    // ============================================
    // 1. ROTATIONS (Left & Right)
    // ============================================
    void leftRotate(Node* x) {
        Node* y = x->right;
        x->right = y->left;
        if (y->left != nil) y->left->parent = x;
        y->parent = x->parent;
        if (x->parent == nil) root = y;
        else if (x == x->parent->left) x->parent->left = y;
        else x->parent->right = y;
        y->left = x;
        x->parent = y;
        ++stats.rotations;
    }

    void rightRotate(Node* y) {
        Node* x = y->left;
        y->left = x->right;
        if (x->right != nil) x->right->parent = y;
        x->parent = y->parent;
        if (y->parent == nil) root = x;
        else if (y == y->parent->right) y->parent->right = x;
        else y->parent->left = x;
        x->right = y;
        y->parent = x;
        ++stats.rotations;
    }

    // ============================================
    // 2. INSERTION FIX-UP (CLRS Cases 1, 2, 3)
    // ============================================
    void fixInsert(Node* z) {
        while (z->parent->color == RED) {
            if (z->parent == z->parent->parent->left) {
                Node* uncle = z->parent->parent->right;
                if (uncle->color == RED) {
                    // Case 1: Recolor parent, uncle, grandparent
                    z->parent->color = BLACK;
                    uncle->color = BLACK;
                    z->parent->parent->color = RED;
                    stats.recolorings += 3;
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->right) { z = z->parent; leftRotate(z); } // Case 2
                    z->parent->color = BLACK;
                    z->parent->parent->color = RED;
                    stats.recolorings += 2;
                    rightRotate(z->parent->parent); // Case 3
                }
            } else {
                Node* uncle = z->parent->parent->left;
                if (uncle->color == RED) {
                    z->parent->color = BLACK;
                    uncle->color = BLACK;
                    z->parent->parent->color = RED;
                    stats.recolorings += 3;
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->left) { z = z->parent; rightRotate(z); } // Case 2
                    z->parent->color = BLACK;
                    z->parent->parent->color = RED;
                    stats.recolorings += 2;
                    leftRotate(z->parent->parent); // Case 3
                }
            }
        }
        if (root->color != BLACK) { root->color = BLACK; ++stats.recolorings; }
    }

    void transplant(Node* u, Node* v) {
        if (u->parent == nil) root = v;
        else if (u == u->parent->left) u->parent->left = v;
        else u->parent->right = v;
        v->parent = u->parent;
    }

    Node* minNode(Node* n) const { while (n->left != nil) n = n->left; return n; }

    // ============================================
    // 3. DELETION FIX-UP (CLRS Cases 1, 2, 3, 4)
    // ============================================
    void fixDelete(Node* x) {
        while (x != root && x->color == BLACK) {
            if (x == x->parent->left) {
                Node* w = x->parent->right; // sibling
                if (w->color == RED) {
                    w->color = BLACK; x->parent->color = RED; stats.recolorings += 2;
                    leftRotate(x->parent); w = x->parent->right;
                }
                if (w->left->color == BLACK && w->right->color == BLACK) {
                    w->color = RED; ++stats.recolorings; x = x->parent;
                } else {
                    if (w->right->color == BLACK) {
                        w->left->color = BLACK; w->color = RED; stats.recolorings += 2;
                        rightRotate(w); w = x->parent->right;
                    }
                    w->color = x->parent->color; x->parent->color = BLACK; w->right->color = BLACK;
                    stats.recolorings += 2; leftRotate(x->parent); x = root;
                }
            } else {
                Node* w = x->parent->left; // sibling
                if (w->color == RED) {
                    w->color = BLACK; x->parent->color = RED; stats.recolorings += 2;
                    rightRotate(x->parent); w = x->parent->left;
                }
                if (w->right->color == BLACK && w->left->color == BLACK) {
                    w->color = RED; ++stats.recolorings; x = x->parent;
                } else {
                    if (w->left->color == BLACK) {
                        w->right->color = BLACK; w->color = RED; stats.recolorings += 2;
                        leftRotate(w); w = x->parent->left;
                    }
                    w->color = x->parent->color; x->parent->color = BLACK; w->left->color = BLACK;
                    stats.recolorings += 2; rightRotate(x->parent); x = root;
                }
            }
        }
        x->color = BLACK;
    }

    void destroySubtree(Node* start) {
        if (start == nil) return;
        vector<Node*> stack{start};
        while (!stack.empty()) {
            Node* n = stack.back(); stack.pop_back();
            if (n->left != nil) stack.push_back(n->left);
            if (n->right != nil) stack.push_back(n->right);
            delete n;
        }
    }

public:
    RBTree() {
        nil = new Node(Property{}, BLACK, nullptr);
        nil->left = nil->right = nil->parent = nil;
        root = nil;
    }
    ~RBTree() override { destroySubtree(root); delete nil; }

    void clear() override { destroySubtree(root); root = nil; count = 0; stats = {}; }
    size_t size() const override { return count; }
    const Metrics& metrics() const override { return stats; }
    void resetMetrics() override { stats = {}; }

    bool insert(const Property& property) override {
        Node* y = nil;
        Node* x = root;
        while (x != nil) {
            y = x;
            ++stats.comparisons;
            if (property.id == x->data.id) { ++stats.duplicatesRejected; return false; }
            x = (property.id < x->data.id) ? x->left : x->right;
        }
        Node* z = new Node(property, RED, nil);
        z->parent = y;
        if (y == nil) root = z;
        else if (property.id < y->data.id) y->left = z;
        else y->right = z;
        fixInsert(z);
        ++count;
        ++stats.operations;
        return true;
    }

    bool search(int id, Property& out) const override {
        Node* n = root;
        while (n != nil) {
            ++stats.comparisons;
            if (id == n->data.id) { out = n->data; return true; }
            n = (id < n->data.id) ? n->left : n->right;
        }
        return false;
    }

    bool erase(int id) override {
        Node* z = root;
        while (z != nil && z->data.id != id) {
            ++stats.comparisons;
            z = (id < z->data.id) ? z->left : z->right;
        }
        if (z == nil) return false;
        ++stats.comparisons;

        Node* y = z;
        Color original = y->color;
        Node* x = nil;
        if (z->left == nil) { x = z->right; transplant(z, z->right); }
        else if (z->right == nil) { x = z->left; transplant(z, z->left); }
        else {
            y = minNode(z->right);
            original = y->color;
            x = y->right;
            if (y->parent == z) x->parent = y;
            else { transplant(y, y->right); y->right = z->right; y->right->parent = y; }
            transplant(z, y);
            y->left = z->left; y->left->parent = y; y->color = z->color;
        }
        delete z;
        if (original == BLACK) fixDelete(x);
        --count;
        ++stats.operations;
        return true;
    }

    int height() const override {
        if (root == nil) return 0;
        int maxH = 0;
        queue<pair<const Node*, int>> q; q.push({root, 1});
        while (!q.empty()) {
            auto [n, d] = q.front(); q.pop();
            if (d > maxH) maxH = d;
            if (n->left != nil) q.push({n->left, d + 1});
            if (n->right != nil) q.push({n->right, d + 1});
        }
        return maxH;
    }

    bool minimum(Property& out) const override {
        if (root == nil) return false; out = minNode(root)->data; return true;
    }

    bool maximum(Property& out) const override {
        if (root == nil) return false;
        Node* n = root; while (n->right != nil) n = n->right; out = n->data; return true;
    }

    bool predecessor(int id, Property& out) const override {
        Node* n = root; Node* cand = nil;
        while (n != nil) { if (n->data.id < id) { cand = n; n = n->right; } else n = n->left; }
        if (cand == nil) return false; out = cand->data; return true;
    }

    bool successor(int id, Property& out) const override {
        Node* n = root; Node* cand = nil;
        while (n != nil) { if (n->data.id > id) { cand = n; n = n->left; } else n = n->right; }
        if (cand == nil) return false; out = cand->data; return true;
    }

    vector<Property> rangeQuery(int lo, int hi) const override {
        vector<Property> result; if (lo > hi || root == nil) return result;
        vector<const Node*> stack; const Node* cur = root;
        while (cur != nil || !stack.empty()) {
            while (cur != nil) { stack.push_back(cur); cur = (cur->data.id > lo) ? cur->left : nil; }
            cur = stack.back(); stack.pop_back();
            if (cur->data.id >= lo && cur->data.id <= hi) result.push_back(cur->data);
            cur = (cur->data.id < hi) ? cur->right : nil;
        }
        return result;
    }

    vector<Property> inorder() const override {
        vector<Property> out; vector<const Node*> stack; const Node* cur = root;
        while (cur != nil || !stack.empty()) {
            while (cur != nil) { stack.push_back(cur); cur = cur->left; }
            cur = stack.back(); stack.pop_back(); out.push_back(cur->data); cur = cur->right;
        }
        return out;
    }

    vector<Property> preorder() const override {
        vector<Property> out; if (root == nil) return out;
        vector<const Node*> stack{root};
        while (!stack.empty()) {
            const Node* n = stack.back(); stack.pop_back(); out.push_back(n->data);
            if (n->right != nil) stack.push_back(n->right); if (n->left != nil) stack.push_back(n->left);
        }
        return out;
    }

    vector<Property> postorder() const override {
        vector<Property> out; if (root == nil) return out;
        vector<const Node*> s1{root}, s2;
        while (!s1.empty()) {
            const Node* n = s1.back(); s1.pop_back(); s2.push_back(n);
            if (n->left != nil) s1.push_back(n->left); if (n->right != nil) s1.push_back(n->right);
        }
        for (auto it = s2.rbegin(); it != s2.rend(); ++it) out.push_back((*it)->data);
        return out;
    }

    vector<Property> levelOrder() const override {
        vector<Property> out; if (root == nil) return out;
        queue<const Node*> q; q.push(root);
        while (!q.empty()) {
            const Node* n = q.front(); q.pop(); out.push_back(n->data);
            if (n->left != nil) q.push(n->left); if (n->right != nil) q.push(n->right);
        }
        return out;
    }

    // ============================================
    // 4. RED-BLACK INVARIANT VALIDATOR
    // ============================================
    ValidationReport validate() const override {
        ValidationReport report;
        report.treeName = "Red-Black";
        report.height = height();
        if (nil->color != BLACK) { report.valid = false; report.message = "NIL sentinel not BLACK"; return report; }
        if (root != nil && root->color != BLACK) { report.valid = false; report.message = "Root not BLACK"; return report; }

        int visited = 0;
        int refBH = -1;
        function<bool(const Node*, bool, int, bool, int, int)> check =
            [&](const Node* n, bool hasLo, int lo, bool hasHi, int hi, int blackCount) -> bool {
                if (n == nil) {
                    if (refBH == -1) refBH = blackCount;
                    else if (blackCount != refBH) {
                        report.valid = false;
                        report.message = "Black-height mismatch";
                        return false;
                    }
                    return true;
                }
                ++visited;
                if ((hasLo && n->data.id <= lo) || (hasHi && n->data.id >= hi)) {
                    report.valid = false; report.message = "Ordering violation at ID " + to_string(n->data.id); return false;
                }
                if (n->color == RED && (n->left->color == RED || n->right->color == RED)) {
                    report.valid = false; report.message = "Red-Red violation at ID " + to_string(n->data.id); return false;
                }
                int nextB = blackCount + (n->color == BLACK ? 1 : 0);
                return check(n->left, hasLo, lo, true, n->data.id, nextB) &&
                       check(n->right, true, n->data.id, hasHi, hi, nextB);
            };

        check(root, false, 0, false, 0, 0);
        report.nodeCount = visited;
        report.blackHeight = (refBH == -1) ? 0 : refBH;
        if (report.valid) {
            report.checks = {
                "BST ordering satisfied",
                "Root and NIL sentinel are BLACK",
                "No Red-Red violations",
                "Equal black-height (" + to_string(report.blackHeight) + ") on every path"
            };
        }
        return report;
    }
};

ITree* createRBTree() { return new RBTree(); }

#ifdef MEMBER3_DEMO
int main() {
    ITree* rb = createRBTree();
    for (int id : {10, 20, 30, 15, 25, 5, 1}) rb->insert(Property(id, "Prop"));
    auto r = rb->validate();
    cout << "Member 3 RB Demo | height=" << r.height << ", blackHeight=" << r.blackHeight
         << ", rotations=" << rb->metrics().rotations << ", recolors=" << rb->metrics().recolorings
         << ", valid=" << r.valid << "\n";
    rb->erase(20);
    cout << "After deleting 20 -> valid=" << rb->validate().valid << "\n";
    delete rb;
    return 0;
}
#endif
