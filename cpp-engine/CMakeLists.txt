cmake_minimum_required(VERSION 3.16)
project(PropertyIndex LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(property_index src/main.cpp)
target_include_directories(property_index PRIVATE include)

add_executable(property_index_cli src/json_engine.cpp)
target_include_directories(property_index_cli PRIVATE include)

add_executable(full_tests tests/full_tests.cpp)
target_include_directories(full_tests PRIVATE include)

add_executable(smoke_test tests/smoke_test.cpp)
target_include_directories(smoke_test PRIVATE include)
