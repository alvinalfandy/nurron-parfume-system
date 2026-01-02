// MongoDB Seed Data Script for Nurron Parfume
// Run this in mongosh after creating admin account

use nurron_parfume

// Insert 10+ demo products
db.products.insertMany([
  {
    name: "Dior Sauvage",
    brand: "Dior",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 150000,
    sellPrice: 250000,
    stock: 50,
    description: "A radically fresh composition, dictated by a name that has the ring of a rallying cry. Sauvage Eau de Toilette is a powerful fragrance.",
    imageUrl: "/uploads/products/dior-sauvage.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Chanel Bleu de Chanel",
    brand: "Chanel",
    category: "EDP",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 180000,
    sellPrice: 300000,
    stock: 35,
    description: "An aromatic-woody fragrance that reveals the spirit of a man who chooses his own destiny with independence and determination.",
    imageUrl: "/uploads/products/bleu-chanel.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Tom Ford Black Orchid",
    brand: "Tom Ford",
    category: "EDP",
    sizeOptions: "10ml, 30ml, 50ml",
    costPrice: 200000,
    sellPrice: 350000,
    stock: 25,
    description: "A luxurious and sensual fragrance of rich, dark accords and an alluring potion of black orchids and spice.",
    imageUrl: "/uploads/products/black-orchid.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Versace Eros",
    brand: "Versace",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 120000,
    sellPrice: 200000,
    stock: 60,
    description: "Eros is a fragrance for a strong, passionate man, who is master of himself.",
    imageUrl: "/uploads/products/versace-eros.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Paco Rabanne 1 Million",
    brand: "Paco Rabanne",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 130000,
    sellPrice: 220000,
    stock: 45,
    description: "The fragrance for a man who has everything and can do anything.",
    imageUrl: "/uploads/products/1-million.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Armani Code",
    brand: "Giorgio Armani",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 75ml",
    costPrice: 140000,
    sellPrice: 240000,
    stock: 40,
    description: "A seductive fragrance for the modern man.",
    imageUrl: "/uploads/products/armani-code.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Yves Saint Laurent La Nuit de L'Homme",
    brand: "YSL",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 160000,
    sellPrice: 270000,
    stock: 30,
    description: "An intense and seductive fragrance for the night.",
    imageUrl: "/uploads/products/la-nuit.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Burberry Brit",
    brand: "Burberry",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml",
    costPrice: 110000,
    sellPrice: 190000,
    stock: 55,
    description: "A fresh and woody fragrance with a British twist.",
    imageUrl: "/uploads/products/burberry-brit.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Calvin Klein CK One",
    brand: "Calvin Klein",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml, 200ml",
    costPrice: 80000,
    sellPrice: 150000,
    stock: 70,
    description: "A clean and fresh unisex fragrance.",
    imageUrl: "/uploads/products/ck-one.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Hugo Boss Bottled",
    brand: "Hugo Boss",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 125000,
    sellPrice: 210000,
    stock: 50,
    description: "A sophisticated and masculine fragrance.",
    imageUrl: "/uploads/products/boss-bottled.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Dolce & Gabbana Light Blue",
    brand: "Dolce & Gabbana",
    category: "EDT",
    sizeOptions: "10ml, 25ml, 50ml, 100ml",
    costPrice: 135000,
    sellPrice: 230000,
    stock: 42,
    description: "A fresh and vibrant Mediterranean fragrance.",
    imageUrl: "/uploads/products/light-blue.jpg",
    isActive: true,
    createdAt: new Date()
  },
  {
    name: "Prada L'Homme",
    brand: "Prada",
    category: "EDT",
    sizeOptions: "10ml, 30ml, 50ml, 100ml",
    costPrice: 170000,
    sellPrice: 290000,
    stock: 28,
    description: "A modern scent that combines classic ingredients with a contemporary twist.",
    imageUrl: "/uploads/products/prada-homme.jpg",
    isActive: true,
    createdAt: new Date()
  }
]);

print("✅ Seed data inserted successfully!");
print("📦 Total products: " + db.products.countDocuments());
