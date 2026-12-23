export const APP_NAME = "SellBee";

export const AUTH_COOKIE = "sellbee_token";
export const AUTH_TOKEN_TTL_DAYS = 7;

export const ADS_PAGE_SIZE = 12;
export const MAX_AD_IMAGES = 8;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const AD_CONDITIONS = ["new", "used"] as const;
export const AD_STATUSES = ["active", "sold"] as const;
export const USER_ROLES = ["user", "admin"] as const;

/** An ad stays live this many days after posting or renewal. */
export const AD_EXPIRY_DAYS = 30;
/** Sellers may renew an ad in its last this-many days, or any time after it expires. */
export const RENEW_WINDOW_DAYS = 3;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

/** Default categories used by `npm run seed`. Icons are @ant-design/icons names. */
export const DEFAULT_CATEGORIES = [
  { name: "Cars", slug: "cars", icon: "CarOutlined", subcategories: ["Cars"] },
  {
    name: "Properties",
    slug: "properties",
    icon: "HomeOutlined",
    subcategories: [
      "For Sale: Houses & Apartments",
      "For Rent: Houses & Apartments",
      "For Sale: New Projects & Properties",
      "Lands & Plots",
      "For Rent: Shops & Offices",
      "For Sale: Shops & Offices",
      "PG & Guest Houses",
    ],
  },
  { name: "Mobiles", slug: "mobiles", icon: "MobileOutlined", subcategories: ["Mobile Phones", "Accessories", "Tablets"] },
  {
    name: "Jobs",
    slug: "jobs",
    icon: "IdcardOutlined",
    subcategories: [
      "Data entry & Back office",
      "Sales & Marketing",
      "BPO & Telecaller",
      "Driver",
      "Office Assistant",
      "Delivery & Collection",
      "Teacher",
      "Cook",
      "Receptionist & Front office",
      "Operator & Technician",
      "IT Engineer & Developer",
      "Hotel & Travel Executive",
      "Accountant",
      "Designer",
      "Warehouse Staff",
      "Other Jobs",
    ],
  },
  { name: "Bikes", slug: "bikes", icon: "ThunderboltOutlined", subcategories: ["Motorcycles", "Scooters", "Spare Parts", "Bicycles"] },
  {
    name: "Electronics & Appliances",
    slug: "electronics",
    icon: "LaptopOutlined",
    subcategories: [
      "TVs, Video - Audio",
      "Kitchen & Other Appliances",
      "Computers & Laptops",
      "Cameras & Lenses",
      "Games & Entertainment",
      "Fridges",
      "Computer Accessories",
      "Hard Disks, Printers & Monitors",
      "ACs",
      "Washing Machines",
    ],
  },
  {
    name: "Commercial Vehicles & Spares",
    slug: "commercial-vehicles",
    icon: "TruckOutlined",
    subcategories: ["Commercial & Other Vehicles", "Spare Parts"],
  },
  {
    name: "Furniture",
    slug: "furniture",
    icon: "InboxOutlined",
    subcategories: ["Sofa & Dining", "Beds & Wardrobes", "Home Decor & Garden", "Kids Furniture", "Other Household Items"],
  },
  { name: "Fashion", slug: "fashion", icon: "SkinOutlined", subcategories: ["Men", "Women", "Kids"] },
  {
    name: "Books, Sports & Hobbies",
    slug: "hobbies",
    icon: "ReadOutlined",
    subcategories: ["Books", "Gym & Fitness", "Musical Instruments", "Sports Equipment", "Other Hobbies"],
  },
  { name: "Pets", slug: "pets", icon: "HeartOutlined", subcategories: ["Fishes & Aquarium", "Pet Food & Accessories", "Dogs", "Other Pets"] },
  {
    name: "Services",
    slug: "services",
    icon: "ToolOutlined",
    subcategories: [
      "Education & Classes",
      "Tours & Travel",
      "Electronics Repair & Services",
      "Health & Beauty",
      "Home Renovation & Repair",
      "Cleaning & Pest Control",
      "Legal & Documentation Services",
      "Packers & Movers",
      "Other Services",
    ],
  },
] as const;

export const QUICK_CATEGORY_SLUGS = [
  "cars",
  "bikes-motorcycles",
  "mobiles-mobile-phones",
  "properties-for-sale-houses-and-apartments",
  "properties-for-rent-houses-and-apartments",
  "furniture-beds-and-wardrobes",
  "electronics-tvs-video-audio",
];

export const BOOST_PLANS = {
  "7d": { label: "Featured for 7 days", days: 7, amount: 9900 },   // ₹99
  "15d": { label: "Featured for 15 days", days: 15, amount: 17900 }, // ₹179
  "30d": { label: "Featured for 30 days", days: 30, amount: 29900 }, // ₹299
} as const;
export type BoostPlanId = keyof typeof BOOST_PLANS;

/** How long a buyer's shared meetup location stays visible to the seller. */
export const INTEREST_TTL_HOURS = 24;
