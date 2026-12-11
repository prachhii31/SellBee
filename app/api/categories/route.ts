import { apiHandler } from "@/lib/api-handler";
import { listCategories } from "@/features/categories/categories.service";

export const GET = apiHandler({}, () => listCategories());
