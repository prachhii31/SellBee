export const BIKE_BRANDS = {
  Hero: [
    "Splendor Plus",
    "HF Deluxe",
    "Glamour",
    "Passion Plus",
    "Xtreme 160R",
  ],

  Honda: [
    "Shine",
    "SP 125",
    "Unicorn",
    "Hornet",
    "CB350",
  ],

  Yamaha: [
    "R15",
    "MT 15",
    "FZ",
    "FZ-S",
    "FZ-X",
  ],

  Bajaj: [
    "Pulsar 150",
    "Pulsar NS200",
    "Pulsar N160",
    "Dominar 400",
    "Platina",
  ],

  "Royal Enfield": [
    "Classic 350",
    "Bullet 350",
    "Hunter 350",
    "Meteor 350",
    "Himalayan",
  ],

  KTM: [
    "Duke 125",
    "Duke 200",
    "Duke 390",
    "RC 200",
    "RC 390",
  ],

  TVS: [
    "Apache RTR 160",
    "Apache RTR 200",
    "Raider",
    "Sport",
  ],

  Other: ["Other"],
};

const scooters = {
  Honda: ["Activa", "Dio"],
  TVS: ["Jupiter", "Ntorq", "iQube"],
  Suzuki: ["Access", "Burgman Street"],
  Yamaha: ["Fascino", "RayZR"],
  Ather: ["450X", "Rizta"],
  Ola: ["S1"],
};

export function bikeCatalogue(slug: string): Record<string, string[]> {
  if (slug === "bikes-scooters") return scooters;
  if (slug === "bikes-motorcycles") return BIKE_BRANDS;
  if (slug !== "bikes") return {};
  const combined: Record<string, string[]> = { ...BIKE_BRANDS };
  for (const [brand, models] of Object.entries(scooters)) {
    combined[brand] = [...(combined[brand] ?? []), ...models];
  }
  return combined;
}
