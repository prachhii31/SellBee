import "server-only";
import { HttpError } from "@/lib/response";

const BASE = "https://countriesnow.space/api/v0.1/countries";
const ONE_WEEK = 60 * 60 * 24 * 7; // states and cities rarely change, so cache for a week

type CountriesNowResponse<T> = { error: boolean; msg: string; data: T };

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: ONE_WEEK } });
  if (!res.ok) throw new HttpError(502, "Could not load locations, please try again");
  const json = (await res.json()) as CountriesNowResponse<T>;
  if (json.error) throw new HttpError(502, json.msg);
  return json.data;
}

/** All states and union territories of India, A–Z. */
export async function listStates(): Promise<string[]> {
  const data = await get<{ states: { name: string }[] }>("/states/q?country=India");
  return data.states.map((s) => s.name).sort();
}

/** Cities in one state, A–Z, without duplicates. */
export async function listCities(state: string): Promise<string[]> {
  const cities = await get<string[]>(`/state/cities/q?country=India&state=${encodeURIComponent(state)}`);
  return [...new Set(cities)].sort();
}