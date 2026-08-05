import { z } from "zod";

export const bookingIdSchema = z.string().trim().min(1).max(100);

export const bookingRequestSchema = z.object({
  slotId: bookingIdSchema,
  goal: z.string().trim().max(500).optional(),
});

export type BookingRequestInput = z.input<typeof bookingRequestSchema>;
export type ParsedBookingRequest = z.output<typeof bookingRequestSchema>;
