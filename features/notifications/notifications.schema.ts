import { z } from "zod";
import { objectIdSchema } from "@/lib/validation";

/** Mark one notification read (`id`), or all of them (no id). */
export const markReadSchema = z.object({ id: objectIdSchema.optional() });
export type MarkReadInput = z.infer<typeof markReadSchema>;
