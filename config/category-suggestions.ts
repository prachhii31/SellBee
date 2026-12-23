import { bikeCatalogue } from "./bike-brands";
import type { Field } from "./category-fields";

type Catalogue = Record<string, string[]>;
const brands = (...names: string[]): Catalogue => Object.fromEntries(names.map(name => [name, []]));

const catalogues: Record<string, Catalogue> = {
  cars: {
    "Maruti Suzuki": ["Swift", "Baleno", "Alto", "Wagon R", "Dzire", "Brezza", "Ertiga", "Fronx"],
    Hyundai: ["Creta", "i10", "i20", "Venue", "Verna", "Santro"],
    Tata: ["Nexon", "Punch", "Tiago", "Harrier", "Safari", "Altroz"],
    Mahindra: ["Thar", "Scorpio", "Scorpio N", "XUV700", "Bolero", "XUV500"],
    Honda: ["City", "Amaze", "Elevate", "Jazz"],
    Toyota: ["Innova", "Fortuner", "Glanza", "Innova Crysta"],
    Kia: ["Seltos", "Sonet", "Carens"], Renault: ["Kwid", "Duster", "Triber"],
    Volkswagen: ["Polo", "Virtus", "Taigun"], Skoda: ["Slavia", "Kushaq", "Rapid"],
    Ford: ["EcoSport", "Figo", "Endeavour"], BMW: ["3 Series", "5 Series", "X1", "X5"],
    Audi: ["A4", "A6", "Q3", "Q5"], "Mercedes-Benz": ["C-Class", "E-Class", "GLA"],
  },
  "commercial-vehicles": {
    "Tata Motors": ["Ace", "Intra", "Yodha", "407"],
    Mahindra: ["Bolero Pik-Up", "Jeeto", "Supro"], "Ashok Leyland": ["Dost", "Bada Dost", "Partner"],
    Eicher: ["Pro 2049", "Pro 3015"], BharatBenz: ["1217C", "1617R"],
    Piaggio: ["Ape City", "Ape Xtra"], Bajaj: ["RE", "Maxima"], Force: ["Traveller", "Trax"],
  },
  "bikes-bicycles": brands("Hero", "Hercules", "BSA", "Firefox", "Trek", "Giant", "Btwin", "Montra"),
  "bikes-spare-parts": brands("Hero", "Honda", "Yamaha", "Bajaj", "Royal Enfield", "TVS", "Bosch", "MRF"),
  "mobiles-mobile-phones": {
    Apple: ["iPhone XR", "iPhone 11", "iPhone 12", "iPhone 13", "iPhone 14", "iPhone 14 Pro Max", "iPhone 15", "iPhone 15 Pro", "iPhone 16", "iPhone 16 Pro Max"],
    Samsung: ["Galaxy S23", "Galaxy S24", "Galaxy S24 Ultra", "Galaxy A55", "Galaxy M35", "Galaxy Z Flip6"],
    OnePlus: ["Nord CE 3", "Nord 4", "11", "12", "12R"], Google: ["Pixel 7", "Pixel 8", "Pixel 8 Pro", "Pixel 9"],
    Xiaomi: ["Xiaomi 14", "Mi 11X"], Redmi: ["Note 12", "Note 13", "Note 13 Pro", "13C"],
    Vivo: ["V29", "V30", "Y28", "X100"], Oppo: ["Reno 11", "Reno 12", "F25 Pro"],
    Realme: ["Narzo 70", "12 Pro", "GT 6"], Motorola: ["Edge 50", "Moto G54", "Razr 50"],
    Nothing: ["Phone (1)", "Phone (2)", "Phone (2a)"], Poco: ["X6", "F6", "M6 Pro"],
  },
  "mobiles-tablets": {
    Apple: ["iPad", "iPad mini", "iPad Air", "iPad Pro"], Samsung: ["Galaxy Tab A9", "Galaxy Tab S9", "Galaxy Tab S9 FE"],
    Lenovo: ["Tab M10", "Tab P12"], Xiaomi: ["Pad 6", "Redmi Pad"], OnePlus: ["Pad", "Pad Go"],
  },
  "mobiles-accessories": brands("Apple", "Samsung", "OnePlus", "boAt", "JBL", "Anker", "Spigen", "Ambrane"),
  "electronics-computers-and-laptops": {
    Dell: ["Inspiron", "Latitude", "XPS", "Vostro"], HP: ["Pavilion", "EliteBook", "Victus", "Envy"],
    Lenovo: ["IdeaPad", "ThinkPad", "Legion", "Yoga"], Apple: ["MacBook Air", "MacBook Pro", "iMac", "Mac mini"],
    Asus: ["VivoBook", "Zenbook", "ROG", "TUF Gaming"], Acer: ["Aspire", "Nitro", "Predator"],
    MSI: ["Modern", "Katana"], Microsoft: ["Surface Pro", "Surface Laptop"],
  },
  "electronics-tvs-video-audio": {
    Sony: ["Bravia", "WH-1000XM5"], Samsung: ["Crystal UHD", "The Frame"], LG: ["OLED C3", "NanoCell"],
    JBL: ["Flip 6", "Charge 5"], Xiaomi: ["Mi TV 4A", "Smart TV X"], boAt: ["Stone 350", "Airdopes 141"],
  },
  "electronics-kitchen-and-other-appliances": {
    Philips: ["Airfryer", "Viva Collection"], Prestige: ["Iris", "PIC 20"], Bajaj: ["Rex", "GX 1"],
    Preethi: ["Zodiac", "Blue Leaf"], Kent: ["Grand", "Pearl"], Bosch: ["TrueMixx Pro"],
  },
  "electronics-cameras-and-lenses": {
    Canon: ["EOS 1500D", "EOS R50", "EOS R6"], Nikon: ["D3500", "D5600", "Z6"],
    Sony: ["Alpha 6400", "Alpha 7 III", "ZV-E10"], Fujifilm: ["X-T5", "X-S20"], GoPro: ["HERO11", "HERO12"],
  },
  "electronics-games-and-entertainment": {
    Sony: ["PlayStation 4", "PlayStation 5", "PSP"], Microsoft: ["Xbox One", "Xbox Series X", "Xbox Series S"],
    Nintendo: ["Switch", "Switch Lite", "Wii"], Valve: ["Steam Deck"],
  },
  "electronics-fridges": {
    LG: ["InstaView", "GL-I201"], Samsung: ["Bespoke", "RT28"], Whirlpool: ["Intellifresh", "Protton"],
    Haier: ["HRD-190", "HEF-25"], Godrej: ["Edge", "Eon"],
  },
  "electronics-computer-accessories": {
    Logitech: ["MX Master 3S", "K380", "M185"], Dell: ["KB216", "MS116"], HP: ["X1000", "K1500"],
    Apple: ["Magic Mouse", "Magic Keyboard"], Razer: ["DeathAdder", "BlackWidow"],
  },
  "electronics-hard-disks-printers-and-monitors": {
    HP: ["DeskJet", "LaserJet"], Epson: ["EcoTank L3250", "EcoTank L3210"], Canon: ["PIXMA", "imageCLASS"],
    Samsung: ["Odyssey", "T7"], Seagate: ["Expansion", "BarraCuda"], "Western Digital": ["My Passport", "WD Blue"],
    Dell: ["UltraSharp", "P2422H"],
  },
  "electronics-acs": {
    Voltas: ["183V", "185V"], Daikin: ["FTKM", "FTKF"], LG: ["Dual Inverter", "Artcool"],
    Samsung: ["WindFree"], "Blue Star": ["IC318", "IC518"], Panasonic: ["CS-NU18"],
  },
  "electronics-washing-machines": {
    LG: ["AI DD", "TurboWash"], Samsung: ["EcoBubble", "AddWash"], IFB: ["Senator", "Diva"],
    Whirlpool: ["Stainwash", "360 Bloomwash"], Bosch: ["Serie 4", "Serie 6"],
  },
  furniture: brands("IKEA", "Godrej Interio", "Urban Ladder", "Pepperfry", "Wakefit", "Nilkamal", "Durian", "Home Centre"),
  fashion: brands("Nike", "Adidas", "Puma", "Levi's", "Zara", "H&M", "Allen Solly", "Biba", "Fabindia", "Manyavar"),
  "fashion-kids": brands("FirstCry", "Babyhug", "Mothercare", "Hopscotch", "H&M", "Zara", "Puma"),
  "hobbies-gym-and-fitness": { Cultsport: ["Fitkit", "RPM"], Domyos: ["Run 100", "T520B"], PowerMax: ["TDM-100", "TDM-125"] },
  "hobbies-musical-instruments": { Yamaha: ["F280", "F310", "PSR-E373"], Casio: ["CT-S100", "CT-X700"], Fender: ["Stratocaster", "Telecaster"], Roland: ["FP-10", "GO:KEYS"] },
  "hobbies-sports-equipment": { Yonex: ["Astrox", "Nanoflare"], SG: ["Sunny Tonny", "RSD Spark"], Nike: ["Mercurial", "Phantom"], Adidas: ["Predator", "Copa"] },
  "hobbies-other-hobbies": { LEGO: ["Technic", "Creator"], Cricut: ["Maker", "Explore"], Dremel: ["3000", "4000"] },
  "pets-pet-food-and-accessories": brands("Pedigree", "Royal Canin", "Whiskas", "Drools", "Purina", "Himalaya"),
};

export function catalogueFor(slug: string): Catalogue {
  if (Object.hasOwn(catalogues, slug)) return catalogues[slug];
  if (slug.startsWith("bikes-")) return bikeCatalogue(slug);
  const parent = Object.keys(catalogues).find(key => slug.startsWith(key + "-"));
  if (parent) return catalogues[parent];
  const combined = new Map<string, Set<string>>();
  for (const [key, catalogue] of Object.entries({ ...catalogues, bikes: bikeCatalogue("bikes") })) {
    if (key !== slug && !key.startsWith(slug + "-")) continue;
    for (const [brand, models] of Object.entries(catalogue)) {
      combined.set(brand, new Set([...(combined.get(brand) ?? []), ...models]));
    }
  }
  return Object.fromEntries([...combined].map(([brand, models]) => [brand, [...models]]));
}

export function modelsFor(catalogue: Catalogue, brand = "") {
  const match = Object.keys(catalogue).find(name => name.toLowerCase() === brand.trim().toLowerCase());
  return match ? catalogue[match] : [];
}
