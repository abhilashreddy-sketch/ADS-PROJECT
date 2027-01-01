// Official 5-Member Team Contribution Metadata for PropertyIndex Pro
// NOTE: Member 5's identity is intentionally left blank/pending as requested.

export const TEAM_MEMBERS = [
  {
    slug: 'bst',
    number: 1,
    name: 'M. Sai Kiran',
    studentId: '5076',
    initials: 'SK',
    title: 'Binary Search Tree (BST)',
    badge: 'Core Indexing',
    accent: 'from-slate-800 to-slate-900',
    tagClass: 'bg-slate-100 text-slate-800',
    sourceFile: 'cpp-contributions/01_BST.cpp',
    treeType: 'bst',
    demoRoute: '/visualizer?tree=bst',
    description:
      'Designed and implemented the foundational custom Binary Search Tree in C++17 using Property ID as the unique primary key, keeping every operation iterative and stack-safe for large skewed datasets.',
    problemAddressed:
      'Linear scanning through thousands of property listings becomes slow as inventory grows. A BST organizes records hierarchically so average lookups skip half the remaining data at every step.',
    responsibilities: [
      'Custom Node structure storing Property records and left/right pointers',
      'Iterative stack-safe insertion with duplicate Property ID rejection',
      'Search operation tracking exact comparisons and visited path',
      'Deletion handling leaf, one-child, two-child (inorder successor), and root nodes',
      'Height calculation, minimum/maximum, and BST ordering verification',
    ],
    algorithms: ['Iterative BST Insert', 'Binary Key Search', 'Successor-Based Deletion', 'Iterative BFS Height'],
    operations: ['Insert', 'Search', 'Delete', 'Minimum', 'Maximum', 'Height'],
    complexity: {
      insert: 'O(log n) avg / O(n) worst',
      search: 'O(log n) avg / O(n) worst',
      delete: 'O(log n) avg / O(n) worst',
      space: 'O(n)',
    },
    learned:
      'Why ordinary BSTs degrade to a skewed chain on sorted input and how iterative algorithms prevent recursion stack overflow on 200,000+ keys.',
  },
  {
    slug: 'avl',
    number: 2,
    name: 'Manoj Reddy',
    studentId: '5033',
    initials: 'MR',
    title: 'AVL Tree',
    badge: 'Strict Balance',
    accent: 'from-[#0284c7] to-[#0369a1]',
    tagClass: 'bg-sky-100 text-sky-800',
    sourceFile: 'cpp-contributions/02_AVL.cpp',
    treeType: 'avl',
    demoRoute: '/visualizer?tree=avl',
    description:
      'Implemented the strictly height-balanced AVL Tree from scratch, guaranteeing logarithmic height after every property insertion and deletion through automated rotations.',
    problemAddressed:
      'Ordinary BSTs lose speed when properties arrive in sorted or reverse-sorted order. AVL balancing enforces a tight height difference so lookup performance never collapses.',
    responsibilities: [
      'Height-tracked Node structure and balance factor computation',
      'Single rotations: LL (right rotate) and RR (left rotate)',
      'Double rotations: LR (left-right) and RL (right-left)',
      'Automatic rebalancing after every insertion and deletion',
      'Invariant validator confirming ordering, stored heights, and balance factors in {-1, 0, +1}',
    ],
    algorithms: ['Balance Factor Tracking', 'LL & RR Single Rotations', 'LR & RL Double Rotations', 'Height-Check Validation'],
    operations: ['Insert + Rebalance', 'Delete + Rebalance', 'Search', 'LL / RR / LR / RL'],
    complexity: {
      insert: 'O(log n) guaranteed',
      search: 'O(log n) guaranteed',
      delete: 'O(log n) guaranteed',
      space: 'O(n)',
    },
    learned:
      'How updating the lower rotated node height before the new subtree root keeps every cached height exact with at most 2 rotations per insert.',
  },
  {
    slug: 'red-black',
    number: 3,
    name: 'Manoj',
    studentId: '5006',
    initials: 'MN',
    title: 'Red-Black Tree',
    badge: 'CLRS Balanced',
    accent: 'from-rose-700 to-slate-900',
    tagClass: 'bg-rose-100 text-rose-800',
    sourceFile: 'cpp-contributions/03_RedBlack.cpp',
    treeType: 'rb',
    demoRoute: '/visualizer?tree=rb',
    description:
      'Built the CLRS-style Red-Black Tree using a shared black NIL sentinel, red/black coloring rules, and complete insertion and deletion fix-up routines.',
    problemAddressed:
      'Write-heavy real-estate portals insert and remove listings constantly. Red-Black trees preserve O(log n) search speed while performing fewer structural rotations than AVL trees.',
    responsibilities: [
      'Shared black NIL sentinel strategy for safe pointer handling',
      'Left and right rotations with parent pointer maintenance',
      'Insertion fix-up handling red-uncle recoloring and rotation cases',
      'Complete deletion fix-up resolving double-black violations (4 CLRS cases)',
      'Black-height and red-parent invariant validation',
    ],
    algorithms: ['CLRS Insert Fix-Up', 'CLRS Delete Fix-Up', 'Left/Right Parent Rotations', 'Black-Height Verification'],
    operations: ['Insert + Fix-Up', 'Delete + Fix-Up', 'Recoloring', 'Search'],
    complexity: {
      insert: 'O(log n) (≤ 2 rotations)',
      search: 'O(log n) guaranteed',
      delete: 'O(log n) (≤ 3 rotations)',
      space: 'O(n)',
    },
    learned:
      'Why production libraries like C++ std::map and Linux schedulers favor Red-Black trees for balanced read/write performance.',
  },
  {
    slug: 'tree-operations',
    number: 4,
    name: 'Yashwanth Yanak',
    studentId: '5038',
    initials: 'YY',
    title: 'Tree Operations & Traversals',
    badge: 'Query Engine',
    accent: 'from-emerald-700 to-teal-900',
    tagClass: 'bg-emerald-100 text-emerald-800',
    sourceFile: 'cpp-contributions/04_TreeOperations.cpp',
    treeType: 'ops',
    demoRoute: '/operations',
    description:
      'Engineered the shared query and traversal layer connecting all three real tree implementations through a unified interface without duplicating tree logic.',
    problemAddressed:
      'Property portals require more than exact lookups: users need sorted listings, level-by-level inspection, ID range queries, and neighbor navigation (predecessor/successor).',
    responsibilities: [
      'Inorder, preorder, and postorder depth-first traversals',
      'Queue-based level-order (BFS) traversal',
      'Inclusive Property ID range query with subtree pruning',
      'Minimum, maximum, predecessor, and successor lookups',
      'Unified side-by-side execution across BST, AVL, and Red-Black',
    ],
    algorithms: ['DFS Traversals (In/Pre/Post)', 'BFS Queue Level-Order', 'Pruned Range Search', 'Predecessor / Successor'],
    operations: ['Inorder', 'Preorder', 'Postorder', 'Level-Order', 'Range [lo, hi]', 'Min / Max / Pred / Succ'],
    complexity: {
      insert: 'N/A (query layer)',
      search: 'Range: O(h + k)',
      delete: 'Traversals: O(n)',
      space: 'O(h) to O(n)',
    },
    learned:
      'How a clean shared interface (ITree) lets one set of query algorithms run identically across BST, AVL, and Red-Black trees.',
  },
  {
    slug: 'validation-benchmark',
    number: 5,
    name: 'Member 5',
    studentId: 'Pending',
    initials: 'M5',
    title: 'Validation & Benchmarking',
    badge: 'QA & Performance',
    accent: 'from-indigo-700 to-slate-900',
    tagClass: 'bg-indigo-100 text-indigo-800',
    sourceFile: 'cpp-contributions/05_ValidationBenchmark.cpp',
    treeType: 'bench',
    demoRoute: '/benchmark',
    description:
      'Responsible for automated invariant validation, randomized differential testing against a sorted reference, reproducible workload generation, and 200,000+ unique-key benchmarking.',
    problemAddressed:
      'Correctness and asymptotic theory must be proven experimentally. This module verifies every tree invariant and compares real execution timings on identical datasets.',
    responsibilities: [
      'Automated BST ordering, AVL height/balance, and Red-Black black-height validators',
      'Differential testing comparing all three trees against a sorted reference',
      'Workload generators: random, sorted, reverse-sorted, and duplicate-containing',
      'Monotonic std::chrono::steady_clock timing and comparison/rotation counters',
      '200,000+ unique-key stress testing across identical seeds',
    ],
    algorithms: ['Invariant Validation', 'Differential Reference Testing', 'Fixed-Seed Workloads', 'Chrono Benchmarking'],
    operations: ['Validate All', 'Differential Parity', 'Random / Sorted / Reverse / Duplicates', '200k Stress Test'],
    complexity: {
      insert: 'Validation: O(n)',
      search: 'Bench: O(n log n) balanced',
      delete: 'Differential: O(n ops)',
      space: 'O(n)',
    },
    learned:
      'How repeatable seeds, monotonic clocks, and invariant checks turn theoretical data-structure claims into verifiable engineering evidence.',
  },
];

export function getMemberBySlug(slug) {
  return TEAM_MEMBERS.find((m) => m.slug === slug) || null;
}
