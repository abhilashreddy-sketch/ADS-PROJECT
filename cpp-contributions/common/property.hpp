#pragma once

// ============================================
// SHARED HEADER: common/property.hpp
// Purpose: Defines the Property record stored in
//          BST, AVL Tree, and Red-Black Tree.
// Note: No "using namespace std;" in headers.
// ============================================

#include <string>

struct Property {
    int id{};                      // Unique primary key used by all three trees
    std::string name;              // Property display title
    std::string location;          // City or neighborhood
    long long price{};             // Price in INR
    int bedrooms{};                // Bedroom count
    int bathrooms{};               // Bathroom count
    double area{};                 // Floor area in square feet
    std::string type{"Apartment"}; // Property category
    std::string description;       // Short description

    Property() = default;
    Property(int idVal, std::string nameVal, std::string locVal = "Hyderabad", long long priceVal = 0)
        : id(idVal), name(std::move(nameVal)), location(std::move(locVal)), price(priceVal) {}
};
