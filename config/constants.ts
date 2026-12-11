export const APP_NAME = "SellBee";

export const AUTH_COOKIE = "sellbee_token";
export const AUTH_TOKEN_TTL_DAYS = 7;

export const ADS_PAGE_SIZE = 12;
export const MAX_AD_IMAGES = 8;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const AD_CONDITIONS = ["new", "used"] as const;
export const AD_STATUSES = ["active", "sold"] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

/** Default categories used by `npm run seed`. Icons are @ant-design/icons names. */
export const DEFAULT_CATEGORIES = [
  { name: "Cars", slug: "cars", icon: "CarOutlined" },
  { name: "Bikes", slug: "bikes", icon: "ThunderboltOutlined" },
  { name: "Mobiles", slug: "mobiles", icon: "MobileOutlined" },
  { name: "Electronics & Appliances", slug: "electronics", icon: "LaptopOutlined" },
  { name: "Properties", slug: "properties", icon: "HomeOutlined" },
  { name: "Jobs", slug: "jobs", icon: "IdcardOutlined" },
  { name: "Furniture", slug: "furniture", icon: "InboxOutlined" },
  { name: "Fashion", slug: "fashion", icon: "SkinOutlined" },
  { name: "Books, Sports & Hobbies", slug: "hobbies", icon: "ReadOutlined" },
  { name: "Pets", slug: "pets", icon: "HeartOutlined" },
  { name: "Services", slug: "services", icon: "ToolOutlined" },
] as const;
