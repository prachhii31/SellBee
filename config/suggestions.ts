import { bikeCatalogue } from "./bike-brands";
import type { Field } from "./category-fields";

type Suggest = Partial<Record<Field, string[]>> & { models?: Record<string, string[]> };

// These show in every category that has the field
const common: Partial<Record<Field, string[]>> = {
  colour: ["Black", "White", "Silver", "Grey", "Blue", "Red", "Green", "Gold", "Brown", "Pink", "Purple", "Yellow"],
  material: ["Wood", "Metal", "Plastic", "Glass", "Leather", "Fabric", "Cotton", "Polyester", "Steel"],
  language: ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Bengali", "Gujarati", "Kannada"],
  subject: ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "History", "Computer Science", "Novel", "Competitive Exams"],
  grade: ["Class 1-5", "Class 6-8", "Class 9", "Class 10", "Class 11", "Class 12", "Graduation", "Post Graduation"],
  availability: ["Weekdays", "Weekends", "All days", "24x7", "On call"],
};

// Key = category slug. A subcategory gets its parent's list too ("mobiles" applies to "mobiles-…").
const byCategory: Record<string, Suggest> = {
  mobiles: {
    models: {
      Apple: ["iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16", "iPhone 15", "iPhone 14", "iPhone 13", "iPhone 12", "iPhone 11", "iPhone SE"],
      Samsung: ["Galaxy S24 Ultra", "Galaxy S24", "Galaxy S23", "Galaxy Z Fold", "Galaxy Z Flip", "Galaxy A55", "Galaxy A35", "Galaxy M34", "Galaxy F54"],
      OnePlus: ["OnePlus 12", "OnePlus 11", "OnePlus Nord 4", "OnePlus Nord CE 4", "OnePlus 10 Pro"],
      Xiaomi: ["Redmi Note 13 Pro", "Redmi Note 13", "Redmi 13C", "Xiaomi 14", "Poco X6 Pro", "Poco F6"],
      Vivo: ["V30", "V29", "Y28", "T3", "X100"],
      Oppo: ["Reno 12", "Reno 11", "F27", "A79", "Find X7"],
      Realme: ["Realme 12 Pro", "Realme 12", "Narzo 70", "Realme C67", "GT 6"],
      Google: ["Pixel 9", "Pixel 8 Pro", "Pixel 8", "Pixel 8a", "Pixel 7a"],
      Motorola: ["Edge 50 Pro", "Edge 50 Fusion", "Moto G84", "Moto G54"],
      Nothing: ["Phone (2)", "Phone (2a)", "Phone (1)", "CMF Phone 1"],
      iQOO: ["iQOO 12", "Neo 9 Pro", "Z9"],
      Nokia: ["G42", "C32", "105"],
      Other: ["Other"],
    },
  },
  "mobiles-accessories": {
    brand: ["Apple", "Samsung", "boAt", "JBL", "Sony", "Realme", "OnePlus", "Anker", "Portronics", "Mi", "Other"],
    partType: ["Charger", "Cable", "Earphones", "Headphones", "Power bank", "Cover / Case", "Screen guard", "Smartwatch", "Speaker", "Other"],
  },
  cars: {
    models: {
      "Maruti Suzuki": ["Swift", "Baleno", "Dzire", "Wagon R", "Alto", "Brezza", "Ertiga", "Celerio", "Grand Vitara"],
      Hyundai: ["Creta", "i20", "Venue", "Verna", "Grand i10 Nios", "Exter", "Alcazar"],
      Tata: ["Nexon", "Punch", "Tiago", "Altroz", "Harrier", "Safari", "Tigor"],
      Mahindra: ["Scorpio", "XUV700", "Thar", "XUV300", "Bolero"],
      Honda: ["City", "Amaze", "Elevate"],
      Toyota: ["Innova Crysta", "Fortuner", "Glanza", "Urban Cruiser Hyryder"],
      Kia: ["Seltos", "Sonet", "Carens"],
      Other: ["Other"],
    },
  },
  "commercial-vehicles": {
    brand: ["Tata", "Mahindra", "Ashok Leyland", "Eicher", "Bajaj", "Piaggio", "BharatBenz", "Force", "Other"],
    vehicleType: ["Truck", "Mini truck", "Pickup", "Tempo", "Auto rickshaw", "E-rickshaw", "Bus", "Tractor", "Other"],
  },
  electronics: {
    brand: ["Samsung", "LG", "Sony", "Whirlpool", "Panasonic", "Philips", "Bosch", "Godrej", "Haier", "Voltas", "Other"],
  },
  "electronics-computers-and-laptops": {
    models: {
      Apple: ["MacBook Air M3", "MacBook Air M2", "MacBook Air M1", "MacBook Pro 14", "MacBook Pro 16", "iMac"],
      HP: ["Pavilion", "Victus", "Omen", "EliteBook", "ProBook", "15s"],
      Dell: ["Inspiron", "Vostro", "Latitude", "XPS", "Alienware", "G15"],
      Lenovo: ["IdeaPad", "ThinkPad", "Legion", "Yoga", "LOQ"],
      Asus: ["VivoBook", "ZenBook", "TUF Gaming", "ROG Strix"],
      Acer: ["Aspire", "Nitro", "Predator", "Swift"],
      MSI: ["Modern", "Thin GF63", "Katana"],
      Other: ["Other"],
    },
  },
  furniture: { brand: ["IKEA", "Godrej Interio", "Nilkamal", "Urban Ladder", "Pepperfry", "Wakefit", "Sleepwell", "Local / Handmade", "Other"] },
  fashion: {
    brand: ["Nike", "Adidas", "Puma", "Levi's", "Zara", "H&M", "Allen Solly", "Peter England", "Biba", "Fabindia", "Other"],
    size: ["XS", "S", "M", "L", "XL", "XXL", "Free size"],
  },
  properties: {
    propertyType: ["Apartment", "Independent house", "Villa", "Builder floor", "Farm house", "Plot", "Shop", "Office", "PG / Hostel"],
  },
  pets: {
    breed: ["Labrador", "German Shepherd", "Golden Retriever", "Beagle", "Pug", "Shih Tzu", "Indie", "Persian cat", "Siamese cat", "Budgie", "Other"],
  },
  "pets-pet-food-and-accessories": {
    brand: ["Pedigree", "Royal Canin", "Drools", "Whiskas", "Purepet", "Other"],
    partType: ["Food", "Toy", "Bed", "Leash / Collar", "Cage", "Aquarium", "Other"],
    size: ["Small", "Medium", "Large"],
  },
  services: {
    serviceType: ["Electrician", "Plumber", "Carpenter", "Painter", "AC repair", "Cleaning", "Packers & Movers", "Tuition", "Beauty", "Driver", "Other"],
  },
};

function matching(slug: string): Suggest {
  // Shortest key first, so the subcategory's own list overrides its parent's
  return Object.keys(byCategory)
    .filter(key => slug === key || slug.startsWith(key + "-"))
    .sort((a, b) => a.length - b.length)
    .reduce<Suggest>((all, key) => ({ ...all, ...byCategory[key] }), {});
}

export function suggestions(slug: string, key: Field, brand?: string): string[] {
  const found = matching(slug);
  const models = slug.startsWith("bikes") ? bikeCatalogue(slug) : found.models ?? {};
  if (key === "brand") return found.brand ?? Object.keys(models);
  if (key === "model") return brand && Object.hasOwn(models, brand) ? models[brand] : [];
  return found[key] ?? common[key] ?? [];
}