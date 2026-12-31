#include "property_index.hpp"
#include <iostream>
#include <random>
#include <set>
int main(){
    BST bst; AVLTree avl; RBTree rb;
    std::vector<Property> sample={{1001,"Green Valley","Hyderabad",6500000,3,1450},{1002,"Sunrise Residency","Hyderabad",4500000,2,1100},{1003,"Royal Heights","Secunderabad",8500000,3,1800},{1004,"City View","Hyderabad",5500000,2,1200},{1005,"Lake Homes","Kondapur",7500000,3,1600}};
    for(const auto&p:sample){bst.insert(p);avl.insert(p);rb.insert(p);}
    Property found;
    std::cout<<"PROPERTYINDEX - C++ TREE ENGINE\n";
    for(auto label:{"BST","AVL","RED-BLACK"}){
      auto start=std::chrono::steady_clock::now(); bool ok=false;
      if(std::string(label)=="BST")ok=bst.search(1003,found);else if(std::string(label)=="AVL")ok=avl.search(1003,found);else ok=rb.search(1003,found);
      auto us=std::chrono::duration_cast<std::chrono::microseconds>(std::chrono::steady_clock::now()-start).count();
      std::cout<<label<<" search 1003: "<<(ok?found.name:"not found")<<" | height="<<(std::string(label)=="BST"?bst.height():std::string(label)=="AVL"?avl.height():rb.height())<<" | elapsed_us="<<us<<"\n";
    }
    std::cout<<"\nBST ordered IDs: ";for(auto&p:bst.inorder())std::cout<<p.id<<" ";
    std::cout<<"\nAVL ordered IDs: ";for(auto&p:avl.inorder())std::cout<<p.id<<" ";
    std::cout<<"\nRB ordered IDs:  ";for(auto&p:rb.inorder())std::cout<<p.id<<" ";
    std::cout<<"\nBST level order: ";for(auto&p:bst.levelOrder())std::cout<<p.id<<" ";
    std::cout<<"\nRange [1002,1004]: ";for(auto&p:bst.rangeQuery(1002,1004))std::cout<<p.id<<" ";
    std::cout<<"\nDelete 1002: BST="<<bst.erase(1002)<<", AVL="<<avl.erase(1002)<<", RB="<<rb.erase(1002)<<"\n";
    return 0;
}
