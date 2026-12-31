cmake_minimum_required(VERSION 3.16)
project(PropertyIndexTeam LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(property_index_team
    01_BST.cpp
    02_AVL.cpp
    03_RedBlack.cpp
    04_TreeOperations.cpp
    05_ValidationBenchmark.cpp
)
target_include_directories(property_index_team PRIVATE .)
