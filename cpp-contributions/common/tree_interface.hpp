#pragma once

// ============================================
// SHARED HEADER: common/tree_interface.hpp
// Purpose: Declares the common interface and
//          cross-file class declarations so all
//          5 team member files link cleanly with
//          ZERO duplicate implementations.
// ============================================

#include "metrics.hpp"
#include "property.hpp"
#include <cstddef>
#include <vector>

class ITree {
public:
    virtual ~ITree() = default;

    // Core mutating & lookup operations
    virtual bool insert(const Property& property) = 0;
    virtual bool search(int id, Property& out) const = 0;
    virtual bool erase(int id) = 0;
    virtual void clear() = 0;

    // Structural queries
    virtual std::size_t size() const = 0;
    virtual int height() const = 0;
    virtual const Metrics& metrics() const = 0;
    virtual void resetMetrics() = 0;

    // Ordered queries & traversals (used by Member 4)
    virtual bool minimum(Property& out) const = 0;
    virtual bool maximum(Property& out) const = 0;
    virtual bool predecessor(int id, Property& out) const = 0;
    virtual bool successor(int id, Property& out) const = 0;
    virtual std::vector<Property> rangeQuery(int lo, int hi) const = 0;
    virtual std::vector<Property> inorder() const = 0;
    virtual std::vector<Property> preorder() const = 0;
    virtual std::vector<Property> postorder() const = 0;
    virtual std::vector<Property> levelOrder() const = 0;

    // Invariant validator (used by Member 5)
    virtual ValidationReport validate() const = 0;
};

// Factory functions implemented in 01_BST.cpp, 02_AVL.cpp, 03_RedBlack.cpp
ITree* createBST();
ITree* createAVLTree();
ITree* createRBTree();

// Shared operations implemented by Member 4 in 04_TreeOperations.cpp
void runCommonOperationsDemo(ITree& bst, ITree& avl, ITree& rb);
void printOrderedIds(const std::string& label, const std::vector<Property>& records);
