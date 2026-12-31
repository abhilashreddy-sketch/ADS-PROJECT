#pragma once
#include <algorithm>
#include <chrono>
#include <cstdint>
#include <queue>
#include <string>
#include <vector>

struct Property { int id{}; std::string name, location; long long price{}; int bedrooms{}; double area{}; };
struct Metrics { std::uint64_t comparisons=0, rotations=0, operations=0; };

// Custom ordinary Binary Search Tree. Duplicate IDs are rejected.
class BST {
    struct Node { Property p; Node *l=nullptr,*r=nullptr; explicit Node(const Property& x):p(x){} };
    Node* root=nullptr; Metrics m;
    static void destroy(Node*n){if(n){destroy(n->l);destroy(n->r);delete n;}}
    Node* put(Node*n,const Property&p){if(!n)return new Node(p);++m.comparisons;if(p.id<n->p.id)n->l=put(n->l,p);else if(p.id>n->p.id)n->r=put(n->r,p);return n;}
    Node* find(Node*n,int id)const{while(n){++const_cast<Metrics&>(m).comparisons;if(id==n->p.id)return n;n=id<n->p.id?n->l:n->r;}return nullptr;}
    static Node* minNode(Node*n){while(n&&n->l)n=n->l;return n;}
    Node* eraseNode(Node*n,int id){if(!n)return nullptr;++m.comparisons;if(id<n->p.id)n->l=eraseNode(n->l,id);else if(id>n->p.id)n->r=eraseNode(n->r,id);else{if(!n->l){auto*t=n->r;delete n;return t;}if(!n->r){auto*t=n->l;delete n;return t;}auto*s=minNode(n->r);n->p=s->p;n->r=eraseNode(n->r,s->p.id);}return n;}
    static int h(Node*n){return n?1+std::max(h(n->l),h(n->r)):0;}
    static void walk(Node*n,std::vector<Property>&v){if(n){walk(n->l,v);v.push_back(n->p);walk(n->r,v);}}
    static void range(Node*n,int a,int b,std::vector<Property>&v){if(!n)return;if(n->p.id>a)range(n->l,a,b,v);if(a<=n->p.id&&n->p.id<=b)v.push_back(n->p);if(n->p.id<b)range(n->r,a,b,v);}
public:
    BST()=default; ~BST(){destroy(root);} BST(const BST&)=delete; BST&operator=(const BST&)=delete;
    bool insert(const Property&p){if(find(root,p.id))return false;root=put(root,p);++m.operations;return true;}
    bool search(int id,Property&out)const{auto*n=find(root,id);if(!n)return false;out=n->p;return true;}
    bool erase(int id){if(!find(root,id))return false;root=eraseNode(root,id);++m.operations;return true;}
    int height()const{return h(root);} const Metrics& metrics()const{return m;} void resetMetrics(){m={};}
    std::vector<Property> inorder()const{std::vector<Property>v;walk(root,v);return v;}
    std::vector<Property> rangeQuery(int a,int b)const{std::vector<Property>v;if(a<=b)range(root,a,b,v);return v;}
    std::vector<Property> levelOrder()const{std::vector<Property>v;if(!root)return v;std::queue<Node*>q;q.push(root);while(!q.empty()){auto*n=q.front();q.pop();v.push_back(n->p);if(n->l)q.push(n->l);if(n->r)q.push(n->r);}return v;}
    bool minimum(Property&out)const{auto*n=minNode(root);if(!n)return false;out=n->p;return true;}
    bool maximum(Property&out)const{auto*n=root;if(!n)return false;while(n->r)n=n->r;out=n->p;return true;}
    bool predecessor(int id,Property&out)const{Node*n=root,*c=nullptr;while(n){if(n->p.id<id)c=n,n=n->r;else n=n->l;}if(!c)return false;out=c->p;return true;}
    bool successor(int id,Property&out)const{Node*n=root,*c=nullptr;while(n){if(n->p.id>id)c=n,n=n->l;else n=n->r;}if(!c)return false;out=c->p;return true;}
};

// AVL tree: custom height-balanced BST. Rotations restore balance after updates.
class AVLTree {
    struct Node{Property p;Node*l=nullptr,*r=nullptr;int ht=1;explicit Node(const Property&x):p(x){}}; Node*root=nullptr;Metrics m;
    static int height(Node*n){return n?n->ht:0;} static int balance(Node*n){return n?height(n->l)-height(n->r):0;}
    static void update(Node*n){n->ht=1+std::max(height(n->l),height(n->r));}
    Node* rightRotate(Node*y){Node*x=y->l;Node*t=x->r;x->r=y;y->l=t;update(y);update(x);++m.rotations;return x;}
    Node* leftRotate(Node*x){Node*y=x->r;Node*t=y->l;y->l=x;x->r=t;update(x);update(y);++m.rotations;return y;}
    Node* rebalance(Node*n){if(!n)return n;update(n);int b=balance(n);if(b>1){if(balance(n->l)<0)n->l=leftRotate(n->l);return rightRotate(n);}if(b< -1){if(balance(n->r)>0)n->r=rightRotate(n->r);return leftRotate(n);}return n;}
    Node* put(Node*n,const Property&p,bool&ok){if(!n){ok=true;return new Node(p);}++m.comparisons;if(p.id<n->p.id)n->l=put(n->l,p,ok);else if(p.id>n->p.id)n->r=put(n->r,p,ok);else return n;return rebalance(n);}
    Node* eraseNode(Node*n,int id,bool&ok){if(!n)return n;++m.comparisons;if(id<n->p.id)n->l=eraseNode(n->l,id,ok);else if(id>n->p.id)n->r=eraseNode(n->r,id,ok);else{ok=true;if(!n->l||!n->r){Node*t=n->l?n->l:n->r;delete n;return t;}Node*s=n->r;while(s->l)s=s->l;n->p=s->p;bool dummy=false;n->r=eraseNode(n->r,s->p.id,dummy);}return rebalance(n);}
    static void destroy(Node*n){if(n){destroy(n->l);destroy(n->r);delete n;}} static void walk(Node*n,std::vector<Property>&v){if(n){walk(n->l,v);v.push_back(n->p);walk(n->r,v);}}
public:
    ~AVLTree(){destroy(root);} AVLTree()=default;AVLTree(const AVLTree&)=delete;AVLTree&operator=(const AVLTree&)=delete;
    bool insert(const Property&p){bool ok=false;root=put(root,p,ok);if(ok)++m.operations;return ok;}
    bool erase(int id){bool ok=false;root=eraseNode(root,id,ok);if(ok)++m.operations;return ok;}
    bool search(int id,Property&out)const{Node*n=root;while(n){++const_cast<Metrics&>(m).comparisons;if(id==n->p.id){out=n->p;return true;}n=id<n->p.id?n->l:n->r;}return false;}
    int height()const{return height(root);}const Metrics&metrics()const{return m;}void resetMetrics(){m={};}
    std::vector<Property> inorder()const{std::vector<Property>v;walk(root,v);return v;}
};

// Red-Black Tree (CLRS-style insertion/deletion with a shared black NIL sentinel).
class RBTree {
    enum Color{RED,BLACK}; struct Node{Property p;Color c;Node*l,*r,*parent;Node(const Property&x,Color color,Node*nil):p(x),c(color),l(nil),r(nil),parent(nil){}};
    Node*nil;Node*root;Metrics m;
    void leftRotate(Node*x){Node*y=x->r;x->r=y->l;if(y->l!=nil)y->l->parent=x;y->parent=x->parent;if(x->parent==nil)root=y;else if(x==x->parent->l)x->parent->l=y;else x->parent->r=y;y->l=x;x->parent=y;++m.rotations;}
    void rightRotate(Node*y){Node*x=y->l;y->l=x->r;if(x->r!=nil)x->r->parent=y;x->parent=y->parent;if(y->parent==nil)root=x;else if(y==y->parent->r)y->parent->r=x;else y->parent->l=x;x->r=y;y->parent=x;++m.rotations;}
    void insertFix(Node*z){while(z->parent->c==RED){if(z->parent==z->parent->parent->l){Node*y=z->parent->parent->r;if(y->c==RED){z->parent->c=BLACK;y->c=BLACK;z->parent->parent->c=RED;z=z->parent->parent;}else{if(z==z->parent->r){z=z->parent;leftRotate(z);}z->parent->c=BLACK;z->parent->parent->c=RED;rightRotate(z->parent->parent);}}else{Node*y=z->parent->parent->l;if(y->c==RED){z->parent->c=BLACK;y->c=BLACK;z->parent->parent->c=RED;z=z->parent->parent;}else{if(z==z->parent->l){z=z->parent;rightRotate(z);}z->parent->c=BLACK;z->parent->parent->c=RED;leftRotate(z->parent->parent);}}}root->c=BLACK;}
    Node* find(int id)const{Node*n=root;while(n!=nil){++const_cast<Metrics&>(m).comparisons;if(id==n->p.id)return n;n=id<n->p.id?n->l:n->r;}return nil;}
    Node* minimum(Node*n)const{while(n->l!=nil)n=n->l;return n;}
    void transplant(Node*u,Node*v){if(u->parent==nil)root=v;else if(u==u->parent->l)u->parent->l=v;else u->parent->r=v;v->parent=u->parent;}
    void deleteFix(Node*x){while(x!=root&&x->c==BLACK){if(x==x->parent->l){Node*w=x->parent->r;if(w->c==RED){w->c=BLACK;x->parent->c=RED;leftRotate(x->parent);w=x->parent->r;}if(w->l->c==BLACK&&w->r->c==BLACK){w->c=RED;x=x->parent;}else{if(w->r->c==BLACK){w->l->c=BLACK;w->c=RED;rightRotate(w);w=x->parent->r;}w->c=x->parent->c;x->parent->c=BLACK;w->r->c=BLACK;leftRotate(x->parent);x=root;}}else{Node*w=x->parent->l;if(w->c==RED){w->c=BLACK;x->parent->c=RED;rightRotate(x->parent);w=x->parent->l;}if(w->r->c==BLACK&&w->l->c==BLACK){w->c=RED;x=x->parent;}else{if(w->l->c==BLACK){w->r->c=BLACK;w->c=RED;leftRotate(w);w=x->parent->l;}w->c=x->parent->c;x->parent->c=BLACK;w->l->c=BLACK;rightRotate(x->parent);x=root;}}}x->c=BLACK;}
    static void destroy(Node*n,Node*nil){if(n!=nil){destroy(n->l,nil);destroy(n->r,nil);delete n;}}
    static void walk(Node*n,Node*nil,std::vector<Property>&v){if(n!=nil){walk(n->l,nil,v);v.push_back(n->p);walk(n->r,nil,v);}}
    int h(Node*n)const{return n==nil?0:1+std::max(h(n->l),h(n->r));}
public:
    RBTree(){nil=new Node(Property{},BLACK,nullptr);nil->l=nil->r=nil->parent=nil;root=nil;}
    ~RBTree(){destroy(root,nil);delete nil;}RBTree(const RBTree&)=delete;RBTree&operator=(const RBTree&)=delete;
    bool insert(const Property&p){if(find(p.id)!=nil)return false;Node*z=new Node(p,RED,nil);Node*y=nil;Node*x=root;while(x!=nil){y=x;x=p.id<x->p.id?x->l:x->r;}z->parent=y;if(y==nil)root=z;else if(p.id<y->p.id)y->l=z;else y->r=z;insertFix(z);++m.operations;return true;}
    bool search(int id,Property&out)const{Node*n=find(id);if(n==nil)return false;out=n->p;return true;}
    bool erase(int id){Node*z=find(id);if(z==nil)return false;Node*y=z;Color original=y->c;Node*x;if(z->l==nil){x=z->r;transplant(z,z->r);}else if(z->r==nil){x=z->l;transplant(z,z->l);}else{y=minimum(z->r);original=y->c;x=y->r;if(y->parent==z)x->parent=y;else{transplant(y,y->r);y->r=z->r;y->r->parent=y;}transplant(z,y);y->l=z->l;y->l->parent=y;y->c=z->c;}delete z;if(original==BLACK)deleteFix(x);++m.operations;return true;}
    int height()const{return h(root);}const Metrics&metrics()const{return m;}void resetMetrics(){m={};}
    std::vector<Property> inorder()const{std::vector<Property>v;walk(root,nil,v);return v;}
};
