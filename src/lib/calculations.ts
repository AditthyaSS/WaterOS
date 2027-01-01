import type {
  ConsumptionRecord,
  Delivery,
  PredictionScenario,
  Tank,
} from "./types";

const safeNonNegative = (value: number) =>
  Number.isFinite(value) ? Math.max(value, 0) : 0;
export const sum = (values: number[]) =>
  values.reduce((total, value) => total + safeNonNegative(value), 0);
export const totalCapacity = (tanks: Tank[]) =>
  sum(tanks.map((tank) => tank.capacity));
export const totalInventory = (tanks: Tank[]) =>
  sum(
    tanks.map((tank) =>
      Math.min(
        safeNonNegative(tank.currentVolume),
        safeNonNegative(tank.capacity),
      ),
    ),
  );
export const reserveVolume = (tanks: Tank[]) =>
  sum(
    tanks.map(
      (tank) =>
        safeNonNegative(tank.capacity) *
        (Math.min(100, safeNonNegative(tank.reserveThreshold)) / 100),
    ),
  );
export const inventoryPercent = (tanks: Tank[]) => {
  const capacity = totalCapacity(tanks);
  return capacity ? (totalInventory(tanks) / capacity) * 100 : 0;
};
export const average = (values: number[]) =>
  values.length ? sum(values) / values.length : 0;

export function latestDailyConsumption(records: ConsumptionRecord[], days = 7) {
  return average(
    records
      .slice(-Math.max(0, days))
      .map((record) => safeNonNegative(record.litres)),
  );
}

export function monthlyConsumption(records: ConsumptionRecord[]) {
  return sum(records.slice(-30).map((record) => record.litres));
}

export function incomingDeliveries(
  deliveries: Delivery[],
  now = new Date(),
) {
  return sum(
    deliveries
      .filter(
        (delivery) =>
          delivery.status === "Scheduled" &&
          !Number.isNaN(new Date(delivery.deliveryDate).getTime()) &&
          new Date(delivery.deliveryDate) >= now,
      )
      .map((delivery) => delivery.orderedQuantity),
  );
}

export function depletionPrediction(
  tanks: Tank[],
  records: ConsumptionRecord[],
  deliveries: Delivery[],
  scenario: PredictionScenario = "normal",
  now?: Date,
) {
  const referenceDate = now ?? new Date();
  const current = totalInventory(tanks);
  const reserve = reserveVolume(tanks);
  const baseRate = Math.max(latestDailyConsumption(records), 1);
  const multiplier =
    scenario === "high" ? 1.25 : scenario === "reduced" ? 0.8 : 1;
  const deliveryBoost =
    scenario === "delayed" ? 0 : incomingDeliveries(deliveries, referenceDate);
  const available = Math.max(current + deliveryBoost - reserve, 0);
  const days = available / (baseRate * multiplier);
  const depletionDate = new Date(referenceDate);
  depletionDate.setDate(
    depletionDate.getDate() + Math.max(0, Math.floor(days)),
  );
  return {
    current,
    reserve,
    baseRate,
    rate: baseRate * multiplier,
    deliveryBoost,
    available,
    days,
    depletionDate,
  };
}

export function detectAnomaly(records: ConsumptionRecord[]) {
  if (records.length < 8) return null;
  const latest = records.at(-1)?.litres ?? 0;
  const baseline = latestDailyConsumption(records.slice(0, -1), 7);
  const deviation = baseline ? ((latest - baseline) / baseline) * 100 : 0;
  if (Math.abs(deviation) < 20) return null;
  return {
    latest,
    baseline,
    deviation,
    direction: deviation > 0 ? "above" : ("below" as const),
  };
}

export function pricePerThousand(delivery: Delivery) {
  return delivery.receivedQuantity > 0 && Number.isFinite(delivery.price)
    ? (Math.max(delivery.price, 0) / delivery.receivedQuantity) * 1000
    : 0;
}

export function formatLitres(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function dateLabel(date: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
  }).format(new Date(date));
}
