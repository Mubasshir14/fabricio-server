import { z } from 'zod';


export const deliverChargeBaseSchema = z.object({
  deliverChargeStatus: z.boolean().optional().optional(),
  insidedhaka: z.number().min(0).optional(),
  outsideDhaka: z.number().min(0).optional(),
});



