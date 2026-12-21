export const fields = {
  brand: { label: "Brand" },
  model: { label: "Model" },
  year: { label: "Year", unit: "" },
  kmDriven: { label: "Distance driven", unit: "km" },
  fuel: { label: "Fuel", choices: ["Petrol","Diesel","Electric","Hybrid","CNG","LPG","Other"] },
  engineCapacity: { label: "Engine capacity", unit: "cc" },
  owners: { label: "Owners", unit: "" },
  bicycleType: { label: "Bicycle type", choices: ["Mountain","Road","Hybrid","Electric","Kids","Other"] },
  gearType: { label: "Gear type", choices: ["Geared","Non-Geared"] },
  wheelSize: { label: "Wheel size", unit: "in" },
  partType: { label: "Part type" },
  compatibleModel: { label: "Compatible model" },
  transmission: { label: "Transmission", choices: ["Manual","Automatic","Other"] },
  ram: { label: "RAM", unit: "GB" },
  storage: { label: "Storage", unit: "GB" },
  battery: { label: "Battery capacity", unit: "mAh" },
  bhk: { label: "Bedrooms", unit: "BHK" },
  bathrooms: { label: "Bathrooms", unit: "baths" },
  area: { label: "Area", unit: "sq ft" },
  furnishing: { label: "Furnishing", choices: ["Furnished","Semi-furnished","Unfurnished"] },
  experience: { label: "Experience", unit: "years" },
  jobType: { label: "Job type", choices: ["Full time","Part time","Contract","Internship","Other"] },
  workMode: { label: "Work mode", choices: ["On-site","Hybrid","Remote"] },
  parking: { label: "Parking", choices: ["Yes","No"] },
  warranty: { label: "Warranty", choices: ["In warranty","Out of warranty","Unknown"] },
  material: { label: "Material" },
  colour: { label: "Colour" },
  dimensions: { label: "Dimensions" },
  size: { label: "Size" },
  author: { label: "Author" },
  language: { label: "Language" },
  subject: { label: "Subject" },
  grade: { label: "Class" },
  breed: { label: "Breed" },
  age: { label: "Age", unit: "months" },
  gender: { label: "Gender", choices: ["Male","Female","Unknown"] },
  serviceType: { label: "Service type" },
  availability: { label: "Availability" },
  vehicleType: { label: "Vehicle type" },
  propertyType: { label: "Property type" },
  mileage: { label: "Mileage", unit: "km/l" },
} as const;

export type Field = keyof typeof fields;
export const fieldKeys = Object.keys(fields) as Field[];
export function unit(key: Field) {
  const field = fields[key];
  return "unit" in field ? field.unit : undefined;
}

const groups: Record<string, Field[]> = {
  bikes: ["brand","model","year","kmDriven","fuel","engineCapacity","owners","bicycleType","gearType","wheelSize","partType","compatibleModel"],
  "bikes-motorcycles": ["brand","model","year","kmDriven","fuel","engineCapacity","owners"],
  "bikes-scooters": ["brand","model","year","kmDriven","fuel","owners"],
  "bikes-bicycles": ["brand","bicycleType","gearType","wheelSize"],
  "bikes-spare-parts": ["brand","partType","compatibleModel"],
  cars: ["brand","model","year","kmDriven","fuel","transmission","owners","engineCapacity"],
  "commercial-vehicles": ["brand","model","vehicleType","year","kmDriven","fuel","mileage","owners"],
  "commercial-vehicles-spare-parts": ["brand","partType","compatibleModel"],
  properties: ["propertyType","bhk","bathrooms","area","furnishing","parking"],
  "properties-lands-and-plots": ["propertyType","area"],
  "properties-for-sale-shops-and-offices": ["propertyType","area","bathrooms","furnishing","parking"],
  "properties-for-rent-shops-and-offices": ["propertyType","area","bathrooms","furnishing","parking"],
  mobiles: ["brand","model","ram","storage","battery","warranty"],
  "mobiles-accessories": ["brand","partType","compatibleModel","warranty"],
  electronics: ["brand","model","warranty","year"],
  "electronics-computers-and-laptops": ["brand","model","ram","storage","warranty","year"],
  jobs: ["jobType","experience","workMode"],
  furniture: ["material","colour","dimensions","brand"],
  fashion: ["brand","size","colour","material","gender"],
  hobbies: ["brand","model","material"],
  "hobbies-books": ["author","language","subject","grade"],
  pets: ["breed","age","gender"],
  "pets-pet-food-and-accessories": ["brand","partType","size"],
  services: ["serviceType","experience","availability"],
};

export function categoryFields(slug = ""): Field[] {
  if (Object.hasOwn(groups, slug)) {
    const children = Object.entries(groups).filter(([key]) => key.startsWith(slug + "-"));
    return [...new Set([...groups[slug], ...children.flatMap(([, keys]) => keys)])];
  }
  const parent = Object.keys(groups).find(key => slug.startsWith(key + "-"));
  return parent ? groups[parent] : [];
}

export function requiredField(slug: string, key: Field) {
  return slug.startsWith("bikes-") && ["brand","model","year","kmDriven","fuel"].includes(key);
}

export function rangeKey(key: Field, side: "min" | "max") {
  return side + (key === "kmDriven" ? "Km" : key[0].toUpperCase() + key.slice(1));
}

export function specifications(slug: string, attributes?: Partial<Record<Field, string | number>>) {
  return categoryFields(slug).flatMap(key => {
    const value = attributes?.[key];
    if (value == null || value === "") return [];
    const suffix = unit(key);
    const text = typeof value === "number" && key !== "year" ? value.toLocaleString("en-IN") : String(value);
    return [{ key, label: fields[key].label, text: suffix ? text + " " + suffix : text }];
  });
}
