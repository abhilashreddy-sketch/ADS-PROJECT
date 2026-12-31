// ============================================
// 1. HEADER FILES
// ============================================
#include <cstdint>
#include <iostream>
#include <string>

// Explicit using declarations (avoids repeating std:: everywhere
// and avoids polluting headers with "using namespace std;")
using std::cout;
using std::string;
using std::uint64_t;

// ============================================
// 2. PROPERTY STRUCTURE
// ============================================
// Stores every detail of one real-estate property record.
// "id" is the UNIQUE PRIMARY KEY used to order all three trees.
struct Property {
    int id{};                   // Unique Property ID (tree sorting key)
    string name;                // Display title, e.g. "Green Valley Villas"
    string location;            // Area/city, e.g. "Hyderabad"
    long long price{};          // Price in INR (long long prevents overflow)
    int bedrooms{};             // Number of bedrooms
    int bathrooms{};            // Number of bathrooms
    double area{};              // Floor area in square feet
    string type{"Apartment"};   // Apartment, Villa, Penthouse, Studio, Plot
    string description;         // Short summary text
};

// ============================================
// 3. PERFORMANCE METRICS STRUCTURE
// ============================================
// Tracks work performed by a tree so BST, AVL, and Red-Black
// can be compared fairly on the exact same dataset.
struct Metrics {
    uint64_t comparisons = 0;         // Key comparisons made during insert/search/delete
    uint64_t rotations = 0;           // Structural rotations (always 0 for BST)
    uint64_t recolorings = 0;         // Node color flips (Red-Black Tree only)
    uint64_t operations = 0;          // Total successful inserts + deletes
    uint64_t duplicatesRejected = 0;  // Rejected inserts with an already-existing ID
};

// ============================================
// 4. MAIN DEMONSTRATION
// ============================================
int main() {
    // Create one sample property record using brace initialization
    Property sample{
        1001,
        "Green Valley Villas",
        "Hyderabad",
        6500000,
        3,
        3,
        1450.0,
        "Villa",
        "Gated community villa near IT corridor"
    };

    // Print the record to verify all fields
    cout << "========================================\n";
    cout << "PropertyIndex Pro - Property Structure\n";
    cout << "========================================\n";
    cout << "ID       : " << sample.id << "\n";
    cout << "Name     : " << sample.name << "\n";
    cout << "Location : " << sample.location << "\n";
    cout << "Price    : INR " << sample.price << "\n";
    cout << "Size     : " << sample.bedrooms << " BHK, " << sample.area << " sqft\n";
    cout << "Type     : " << sample.type << "\n";
    return 0;
}
