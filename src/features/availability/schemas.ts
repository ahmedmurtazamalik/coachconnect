import { z } from "zod";

export const availabilitySlotSchema = z.object({
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
});

export const availabilitySlotIdSchema = z.string().trim().min(1).max(100);

export type AvailabilitySlotInput = z.input<typeof availabilitySlotSchema>;
export type ParsedAvailabilitySlot = z.output<typeof availabilitySlotSchema>;
