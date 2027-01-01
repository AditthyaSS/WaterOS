import { z } from "zod";

const validDate = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date");
const litres = z.coerce.number().finite().nonnegative();
const source = z.enum([
  "BWSSB",
  "Borewell",
  "Tanker",
  "Rainwater",
  "Treated water",
]);

export const tankSchema = z
  .object({
    name: z.string().trim().min(2),
    location: z.string().trim().min(2),
    capacity: z.coerce.number().finite().positive(),
    currentVolume: litres,
    source,
    reserveThreshold: z.coerce.number().finite().min(0).max(90),
    status: z.enum(["Operational", "Maintenance"]),
  })
  .refine((data) => data.currentVolume <= data.capacity, {
    message: "Current volume cannot exceed capacity",
    path: ["currentVolume"],
  });
export const deliverySchema = z
  .object({
    supplier: z.string().trim().min(2),
    contact: z.string().trim().min(7),
    deliveryDate: validDate,
    orderedQuantity: z.coerce.number().finite().positive(),
    receivedQuantity: litres,
    price: litres,
    source,
    status: z.enum(["Scheduled", "Received", "Cancelled"]),
    verification: z.enum(["Pending", "Verified"]),
  })
  .refine((data) => data.receivedQuantity <= data.orderedQuantity, {
    message: "Received quantity cannot exceed ordered quantity",
    path: ["receivedQuantity"],
  });
export const qualitySchema = z.object({
  date: validDate,
  location: z.string().trim().min(2),
  ph: z.coerce.number().finite().min(0).max(14),
  turbidity: litres,
  tds: litres,
  chlorine: litres,
});
export const alertSchema = z.object({
  severity: z.enum(["critical", "warning", "info"]),
  title: z.string().trim().min(2),
  description: z.string().trim().min(2),
  action: z.string().trim().min(2),
  date: validDate,
});

export const waterOSStateSchema = z.object({
  community: z.object({
    name: z.string(),
    city: z.string(),
    households: z.number().finite().nonnegative(),
    address: z.string(),
    plan: z.string(),
  }),
  tanks: z.array(tankSchema.extend({ id: z.string(), lastReading: validDate })),
  consumption: z.array(z.object({ date: validDate, litres, source })),
  deliveries: z.array(deliverySchema.extend({ id: z.string() })),
  quality: z.array(qualitySchema.extend({ id: z.string() })),
  alerts: z.array(
    z.object({
      id: z.string(),
      severity: z.enum(["critical", "warning", "info"]),
      title: z.string(),
      description: z.string(),
      action: z.string(),
      date: validDate,
      read: z.boolean(),
    }),
  ),
  activities: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      date: validDate,
      tone: z.enum(["aqua", "green", "amber", "red"]),
    }),
  ),
});
