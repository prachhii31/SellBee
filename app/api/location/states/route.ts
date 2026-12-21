import { apiHandler } from "@/lib/api-handler";
import { listStates } from "@/features/location/location.service";

export const GET = apiHandler({}, () => listStates());