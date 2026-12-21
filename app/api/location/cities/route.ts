import { z } from "zod";
import { apiHandler } from "@/lib/api-handler";
import { listCities } from "@/features/location/location.service";

const querySchema = z.object({ state: z.string().trim().min(2, "State is required") });

export const GET = apiHandler({ query: querySchema }, ({ query }) => listCities(query.state));