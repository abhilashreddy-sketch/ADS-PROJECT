#include "property_index.hpp"
#include <cassert>
int main(){BST b;AVLTree a;RBTree r;for(int i=1;i<=100;i++){Property p;p.id=i;assert(b.insert(p));assert(a.insert(p));assert(r.insert(p));}Property p;assert(b.search(50,p)&&a.search(50,p)&&r.search(50,p));assert(b.inorder().size()==100&&a.inorder().size()==100&&r.inorder().size()==100);assert(b.erase(50)&&a.erase(50)&&r.erase(50));assert(!b.search(50,p)&&!a.search(50,p)&&!r.search(50,p));}
