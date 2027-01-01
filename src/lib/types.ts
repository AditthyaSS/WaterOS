export type WaterSource =
  "BWSSB" | "Borewell" | "Tanker" | "Rainwater" | "Treated water";
export type TankStatus = "Operational" | "Maintenance";
export type DeliveryStatus = "Scheduled" | "Received" | "Cancelled";
export type VerificationStatus = "Pending" | "Verified";
export type AlertSeverity = "critical" | "warning" | "info";

export type Tank = {
  id: string;
  name: string;
  location: string;
  capacity: number;
  currentVolume: number;
  source: WaterSource;
  lastReading: string;
  reserveThreshold: number;
  status: TankStatus;
};

export type ConsumptionRecord = {
  date: string;
  litres: number;
  source: WaterSource;
};

export type Delivery = {
  id: string;
  supplier: string;
  contact: string;
  deliveryDate: string;
  orderedQuantity: number;
  receivedQuantity: number;
  price: number;
  source: WaterSource;
  status: DeliveryStatus;
  verification: VerificationStatus;
};

export type QualityRecord = {
  id: string;
  date: string;
  location: string;
  ph: number;
  turbidity: number;
  tds: number;
  chlorine: number;
};

export type Alert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  action: string;
  date: string;
  read: boolean;
};

export type Activity = {
  id: string;
  title: string;
  description: string;
  date: string;
  tone: "aqua" | "green" | "amber" | "red";
};

export type Community = {
  name: string;
  city: string;
  households: number;
  address: string;
  plan: string;
};

export type WaterOSState = {
  community: Community;
  tanks: Tank[];
  consumption: ConsumptionRecord[];
  deliveries: Delivery[];
  quality: QualityRecord[];
  alerts: Alert[];
  activities: Activity[];
};

export type PredictionScenario = "normal" | "high" | "reduced" | "delayed";
