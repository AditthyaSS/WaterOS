import type { WaterOSState } from "./types";

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};
const dateFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

export const DEMO_DATA: WaterOSState = {
  community: {
    name: "Greenwood Residency",
    city: "Bengaluru",
    households: 100,
    address: "Sarjapur Road, Bengaluru 560035",
    plan: "Professional",
  },
  tanks: [
    {
      id: "tank-1",
      name: "Main UG Sump",
      location: "Basement · Block A",
      capacity: 120000,
      currentVolume: 79200,
      source: "BWSSB",
      lastReading: daysAgo(0),
      reserveThreshold: 25,
      status: "Operational",
    },
    {
      id: "tank-2",
      name: "Terrace Tank A",
      location: "Block A · Level 12",
      capacity: 30000,
      currentVolume: 21400,
      source: "BWSSB",
      lastReading: daysAgo(0),
      reserveThreshold: 20,
      status: "Operational",
    },
    {
      id: "tank-3",
      name: "Terrace Tank B",
      location: "Block B · Level 12",
      capacity: 30000,
      currentVolume: 9800,
      source: "Tanker",
      lastReading: daysAgo(1),
      reserveThreshold: 25,
      status: "Operational",
    },
    {
      id: "tank-4",
      name: "STP Reuse Tank",
      location: "Utility yard",
      capacity: 20000,
      currentVolume: 14200,
      source: "Treated water",
      lastReading: daysAgo(0),
      reserveThreshold: 15,
      status: "Operational",
    },
  ],
  consumption: Array.from({ length: 30 }, (_, index) => {
    const day = 29 - index;
    const date = new Date();
    date.setDate(date.getDate() - day);
    return {
      date: date.toISOString(),
      litres: Math.round(
        58500 + Math.sin(index / 2.7) * 4600 + (index === 29 ? 6900 : 0),
      ),
      source: index % 5 === 0 ? "Tanker" : "BWSSB",
    };
  }),
  deliveries: [
    {
      id: "del-1",
      supplier: "AquaFlow Tankers",
      contact: "+91 98450 22118",
      deliveryDate: dateFromNow(1),
      orderedQuantity: 12000,
      receivedQuantity: 0,
      price: 8400,
      source: "Tanker",
      status: "Scheduled",
      verification: "Pending",
    },
    {
      id: "del-2",
      supplier: "AquaFlow Tankers",
      contact: "+91 98450 22118",
      deliveryDate: daysAgo(3),
      orderedQuantity: 12000,
      receivedQuantity: 11800,
      price: 8260,
      source: "Tanker",
      status: "Received",
      verification: "Verified",
    },
    {
      id: "del-3",
      supplier: "Bengaluru Water Co.",
      contact: "+91 98861 77420",
      deliveryDate: daysAgo(9),
      orderedQuantity: 18000,
      receivedQuantity: 17600,
      price: 13200,
      source: "Tanker",
      status: "Received",
      verification: "Verified",
    },
    {
      id: "del-4",
      supplier: "AquaFlow Tankers",
      contact: "+91 98450 22118",
      deliveryDate: daysAgo(16),
      orderedQuantity: 12000,
      receivedQuantity: 12000,
      price: 8400,
      source: "Tanker",
      status: "Received",
      verification: "Verified",
    },
  ],
  quality: [
    {
      id: "quality-1",
      date: daysAgo(1),
      location: "Main UG Sump",
      ph: 7.3,
      turbidity: 0.8,
      tds: 214,
      chlorine: 0.34,
    },
    {
      id: "quality-2",
      date: daysAgo(8),
      location: "Terrace Tank A",
      ph: 7.1,
      turbidity: 1.2,
      tds: 228,
      chlorine: 0.29,
    },
    {
      id: "quality-3",
      date: daysAgo(15),
      location: "Main UG Sump",
      ph: 6.6,
      turbidity: 2.9,
      tds: 304,
      chlorine: 0.18,
    },
  ],
  alerts: [
    {
      id: "alert-1",
      severity: "critical",
      title: "Terrace Tank B below reserve",
      description:
        "Current level is 32.7% and approaching the 25% minimum reserve.",
      action: "Review next delivery and reduce non-essential use.",
      date: daysAgo(0),
      read: false,
    },
    {
      id: "alert-2",
      severity: "warning",
      title: "Consumption spike detected",
      description: "Today is 11.4% above the 7-day baseline.",
      action: "Check irrigation and common-area usage for unusual activity.",
      date: daysAgo(0),
      read: false,
    },
    {
      id: "alert-3",
      severity: "info",
      title: "Tanker delivery tomorrow",
      description: "AquaFlow Tankers · 12,000 litres scheduled for tomorrow.",
      action: "Verify quantity and meter reading on receipt.",
      date: daysAgo(0),
      read: true,
    },
    {
      id: "alert-4",
      severity: "warning",
      title: "Quality reading needs review",
      description:
        "Previous turbidity reading exceeded the configured 2.0 NTU reference.",
      action: "Schedule a repeat test at the Main UG Sump.",
      date: daysAgo(3),
      read: true,
    },
  ],
  activities: [
    {
      id: "activity-1",
      title: "Tank reading recorded",
      description: "Main UG Sump · 79,200 L",
      date: daysAgo(0),
      tone: "aqua",
    },
    {
      id: "activity-2",
      title: "Delivery verified",
      description: "AquaFlow Tankers · 11,800 L",
      date: daysAgo(3),
      tone: "green",
    },
    {
      id: "activity-3",
      title: "Quality test added",
      description: "pH 7.3 · TDS 214 ppm",
      date: daysAgo(1),
      tone: "aqua",
    },
    {
      id: "activity-4",
      title: "Reserve warning created",
      description: "Terrace Tank B",
      date: daysAgo(0),
      tone: "amber",
    },
  ],
};
