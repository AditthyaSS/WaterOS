import { describe, expect, it } from "vitest";
import {
  depletionPrediction,
  detectAnomaly,
  incomingDeliveries,
  inventoryPercent,
  pricePerThousand,
  reserveVolume,
  totalCapacity,
  totalInventory,
} from "@/lib/calculations";
import type { ConsumptionRecord, Delivery, Tank } from "@/lib/types";

const tanks: Tank[] = [
  {
    id: "a",
    name: "A",
    location: "A",
    capacity: 1000,
    currentVolume: 600,
    source: "BWSSB",
    lastReading: new Date().toISOString(),
    reserveThreshold: 20,
    status: "Operational",
  },
  {
    id: "b",
    name: "B",
    location: "B",
    capacity: 500,
    currentVolume: 200,
    source: "Tanker",
    lastReading: new Date().toISOString(),
    reserveThreshold: 30,
    status: "Operational",
  },
];
const records: ConsumptionRecord[] = Array.from({ length: 8 }, (_, i) => ({
  date: new Date(2025, 0, i + 1).toISOString(),
  litres: i === 7 ? 150 : 100,
  source: "BWSSB",
}));
const deliveries: Delivery[] = [
  {
    id: "d",
    supplier: "Test",
    contact: "1234567",
    deliveryDate: new Date(Date.now() + 86400000).toISOString(),
    orderedQuantity: 400,
    receivedQuantity: 0,
    price: 320,
    source: "Tanker",
    status: "Scheduled",
    verification: "Pending",
  },
];

describe("water calculations", () => {
  it("calculates inventory totals and percentage", () => {
    expect(totalCapacity(tanks)).toBe(1500);
    expect(totalInventory(tanks)).toBe(800);
    expect(reserveVolume(tanks)).toBe(350);
    expect(inventoryPercent(tanks)).toBeCloseTo(53.333, 2);
  });

  it("predicts time to reserve using inventory, baseline and inflow", () => {
    const prediction = depletionPrediction(
      tanks,
      records,
      deliveries,
      "normal",
      new Date(),
    );
    expect(prediction.current).toBe(800);
    expect(prediction.reserve).toBe(350);
    expect(prediction.deliveryBoost).toBe(400);
    expect(prediction.rate).toBeCloseTo(107.14, 1);
    expect(prediction.days).toBeGreaterThan(7);
  });

  it("changes prediction under high and reduced consumption scenarios", () => {
    const normal = depletionPrediction(
      tanks,
      records,
      deliveries,
      "normal",
    ).days;
    const high = depletionPrediction(tanks, records, deliveries, "high").days;
    const reduced = depletionPrediction(
      tanks,
      records,
      deliveries,
      "reduced",
    ).days;
    expect(high).toBeLessThan(normal);
    expect(reduced).toBeGreaterThan(normal);
  });

  it("flags a meaningful deviation but not normal variation", () => {
    expect(detectAnomaly(records)?.direction).toBe("above");
    expect(detectAnomaly(records)?.deviation).toBeGreaterThan(20);
    expect(
      detectAnomaly(records.map((r) => ({ ...r, litres: 103 }))),
    ).toBeNull();
  });

  it("calculates delivery cost per thousand litres", () => {
    expect(pricePerThousand({ ...deliveries[0], receivedQuantity: 400 })).toBe(
      800,
    );
    expect(pricePerThousand({ ...deliveries[0], receivedQuantity: 0 })).toBe(0);
  });

  it("handles zero consumption, delayed delivery and invalid numeric values safely", () => {
    const noUsage = depletionPrediction(
      tanks,
      [],
      deliveries,
      "normal",
      new Date("2027-01-01T00:00:00.000Z"),
    );
    const delayed = depletionPrediction(
      tanks,
      records,
      deliveries,
      "delayed",
      new Date("2027-01-01T00:00:00.000Z"),
    );
    expect(noUsage.rate).toBe(1);
    expect(noUsage.days).toBeGreaterThan(0);
    expect(delayed.deliveryBoost).toBe(0);
    expect(
      incomingDeliveries(
        [{ ...deliveries[0], orderedQuantity: Number.NaN }],
        new Date("2027-01-01T00:00:00.000Z"),
      ),
    ).toBe(0);
    expect(totalInventory([{ ...tanks[0], currentVolume: Number.NaN }])).toBe(
      0,
    );
  });

  it("uses the current date when checking scheduled deliveries by default", () => {
    const futureDelivery = {
      ...deliveries[0],
      deliveryDate: new Date(Date.now() + 86_400_000).toISOString(),
    };
    expect(incomingDeliveries([futureDelivery])).toBe(400);
  });
});
