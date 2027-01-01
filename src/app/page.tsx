"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Droplets,
  FileDown,
  Gauge,
  LayoutDashboard,
  LineChart,
  Menu,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  Waves,
  X,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DEMO_DATA } from "@/lib/demo-data";
import {
  dateLabel,
  depletionPrediction,
  detectAnomaly,
  formatCurrency,
  formatLitres,
  inventoryPercent,
  monthlyConsumption,
  pricePerThousand,
  totalCapacity,
  totalInventory,
} from "@/lib/calculations";
import { loadState, resetState, saveState } from "@/lib/storage";
import {
  alertSchema,
  deliverySchema,
  qualitySchema,
  tankSchema,
} from "@/lib/validation";
import type {
  Alert,
  Delivery,
  PredictionScenario,
  QualityRecord,
  Tank,
  WaterOSState,
} from "@/lib/types";

type Section =
  | "overview"
  | "tanks"
  | "consumption"
  | "predictions"
  | "deliveries"
  | "quality"
  | "alerts"
  | "reports"
  | "settings";
const nav: {
  id: Section;
  label: string;
  icon: typeof LayoutDashboard;
  group?: string;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tanks", label: "Water Tanks", icon: Gauge },
  { id: "consumption", label: "Consumption", icon: LineChart },
  { id: "predictions", label: "Predictions", icon: Sparkles },
  { id: "deliveries", label: "Tanker Management", icon: Truck },
  { id: "quality", label: "Water Quality", icon: ShieldCheck },
  { id: "alerts", label: "Alert Center", icon: Bell },
  { id: "reports", label: "Reports", icon: FileDown },
  { id: "settings", label: "Community Settings", icon: Settings2 },
];
const chartTooltip = {
  background: "#111c2b",
  border: "1px solid #22344a",
  borderRadius: 10,
  color: "#e8f2fb",
};
const DEMO_REFERENCE_DATE = new Date("2027-01-01T00:00:00.000Z");
const fmtDateInput = (date: string | Date = new Date()) => {
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
};
const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function formatRelative(date: string) {
  const diff = DEMO_REFERENCE_DATE.getTime() - new Date(date).getTime();
  const hours = Math.max(0, Math.floor(diff / 3600000));
  return hours < 1
    ? "Just now"
    : hours < 24
      ? `${hours}h ago`
      : `${Math.floor(hours / 24)}d ago`;
}
function cls(...values: Array<string | false | undefined>) {
  return values.filter(Boolean).join(" ");
}
function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled = false,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "subtle";
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cls(
        "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-aqua-500 text-slate-950 shadow-[0_0_20px_rgba(52,211,211,.12)] hover:bg-aqua-400",
        variant === "ghost" &&
          "border border-white/10 bg-white/[.03] text-slate-300 hover:border-aqua-400/30 hover:bg-white/[.06]",
        variant === "danger" &&
          "bg-red-400/10 text-red-300 hover:bg-red-400/20",
        variant === "subtle" &&
          "text-slate-400 hover:bg-white/[.06] hover:text-white",
      )}
    >
      {children}
    </button>
  );
}
function Card({
  children,
  className = "",
  title,
  action,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className={cls("surface overflow-hidden", className)}>
      {title && (
        <div className="flex items-center justify-between border-b border-white/[.06] px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "aqua",
  children,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Droplets;
  tone?: "aqua" | "green" | "amber" | "red";
  children?: React.ReactNode;
}) {
  return (
    <Card className="relative">
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[.12em] text-slate-500">
              {label}
            </p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {value}
            </p>
            <p
              className={cls(
                "mt-2 text-xs",
                tone === "green"
                  ? "text-emerald-300"
                  : tone === "amber"
                    ? "text-amber-300"
                    : tone === "red"
                      ? "text-red-300"
                      : "text-aqua-300",
              )}
            >
              {detail}
            </p>
          </div>
          <div
            className={cls(
              "rounded-xl p-2.5",
              tone === "green"
                ? "bg-emerald-400/10 text-emerald-300"
                : tone === "amber"
                  ? "bg-amber-400/10 text-amber-300"
                  : tone === "red"
                    ? "bg-red-400/10 text-red-300"
                    : "bg-aqua-400/10 text-aqua-300",
            )}
          >
            <Icon size={18} />
          </div>
        </div>
        {children}
      </div>
    </Card>
  );
}
function Empty({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 rounded-full border border-aqua-400/20 bg-aqua-400/10 p-3 text-aqua-300">
        <Droplets size={22} />
      </div>
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
function StatusPill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "green" | "amber" | "red" | "blue" | "neutral";
}) {
  return (
    <span
      className={cls(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
        tone === "green" && "bg-emerald-400/10 text-emerald-300",
        tone === "amber" && "bg-amber-400/10 text-amber-300",
        tone === "red" && "bg-red-400/10 text-red-300",
        tone === "blue" && "bg-aqua-400/10 text-aqua-300",
        tone === "neutral" && "bg-white/[.06] text-slate-400",
      )}
    >
      {children}
    </span>
  );
}
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}
function Input({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-lg border border-white/10 bg-[#0b1624] px-3 py-2.5 text-sm text-white outline-none transition focus:border-aqua-400/60"
    />
  );
}
function Select({ ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="w-full rounded-lg border border-white/10 bg-[#0b1624] px-3 py-2.5 text-sm text-white outline-none transition focus:border-aqua-400/60"
    />
  );
}

export default function Home() {
  const [state, setState] = useState<WaterOSState>(DEMO_DATA);
  const [section, setSection] = useState<Section>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [modal, setModal] = useState<
    "tank" | "delivery" | "quality" | "alert" | null
  >(null);
  const [editingTank, setEditingTank] = useState<Tank | null>(null);
  const [editingDelivery, setEditingDelivery] = useState<Delivery | null>(null);
  const [dateRange, setDateRange] = useState("7");
  const [referenceDate, setReferenceDate] = useState(DEMO_REFERENCE_DATE);
  useEffect(() => {
    queueMicrotask(() => {
      setState(loadState(DEMO_DATA));
      setHydrated(true);
      setReferenceDate(new Date());
    });
  }, []);
  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);
  const setData = <K extends keyof WaterOSState>(
    key: K,
    value: WaterOSState[K],
  ) => setState((old) => ({ ...old, [key]: value }));
  const metrics = useMemo(() => {
    const inv = totalInventory(state.tanks);
    const capacity = totalCapacity(state.tanks);
    const recentConsumption = state.consumption.slice(-7);
    const avg = recentConsumption.length
      ? recentConsumption.reduce((a, r) => a + r.litres, 0) /
        recentConsumption.length
      : 0;
    const pred = depletionPrediction(
      state.tanks,
      state.consumption,
      state.deliveries,
      "normal",
      referenceDate,
    );
    return {
      inv,
      capacity,
      avg,
      pred,
      percent: inventoryPercent(state.tanks),
      monthly: monthlyConsumption(state.consumption),
      tankerSpend: state.deliveries
        .filter((d) => d.status !== "Cancelled")
        .reduce((a, d) => a + d.price, 0),
      unread: state.alerts.filter((a) => !a.read).length,
    };
  }, [state, referenceDate]);
  const nextDelivery = useMemo(
    () =>
      state.deliveries
        .filter(
          (delivery) =>
            delivery.status === "Scheduled" &&
            new Date(delivery.deliveryDate).getTime() >= referenceDate.getTime(),
        )
        .sort(
          (a, b) =>
            new Date(a.deliveryDate).getTime() -
            new Date(b.deliveryDate).getTime(),
        )[0],
    [state.deliveries, referenceDate],
  );
  const navigate = (id: Section) => {
    setSection(id);
    setMobileNav(false);
  };
  const reset = () => {
    resetState();
    setState(DEMO_DATA);
  };
  return (
    <div className="min-h-screen bg-[#07111d] text-slate-200">
      <aside
        className={cls(
          "fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col border-r border-white/[.06] bg-[#091522] transition-transform lg:translate-x-0",
          mobileNav ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-[76px] items-center border-b border-white/[.06] px-5">
          <div className="brand-mark mr-3">
            <Waves size={19} />
          </div>
          <div>
            <div className="text-[15px] font-bold tracking-[.12em] text-white">
              WATEROS
            </div>
            <div className="text-[9px] font-medium uppercase tracking-[.2em] text-aqua-300/70">
              Water intelligence
            </div>
          </div>
          <button
            className="ml-auto text-slate-500 lg:hidden"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">
            Workspace
          </p>
          {nav.slice(0, 4).map((item) => (
            <NavItem
              key={item.id}
              item={item}
              active={section === item.id}
              onClick={() => navigate(item.id)}
            />
          ))}
          <p className="mb-2 mt-7 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">
            Operations
          </p>
          {nav.slice(4, 7).map((item) => (
            <NavItem
              key={item.id}
              item={item}
              active={section === item.id}
              onClick={() => navigate(item.id)}
            />
          ))}
          <p className="mb-2 mt-7 px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">
            Manage
          </p>
          {nav.slice(7).map((item) => (
            <NavItem
              key={item.id}
              item={item}
              active={section === item.id}
              onClick={() => navigate(item.id)}
            />
          ))}
        </div>
        <div className="mt-auto border-t border-white/[.06] p-4">
          <div className="rounded-xl border border-aqua-400/15 bg-aqua-400/[.05] p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-aqua-200">
              <CircleHelp size={14} /> Demo workspace
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              All records are local demo data. Nothing is connected to live
              sensors.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="avatar">AK</div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                Arjun Kumar
              </p>
              <p className="truncate text-[11px] text-slate-500">
                Association admin
              </p>
            </div>
            <MoreHorizontal size={16} className="ml-auto text-slate-600" />
          </div>
        </div>
      </aside>
      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[.06] bg-[#07111d]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              className="text-slate-400 lg:hidden"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={21} />
            </button>
            <div>
              <p className="text-sm font-semibold text-white">
                {nav.find((n) => n.id === section)?.label}
              </p>
              <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                Greenwood Residency{" "}
                <span className="mx-1.5 text-slate-700">·</span> Bengaluru
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <StatusPill tone="blue">
              <span className="h-1.5 w-1.5 rounded-full bg-aqua-300" /> Demo
              data
            </StatusPill>
            <button
              className="relative rounded-lg p-2 text-slate-400 hover:bg-white/[.06] hover:text-white"
              onClick={() => navigate("alerts")}
            >
              <Bell size={18} />
              {metrics.unread > 0 && (
                <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-300" />
              )}
            </button>
            <div className="hidden h-6 w-px bg-white/10 sm:block" />
            <button className="hidden items-center gap-2 text-left sm:flex">
              <div className="avatar">AK</div>
              <ChevronDown size={14} className="text-slate-500" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 lg:px-9">
          {section === "overview" && (
            <Overview
              state={state}
              metrics={metrics}
              navigate={navigate}
              nextDelivery={nextDelivery}
            />
          )}
          {section === "tanks" && (
            <Tanks
              state={state}
              setData={setData}
              openNew={() => {
                setEditingTank(null);
                setModal("tank");
              }}
              edit={(tank) => {
                setEditingTank(tank);
                setModal("tank");
              }}
            />
          )}
          {section === "consumption" && (
            <Consumption
              state={state}
              dateRange={dateRange}
              setDateRange={setDateRange}
            />
          )}
          {section === "predictions" && (
            <Predictions state={state} now={referenceDate} />
          )}
          {section === "deliveries" && (
            <Deliveries
              state={state}
              openNew={() => {
                setEditingDelivery(null);
                setModal("delivery");
              }}
              edit={(delivery) => {
                setEditingDelivery(delivery);
                setModal("delivery");
              }}
            />
          )}
          {section === "quality" && (
            <Quality state={state} openNew={() => setModal("quality")} />
          )}
          {section === "alerts" && (
            <Alerts
              state={state}
              setData={setData}
              openNew={() => setModal("alert")}
            />
          )}
          {section === "reports" && <Reports state={state} />}
          {section === "settings" && <Settings state={state} reset={reset} />}
        </main>
      </div>
      {modal === "tank" && (
        <TankModal
          initial={editingTank}
          close={() => setModal(null)}
          save={(tank) => {
            setData(
              "tanks",
              editingTank
                ? state.tanks.map((t) =>
                    t.id === editingTank.id
                      ? {
                          ...tank,
                          id: editingTank.id,
                          lastReading: new Date().toISOString(),
                        }
                      : t,
                  )
                : [
                    ...state.tanks,
                    {
                      ...tank,
                      id: uid("tank"),
                      lastReading: new Date().toISOString(),
                    },
                  ],
            );
            setModal(null);
          }}
        />
      )}
      {modal === "delivery" && (
        <DeliveryModal
          initial={editingDelivery}
          close={() => setModal(null)}
          save={(delivery) => {
            setData(
              "deliveries",
              editingDelivery
                ? state.deliveries.map((d) =>
                    d.id === editingDelivery.id
                      ? { ...delivery, id: editingDelivery.id }
                      : d,
                  )
                : [...state.deliveries, { ...delivery, id: uid("del") }],
            );
            setModal(null);
          }}
        />
      )}
      {modal === "quality" && (
        <QualityModal
          close={() => setModal(null)}
          save={(quality) => {
            setData("quality", [
              { ...quality, id: uid("quality") },
              ...state.quality,
            ]);
            setModal(null);
          }}
        />
      )}
      {modal === "alert" && (
        <AlertModal
          close={() => setModal(null)}
          save={(alert) => {
            setData("alerts", [
              { ...alert, id: uid("alert"), read: false },
              ...state.alerts,
            ]);
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

function NavItem({
  item,
  active,
  onClick,
}: {
  item: (typeof nav)[number];
  active: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cls("nav-item", active && "nav-item-active")}
    >
      <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
      <span>{item.label}</span>
      {item.id === "alerts" && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-300" />
      )}
    </button>
  );
}

function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.18em] text-aqua-300/70">
          {eyebrow ?? "WATEROS intelligence"}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Overview({
  state,
  metrics,
  navigate,
  nextDelivery,
}: {
  state: WaterOSState;
  metrics: {
    inv: number;
    capacity: number;
    avg: number;
    pred: ReturnType<typeof depletionPrediction>;
    percent: number;
    monthly: number;
    tankerSpend: number;
    unread: number;
  };
  navigate: (id: Section) => void;
  nextDelivery?: Delivery;
}) {
  const consumptionChart = state.consumption.slice(-7).map((r) => ({
    day: dateLabel(r.date),
    litres: Math.round(r.litres / 1000),
  }));
  const sourceChart = [
    "BWSSB",
    "Tanker",
    "Borewell",
    "Rainwater",
    "Treated water",
  ]
    .map((source) => ({
      name: source,
      value: state.consumption
        .filter((r) => r.source === source)
        .reduce((a, r) => a + r.litres, 0),
    }))
    .filter((x) => x.value);
  const colors = ["#4ee4df", "#7286ff", "#f6c65b", "#70d6a0", "#c084fc"];
  return (
    <>
      <PageIntro
        eyebrow="Good morning, Arjun"
        title="Water command center"
        description="A clear view of your community's water inventory, consumption and next best actions."
        action={
          <Button onClick={() => navigate("reports")} variant="ghost">
            <FileDown size={16} /> Export snapshot
          </Button>
        }
      />
      <div className="mb-7 flex flex-wrap items-center gap-3 rounded-xl border border-aqua-400/15 bg-aqua-400/[.04] px-4 py-3 text-sm">
        <div className="flex items-center gap-2 text-aqua-200">
          <Sparkles size={16} />{" "}
          <span className="font-medium">Next best action</span>
        </div>
        <span className="hidden h-4 w-px bg-white/10 sm:block" />
        <span className="text-slate-400">
          {nextDelivery
            ? `Verify ${formatLitres(nextDelivery.orderedQuantity)} L from ${nextDelivery.supplier} on ${dateLabel(nextDelivery.deliveryDate)}.`
            : "Review the delivery plan and schedule the next replenishment."}
        </span>
        <button
          onClick={() => navigate("deliveries")}
          className="ml-auto text-xs font-medium text-aqua-300 hover:text-aqua-200"
        >
          Open delivery plan →
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Water inventory"
          value={`${formatLitres(metrics.inv)} L`}
          detail={`${metrics.percent.toFixed(1)}% of ${formatLitres(metrics.capacity)} L capacity`}
          icon={Droplets}
        >
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-aqua-500 to-blue-400"
              style={{ width: `${metrics.percent}%` }}
            />
          </div>
        </MetricCard>
        <MetricCard
          label="Today's consumption"
          value={`${formatLitres(state.consumption.at(-1)?.litres ?? 0)} L`}
          detail={
            metrics.avg > 0
              ? `${((state.consumption.at(-1)?.litres ?? 0) / metrics.avg - 1) * 100 > 0 ? "+" : ""}${(((state.consumption.at(-1)?.litres ?? 0) / metrics.avg - 1) * 100).toFixed(1)}% vs 7-day average`
              : "No consumption baseline yet"
          }
          icon={Activity}
          tone={detectAnomaly(state.consumption) ? "amber" : "green"}
        />
        <MetricCard
          label="Reserve runway"
          value={`${metrics.pred.days.toFixed(1)} days`}
          detail={`Estimated ${dateLabel(metrics.pred.depletionDate.toISOString())}`}
          icon={Zap}
          tone="amber"
        >
          <p className="mt-4 text-[11px] text-slate-600">
            Includes {formatLitres(metrics.pred.deliveryBoost)} L scheduled
            delivery
          </p>
        </MetricCard>
        <MetricCard
          label="Tanker spend"
          value={formatCurrency(metrics.tankerSpend)}
          detail={`${state.deliveries.length} deliveries in history`}
          icon={Truck}
          tone="green"
        >
          <p className="mt-4 text-[11px] text-slate-600">
            Avg.{" "}
            {formatCurrency(
              state.deliveries.length
                ? state.deliveries.reduce(
                    (a, d) => a + pricePerThousand(d),
                    0,
                  ) / state.deliveries.length
                : 0,
            )}{" "}
            / 1,000 L
          </p>
        </MetricCard>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr] ">
        <Card
          title="Water consumption"
          action={
            <button
              onClick={() => navigate("consumption")}
              className="text-xs text-aqua-300 hover:text-aqua-200"
            >
              View analytics →
            </button>
          }
        >
          <div className="h-[260px] px-2 pb-3 pt-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={consumptionChart}>
                <defs>
                  <linearGradient id="aquaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4ee4df" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#4ee4df" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff08" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={(v) => `${v}k`}
                />
                <Tooltip
                  contentStyle={chartTooltip}
                  formatter={(v) => [`${v}k L`, "Consumption"]}
                />
                <Area
                  type="monotone"
                  dataKey="litres"
                  stroke="#4ee4df"
                  strokeWidth={2.5}
                  fill="url(#aquaFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-2 border-t border-white/[.06] px-5 py-3 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-aqua-300" /> Litres
            consumed per day <span className="ml-auto">Last 7 days</span>
          </div>
        </Card>
        <Card
          title="Source distribution"
          action={
            <button
              onClick={() => navigate("consumption")}
              className="text-xs text-slate-500 hover:text-white"
            >
              Details
            </button>
          }
        >
          <div className="flex h-[260px] items-center gap-3 px-4">
            <div className="h-[190px] w-[55%]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {sourceChart.map((_, i) => (
                      <Cell key={i} fill={colors[i]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={chartTooltip}
                    formatter={(v) => [`${formatLitres(Number(v))} L`, "Used"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {sourceChart.map((source, index) => (
                <div
                  key={source.name}
                  className="flex items-center gap-2 text-xs"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: colors[index] }}
                  />
                  <span className="text-slate-400">{source.name}</span>
                  <span className="font-medium text-white">
                    {Math.round(
                      (source.value /
                        sourceChart.reduce((a, s) => a + s.value, 0)) *
                        100,
                    )}
                    %
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <Card
          title="Recent activity"
          action={
            <button
              onClick={() => navigate("reports")}
              className="text-xs text-aqua-300"
            >
              View all
            </button>
          }
        >
          <div className="divide-y divide-white/[.05]">
            {state.activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-3 px-5 py-3.5"
              >
                <div
                  className={cls(
                    "h-2 w-2 rounded-full",
                    activity.tone === "green"
                      ? "bg-emerald-300"
                      : activity.tone === "amber"
                        ? "bg-amber-300"
                        : activity.tone === "red"
                          ? "bg-red-300"
                          : "bg-aqua-300",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-200">{activity.title}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {activity.description}
                  </p>
                </div>
                <span className="text-[11px] text-slate-600">
                  {formatRelative(activity.date)}
                </span>
              </div>
            ))}
          </div>
        </Card>
        <Card
          title="Alerts requiring attention"
          action={
            <button
              onClick={() => navigate("alerts")}
              className="text-xs text-aqua-300"
            >
              See all
            </button>
          }
        >
          <div className="divide-y divide-white/[.05]">
            {state.alerts
              .filter((a) => !a.read)
              .slice(0, 3)
              .map((alert) => (
                <AlertRow key={alert.id} alert={alert} />
              ))}
          </div>
          {state.alerts.filter((a) => !a.read).length === 0 && (
            <Empty title="All clear" text="No unread alerts at the moment." />
          )}
        </Card>
      </div>
    </>
  );
}
function AlertRow({ alert, onClick }: { alert: Alert; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className="flex cursor-pointer gap-3 px-5 py-4 hover:bg-white/[.02]"
    >
      <div
        className={cls(
          "mt-0.5 rounded-lg p-2",
          alert.severity === "critical"
            ? "bg-red-400/10 text-red-300"
            : alert.severity === "warning"
              ? "bg-amber-400/10 text-amber-300"
              : "bg-aqua-400/10 text-aqua-300",
        )}
      >
        <AlertTriangle size={15} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-200">{alert.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {alert.description}
        </p>
        <p className="mt-2 text-[11px] text-slate-600">
          Recommended: {alert.action}
        </p>
      </div>
    </div>
  );
}

function Tanks({
  state,
  setData,
  openNew,
  edit,
}: {
  state: WaterOSState;
  setData: <K extends keyof WaterOSState>(
    key: K,
    value: WaterOSState[K],
  ) => void;
  openNew: () => void;
  edit: (tank: Tank) => void;
}) {
  return (
    <>
      <PageIntro
        title="Water tanks"
        description="Track storage levels across every tank and keep reserve thresholds visible."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> Add tank
          </Button>
        }
      />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total capacity"
          value={`${formatLitres(totalCapacity(state.tanks))} L`}
          detail={`${state.tanks.length} tanks configured`}
          icon={Gauge}
        />
        <MetricCard
          label="Available now"
          value={`${formatLitres(totalInventory(state.tanks))} L`}
          detail={`${inventoryPercent(state.tanks).toFixed(1)}% overall capacity`}
          icon={Droplets}
          tone="green"
        />
        <MetricCard
          label="At risk"
          value={`${state.tanks.filter((t) => (t.currentVolume / t.capacity) * 100 <= t.reserveThreshold + 10).length}`}
          detail="Tanks near reserve threshold"
          icon={AlertTriangle}
          tone="amber"
        />
      </div>
      <Card
        title="Tank inventory"
        action={
          <StatusPill tone="blue">
            {state.tanks.length} operational assets
          </StatusPill>
        }
      >
        <div className="hidden overflow-x-auto md:block">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tank</th>
                <th>Source</th>
                <th>Level</th>
                <th>Reserve</th>
                <th>Last reading</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.tanks.map((tank) => {
                const pct = (tank.currentVolume / tank.capacity) * 100;
                const risk = pct <= tank.reserveThreshold + 10;
                return (
                  <tr key={tank.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="tank-mini">
                          <div style={{ height: `${pct}%` }} />
                        </div>
                        <div>
                          <p className="font-medium text-white">{tank.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {tank.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm text-slate-300">
                        {tank.source}
                      </span>
                    </td>
                    <td>
                      <p className="text-sm font-medium text-white">
                        {formatLitres(tank.currentVolume)} L
                      </p>
                      <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cls(
                            "h-full rounded-full",
                            risk ? "bg-amber-300" : "bg-aqua-300",
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td>
                      <StatusPill tone={risk ? "amber" : "green"}>
                        {tank.reserveThreshold}% min
                      </StatusPill>
                    </td>
                    <td>
                      <span className="text-xs text-slate-500">
                        {formatRelative(tank.lastReading)}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Button
                          ariaLabel={`Edit ${tank.name} or record a reading`}
                          variant="subtle"
                          onClick={() => edit(tank)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </Button>
                        <Button
                          ariaLabel={`Delete ${tank.name}`}
                          variant="subtle"
                          onClick={() => {
                            if (confirm(`Delete ${tank.name}?`))
                              setData(
                                "tanks",
                                state.tanks.filter((t) => t.id !== tank.id),
                              );
                          }}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 p-4 md:hidden">
          {state.tanks.map((tank) => {
            const pct = (tank.currentVolume / tank.capacity) * 100;
            return (
              <div
                key={tank.id}
                className="rounded-xl border border-white/[.07] p-4"
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium text-white">{tank.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {tank.location}
                    </p>
                  </div>
                  <Button
                    ariaLabel={`Edit ${tank.name} or record a reading`}
                    variant="subtle"
                    onClick={() => edit(tank)}
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </Button>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-aqua-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-400">
                    {pct.toFixed(0)}%
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {formatLitres(tank.currentVolume)} L of{" "}
                  {formatLitres(tank.capacity)} L · {tank.source}
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

function Consumption({
  state,
  dateRange,
  setDateRange,
}: {
  state: WaterOSState;
  dateRange: string;
  setDateRange: (v: string) => void;
}) {
  const data = state.consumption.slice(-Number(dateRange)).map((r) => ({
    day: dateLabel(r.date),
    litres: Math.round(r.litres),
    bwssb: r.source === "BWSSB" ? Math.round(r.litres) : 0,
  }));
  const anomaly = detectAnomaly(state.consumption);
  const total = data.reduce((a, d) => a + d.litres, 0);
  return (
    <>
      <PageIntro
        title="Consumption intelligence"
        description="Understand how your community uses water and investigate meaningful deviations."
        action={
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="14">Last 14 days</option>
            <option value="30">Last 30 days</option>
          </Select>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Selected period"
          value={`${formatLitres(total)} L`}
          detail={`${dateRange} daily records`}
          icon={LineChart}
        />
        <MetricCard
          label="Daily average"
          value={`${formatLitres(data.length ? total / data.length : 0)} L`}
          detail={data.length ? "Across selected period" : "No records in selected period"}
          icon={Activity}
          tone="green"
        />
        <MetricCard
          label="Signal status"
          value={anomaly ? "Review needed" : "Within baseline"}
          detail={
            anomaly
              ? `${Math.abs(anomaly.deviation).toFixed(1)}% ${anomaly.direction} usual`
              : "No material deviation detected"
          }
          icon={anomaly ? AlertTriangle : Check}
          tone={anomaly ? "amber" : "green"}
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_.8fr]">
        <Card title="Daily usage trend">
          <div className="h-[350px] p-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} barSize={dateRange === "30" ? 12 : 24}>
                <CartesianGrid stroke="#ffffff08" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  interval={dateRange === "30" ? 3 : 0}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  contentStyle={chartTooltip}
                  formatter={(v) => [`${formatLitres(Number(v))} L`, "Used"]}
                />
                <Bar dataKey="litres" radius={[4, 4, 0, 0]} fill="#4ee4df" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Anomaly detection">
          <div className="p-5">
            {anomaly ? (
              <>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-amber-400/10 p-2 text-amber-300">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      Consumption is {Math.abs(anomaly.deviation).toFixed(1)}%{" "}
                      {anomaly.direction} baseline
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      Latest usage is {formatLitres(anomaly.latest)} L against a
                      rolling baseline of {formatLitres(anomaly.baseline)} L.
                    </p>
                  </div>
                </div>
                <div className="mt-5 rounded-lg border border-amber-300/10 bg-amber-300/[.04] p-3 text-xs leading-relaxed text-amber-100/70">
                  This is a signal for investigation, not a confirmed leak.
                  Check irrigation, housekeeping and common-area schedules
                  before taking action.
                </div>
              </>
            ) : (
              <div className="py-8 text-center">
                <Check className="mx-auto text-emerald-300" />
                <p className="mt-3 font-medium text-white">
                  No unusual patterns
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  The latest reading is within 20% of the rolling 7-day
                  baseline.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
      <Card className="mt-4" title="Source mix">
        <div className="grid gap-3 p-5 sm:grid-cols-4 xl:grid-cols-5">
          {["BWSSB", "Tanker", "Borewell", "Rainwater", "Treated water"].map((source) => {
            const litres = state.consumption
              .filter((r) => r.source === source)
              .slice(-Number(dateRange))
              .reduce((a, r) => a + r.litres, 0);
            return (
              <div
                key={source}
                className="rounded-lg border border-white/[.06] p-4"
              >
                <p className="text-xs text-slate-500">{source}</p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {formatLitres(litres)} L
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  {total ? Math.round((litres / total) * 100) : 0}% of period
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

function Predictions({ state, now }: { state: WaterOSState; now: Date }) {
  const [scenario, setScenario] = useState<PredictionScenario>("normal");
  const nextDelivery = state.deliveries
    .filter(
      (delivery) =>
        delivery.status === "Scheduled" &&
        new Date(delivery.deliveryDate).getTime() >= now.getTime(),
    )
    .sort(
      (a, b) =>
        new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime(),
    )[0];
  const prediction = depletionPrediction(
    state.tanks,
    state.consumption,
    state.deliveries,
    scenario,
    now,
  );
  const scenarios: {
    id: PredictionScenario;
    label: string;
    caption: string;
  }[] = [
    { id: "normal", label: "Normal", caption: "Current 7-day rate" },
    { id: "high", label: "High usage", caption: "+25% consumption" },
    { id: "reduced", label: "Reduced usage", caption: "−20% consumption" },
    {
      id: "delayed",
      label: "Delivery delayed",
      caption: "No scheduled tanker",
    },
  ];
  return (
    <>
      <PageIntro
        eyebrow="Decision support"
        title="Predictive water intelligence"
        description="Transparent runway scenarios built from current inventory, observed usage and scheduled deliveries."
      />
      <div className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
        <Card className="overflow-visible">
          <div className="border-b border-white/[.06] p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Reserve runway
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Time until the community reaches its minimum reserve.
                </p>
              </div>
              <div className="rounded-lg bg-aqua-400/10 p-2.5 text-aqua-300">
                <Sparkles size={18} />
              </div>
            </div>
            <div className="mt-7 flex items-end gap-3">
              <span className="text-5xl font-semibold tracking-tight text-white">
                {prediction.days.toFixed(1)}
              </span>
              <span className="mb-1 text-lg text-slate-500">days</span>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              Reserve reached around{" "}
              <span className="font-medium text-aqua-200">
                {dateLabel(prediction.depletionDate.toISOString())}
              </span>
            </p>
            <div className="mt-7">
              <div className="flex justify-between text-xs text-slate-500">
                <span>{formatLitres(prediction.current)} L available</span>
                <span>{formatLitres(prediction.reserve)} L reserve floor</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-aqua-500 to-blue-400"
                  style={{
                    width: `${Math.min(100, Math.max(2, (prediction.available / Math.max(prediction.current, 1)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px bg-white/[.06] sm:grid-cols-4">
            {[
              ["Daily rate", `${formatLitres(prediction.rate)} L`],
              ["Reserve floor", `${formatLitres(prediction.reserve)} L`],
              [
                "Scheduled inflow",
                `${formatLitres(prediction.deliveryBoost)} L`,
              ],
              ["Current inventory", `${formatLitres(prediction.current)} L`],
            ].map(([label, value]) => (
              <div key={label} className="bg-[#101c2b] p-4">
                <p className="text-[11px] text-slate-500">{label}</p>
                <p className="mt-1.5 text-sm font-medium text-white">{value}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Recommended action">
          <div className="p-5">
            <div className="rounded-xl border border-amber-300/15 bg-amber-300/[.05] p-4">
              <div className="flex gap-3">
                <Zap size={18} className="mt-0.5 text-amber-300" />
                <div>
                  <p className="text-sm font-medium text-amber-100">
                    Protect the next 7 days
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-amber-100/60">
                    {nextDelivery
                      ? `Verify the scheduled ${formatLitres(nextDelivery.orderedQuantity)} L delivery from ${nextDelivery.supplier} and review Terrace Tank B, which is closest to its reserve floor.`
                      : "Review Terrace Tank B, which is closest to its reserve floor, and schedule the next replenishment."}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-5 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Inventory used in model</span>
                <span className="text-slate-200">
                  {formatLitres(prediction.current)} L
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rolling baseline</span>
                <span className="text-slate-200">
                  {formatLitres(prediction.baseRate)} L/day
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Reserve thresholds</span>
                <span className="text-slate-200">Per tank configuration</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
      <Card
        className="mt-4"
        title="Scenario planner"
        action={
          <span className="text-xs text-slate-500">
            Select a scenario to recalculate
          </span>
        }
      >
        <div className="grid gap-3 p-5 sm:grid-cols-4">
          {scenarios.map((item) => {
            const active = item.id === scenario;
            const p = depletionPrediction(
              state.tanks,
              state.consumption,
              state.deliveries,
              item.id,
              now,
            );
            return (
              <button
                key={item.id}
                onClick={() => setScenario(item.id)}
                className={cls(
                  "rounded-xl border p-4 text-left transition",
                  active
                    ? "border-aqua-300/50 bg-aqua-300/[.07]"
                    : "border-white/[.07] bg-white/[.02] hover:border-white/20",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cls(
                      "text-sm font-medium",
                      active ? "text-aqua-200" : "text-white",
                    )}
                  >
                    {item.label}
                  </span>
                  {active && <Check size={15} className="text-aqua-300" />}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {item.caption}
                </p>
                <p className="mt-5 text-2xl font-semibold text-white">
                  {p.days.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    days
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  Until reserve floor
                </p>
              </button>
            );
          })}
        </div>
        <div className="border-t border-white/[.06] px-5 py-4 text-xs leading-relaxed text-slate-500">
          <span className="font-medium text-slate-300">How this works:</span>{" "}
          WATEROS subtracts the configured minimum reserve from available
          inventory, adds eligible scheduled deliveries and divides the result
          by the selected daily consumption rate. It is deterministic decision
          support, not an AI forecast.
        </div>
      </Card>
    </>
  );
}

function Deliveries({
  state,
  openNew,
  edit,
}: {
  state: WaterOSState;
  openNew: () => void;
  edit: (delivery: Delivery) => void;
}) {
  const received = state.deliveries.filter((d) => d.status === "Received");
  const suppliers = [...new Set(state.deliveries.map((d) => d.supplier))];
  return (
    <>
      <PageIntro
        title="Tanker management"
        description="Plan, verify and learn from every external water delivery."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> New delivery
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="This month"
          value={formatCurrency(
            state.deliveries.reduce((a, d) => a + d.price, 0),
          )}
          detail={`${state.deliveries.length} records`}
          icon={Truck}
          tone="green"
        />
        <MetricCard
          label="Received volume"
          value={`${formatLitres(received.reduce((a, d) => a + d.receivedQuantity, 0))} L`}
          detail="Across verified and received loads"
          icon={Droplets}
        />
        <MetricCard
          label="Average rate"
          value={formatCurrency(
            received.length
              ? received.reduce((a, d) => a + pricePerThousand(d), 0) /
                  received.length
              : 0,
          )}
          detail="Per 1,000 litres"
          icon={Activity}
          tone="amber"
        />
      </div>
      <Card
        className="mt-4"
        title="Delivery history"
        action={
          <StatusPill tone="blue">
            {state.deliveries.filter((d) => d.status === "Scheduled").length}{" "}
            scheduled
          </StatusPill>
        }
      >
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Delivery date</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>Status</th>
                <th>Verification</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.deliveries.map((delivery) => (
                <tr key={delivery.id}>
                  <td>
                    <p className="font-medium text-white">
                      {delivery.supplier}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {delivery.contact}
                    </p>
                  </td>
                  <td className="text-sm text-slate-300">
                    {dateLabel(delivery.deliveryDate)}
                  </td>
                  <td>
                    <p className="text-sm text-white">
                      {formatLitres(
                        delivery.receivedQuantity || delivery.orderedQuantity,
                      )}{" "}
                      L
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      of {formatLitres(delivery.orderedQuantity)} ordered
                    </p>
                  </td>
                  <td className="text-sm text-slate-300">
                    {formatCurrency(pricePerThousand(delivery))}
                  </td>
                  <td>
                    <StatusPill
                      tone={
                        delivery.status === "Received"
                          ? "green"
                          : delivery.status === "Scheduled"
                            ? "amber"
                            : "red"
                      }
                    >
                      {delivery.status}
                    </StatusPill>
                  </td>
                  <td>
                    <StatusPill
                      tone={
                        delivery.verification === "Verified"
                          ? "green"
                          : "neutral"
                      }
                    >
                      {delivery.verification}
                    </StatusPill>
                  </td>
                  <td>
                    <Button
                      ariaLabel={`Edit delivery from ${delivery.supplier}`}
                      variant="subtle"
                      onClick={() => edit(delivery)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card className="mt-4" title="Supplier performance">
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {suppliers.map((supplier) => {
            const records = state.deliveries.filter(
              (d) => d.supplier === supplier,
            );
            const onTime = records.filter(
              (d) => d.status === "Received",
            ).length;
            return (
              <div
                key={supplier}
                className="rounded-xl border border-white/[.07] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-white">{supplier}</p>
                  <StatusPill tone="green">
                    {Math.round((onTime / records.length) * 100)}% received
                  </StatusPill>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-slate-600">Loads</p>
                    <p className="mt-1 text-slate-300">{records.length}</p>
                  </div>
                  <div>
                    <p className="text-slate-600">Volume</p>
                    <p className="mt-1 text-slate-300">
                      {formatLitres(
                        records.reduce((a, d) => a + d.receivedQuantity, 0),
                      )}{" "}
                      L
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-600">Avg rate</p>
                    <p className="mt-1 text-slate-300">
                      {formatCurrency(
                        records.reduce((a, d) => a + pricePerThousand(d), 0) /
                          records.length,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

function Quality({
  state,
  openNew,
}: {
  state: WaterOSState;
  openNew: () => void;
}) {
  const latest = state.quality[0];
  const outOfRange =
    latest &&
    (latest.ph < 6.5 ||
      latest.ph > 8.5 ||
      latest.turbidity > 2 ||
      latest.tds > 500 ||
      latest.chlorine < 0.2 ||
      latest.chlorine > 0.5);
  return (
    <>
      <PageIntro
        title="Water quality"
        description="Log manual readings, compare them with configured reference bands and keep testing history accessible."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> Add reading
          </Button>
        }
      />
      <div className="mb-4 rounded-xl border border-amber-300/15 bg-amber-300/[.04] px-4 py-3 text-xs leading-relaxed text-amber-100/70">
        <AlertTriangle size={14} className="mr-2 inline text-amber-300" />{" "}
        WATEROS surfaces readings against reference thresholds. It does not
        independently certify water safety or replace laboratory testing.
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ["pH", latest?.ph.toFixed(1) ?? "—", "Reference 6.5–8.5"],
          [
            "Turbidity",
            latest ? `${latest.turbidity.toFixed(1)} NTU` : "—",
            "Reference ≤ 2.0 NTU",
          ],
          ["TDS", latest ? `${latest.tds} ppm` : "—", "Reference ≤ 500 ppm"],
          [
            "Chlorine residual",
            latest ? `${latest.chlorine.toFixed(2)} mg/L` : "—",
            "Reference 0.2–0.5 mg/L",
          ],
        ].map(([label, value, ref]) => (
          <MetricCard
            key={label}
            label={label}
            value={value}
            detail={ref}
            icon={ShieldCheck}
            tone={outOfRange ? "amber" : "green"}
          />
        ))}
      </div>
      <Card
        className="mt-4"
        title="Testing history"
        action={
          latest && (
            <StatusPill tone={outOfRange ? "amber" : "green"}>
              {outOfRange
                ? "Review latest reading"
                : "Latest in reference band"}
            </StatusPill>
          )
        }
      >
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Location</th>
                <th>pH</th>
                <th>Turbidity</th>
                <th>TDS</th>
                <th>Chlorine residual</th>
              </tr>
            </thead>
            <tbody>
              {state.quality.map((record) => (
                <tr key={record.id}>
                  <td className="text-sm text-slate-300">
                    {dateLabel(record.date)}
                  </td>
                  <td className="text-sm font-medium text-white">
                    {record.location}
                  </td>
                  <td
                    className={cls(
                      "text-sm",
                      record.ph < 6.5 || record.ph > 8.5
                        ? "text-amber-300"
                        : "text-slate-300",
                    )}
                  >
                    {record.ph.toFixed(1)}
                  </td>
                  <td
                    className={cls(
                      "text-sm",
                      record.turbidity > 2
                        ? "text-amber-300"
                        : "text-slate-300",
                    )}
                  >
                    {record.turbidity.toFixed(1)} NTU
                  </td>
                  <td
                    className={cls(
                      "text-sm",
                      record.tds > 500 ? "text-amber-300" : "text-slate-300",
                    )}
                  >
                    {record.tds} ppm
                  </td>
                  <td
                    className={cls(
                      "text-sm",
                      record.chlorine < 0.2 || record.chlorine > 0.5
                        ? "text-amber-300"
                        : "text-slate-300",
                    )}
                  >
                    {record.chlorine.toFixed(2)} mg/L
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

function Alerts({
  state,
  setData,
  openNew,
}: {
  state: WaterOSState;
  setData: <K extends keyof WaterOSState>(
    key: K,
    value: WaterOSState[K],
  ) => void;
  openNew: () => void;
}) {
  const unread = state.alerts.filter((a) => !a.read).length;
  return (
    <>
      <PageIntro
        title="Alert center"
        description="A single queue for low levels, usage signals, delivery reminders and quality warnings."
        action={
          <div className="flex gap-2">
            <Button onClick={openNew}>
              <Plus size={16} /> New alert
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                setData(
                  "alerts",
                  state.alerts.map((a) => ({ ...a, read: true })),
                )
              }
            >
              <Check size={16} /> Mark all read
            </Button>
          </div>
        }
      />
      <div className="mb-4 flex gap-3">
        <StatusPill tone={unread ? "amber" : "green"}>
          {unread} unread
        </StatusPill>
        <StatusPill>{state.alerts.length} total alerts</StatusPill>
      </div>
      <Card>
        <div className="divide-y divide-white/[.06]">
          {state.alerts.map((alert) => (
            <div
              key={alert.id}
              className={cls(
                "flex items-start gap-4 px-5 py-5",
                !alert.read && "bg-white/[.015]",
              )}
            >
              <div
                className={cls(
                  "mt-0.5 rounded-xl p-2.5",
                  alert.severity === "critical"
                    ? "bg-red-400/10 text-red-300"
                    : alert.severity === "warning"
                      ? "bg-amber-400/10 text-amber-300"
                      : "bg-aqua-400/10 text-aqua-300",
                )}
              >
                <AlertTriangle size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium text-white">{alert.title}</h3>
                  {!alert.read && (
                    <span className="h-1.5 w-1.5 rounded-full bg-aqua-300" />
                  )}
                </div>
                <p className="mt-1.5 text-sm text-slate-400">
                  {alert.description}
                </p>
                <p className="mt-2 text-xs text-slate-600">
                  Recommended action: {alert.action}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="whitespace-nowrap text-[11px] text-slate-600">
                  {formatRelative(alert.date)}
                </span>
                {!alert.read && (
                  <Button
                    variant="subtle"
                    onClick={() =>
                      setData(
                        "alerts",
                        state.alerts.map((a) =>
                          a.id === alert.id ? { ...a, read: true } : a,
                        ),
                      )
                    }
                  >
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function Reports({ state }: { state: WaterOSState }) {
  const exportCsv = (name: string, rows: string[][]) => {
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const reportCards = [
    {
      title: "Consumption summary",
      detail: "Daily usage for the last 30 days",
      icon: LineChart,
      action: () =>
        exportCsv("wateros-consumption", [
          ["Date", "Litres", "Source"],
          ...state.consumption.map((r) => [r.date, String(r.litres), r.source]),
        ]),
    },
    {
      title: "Inventory summary",
      detail: "Current tank levels and thresholds",
      icon: Droplets,
      action: () =>
        exportCsv("wateros-inventory", [
          ["Tank", "Location", "Capacity", "Current", "Reserve %"],
          ...state.tanks.map((t) => [
            t.name,
            t.location,
            String(t.capacity),
            String(t.currentVolume),
            String(t.reserveThreshold),
          ]),
        ]),
    },
    {
      title: "Tanker expenditure",
      detail: "Delivery cost and supplier history",
      icon: Truck,
      action: () =>
        exportCsv("wateros-deliveries", [
          ["Supplier", "Date", "Ordered L", "Received L", "Price", "Status"],
          ...state.deliveries.map((d) => [
            d.supplier,
            d.deliveryDate,
            String(d.orderedQuantity),
            String(d.receivedQuantity),
            String(d.price),
            d.status,
          ]),
        ]),
    },
    {
      title: "Water quality history",
      detail: "Manual readings by testing location",
      icon: ShieldCheck,
      action: () =>
        exportCsv("wateros-quality", [
          ["Date", "Location", "pH", "Turbidity", "TDS", "Chlorine"],
          ...state.quality.map((q) => [
            q.date,
            q.location,
            String(q.ph),
            String(q.turbidity),
            String(q.tds),
            String(q.chlorine),
          ]),
        ]),
    },
  ];
  return (
    <>
      <PageIntro
        title="Reports"
        description="Export clean, current records for association meetings, operations reviews and vendor follow-up."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {reportCards.map((report) => (
          <Card key={report.title}>
            <div className="flex items-start gap-4 p-5">
              <div className="rounded-xl bg-aqua-400/10 p-3 text-aqua-300">
                <report.icon size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-white">{report.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{report.detail}</p>
                <Button onClick={report.action} variant="ghost">
                  <FileDown size={15} /> Download CSV
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Card className="mt-4" title="Report coverage">
        <div className="grid gap-3 p-5 sm:grid-cols-4">
          {[
            ["Consumption records", state.consumption.length],
            ["Tank assets", state.tanks.length],
            ["Delivery records", state.deliveries.length],
            ["Quality readings", state.quality.length],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-lg border border-white/[.06] p-4"
            >
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-2 text-xl font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function Settings({
  state,
  reset,
}: {
  state: WaterOSState;
  reset: () => void;
}) {
  return (
    <>
      <PageIntro
        title="Community settings"
        description="Manage workspace details and understand the boundaries of this local demo environment."
      />
      <div className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <Card title="Community profile">
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label="Community name">
              <Input value={state.community.name} readOnly />
            </Field>
            <Field label="City">
              <Input value={state.community.city} readOnly />
            </Field>
            <Field label="Households">
              <Input value={state.community.households} readOnly />
            </Field>
            <Field label="Plan">
              <Input value={state.community.plan} readOnly />
            </Field>
            <Field label="Address">
              <Input value={state.community.address} readOnly />
            </Field>
            <Field label="Data mode">
              <Input value="Local demo data" readOnly />
            </Field>
          </div>
        </Card>
        <Card title="Demo controls">
          <div className="p-5">
            <div className="flex gap-3">
              <div className="rounded-lg bg-aqua-400/10 p-2 text-aqua-300">
                <RefreshCw size={17} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  Persistent browser state
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Changes are saved to localStorage in this browser and survive
                  reloads. No external credentials or live sensors are
                  connected.
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              onClick={() => {
                if (confirm("Reset all WATEROS demo changes?")) reset();
              }}
            >
              <RefreshCw size={15} /> Reset demo data
            </Button>
          </div>
        </Card>
      </div>
      <Card className="mt-4" title="Reference thresholds">
        <div className="grid gap-3 p-5 sm:grid-cols-4">
          {[
            ["pH", "6.5–8.5"],
            ["Turbidity", "≤ 2.0 NTU"],
            ["TDS", "≤ 500 ppm"],
            ["Chlorine", "0.2–0.5 mg/L"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-white/[.06] p-4"
            >
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-2 text-sm font-medium text-white">{value}</p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wateros-modal-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-white/10 bg-[#101c2b] shadow-2xl sm:rounded-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[.06] bg-[#101c2b] px-5 py-4">
          <h2 id="wateros-modal-title" className="font-semibold text-white">
            {title}
          </h2>
          <button
            onClick={close}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[.06] hover:text-white"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function TankModal({
  initial,
  close,
  save,
}: {
  initial: Tank | null;
  close: () => void;
  save: (tank: Omit<Tank, "id" | "lastReading">) => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    location: initial?.location ?? "",
    capacity: String(initial?.capacity ?? ""),
    currentVolume: String(initial?.currentVolume ?? ""),
    source: initial?.source ?? "BWSSB",
    reserveThreshold: String(initial?.reserveThreshold ?? 20),
    status: initial?.status ?? "Operational",
  });
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = tankSchema.safeParse({
      ...form,
      capacity: Number(form.capacity),
      currentVolume: Number(form.currentVolume),
      reserveThreshold: Number(form.reserveThreshold),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the form");
      return;
    }
    save(result.data);
  };
  return (
    <Modal title={initial ? "Edit tank" : "Add tank"} close={close}>
      <form onSubmit={submit} className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tank name">
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Main UG Sump"
            />
          </Field>
          <Field label="Location">
            <Input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Basement · Block A"
            />
          </Field>
          <Field label="Capacity (litres)">
            <Input
              required
              type="number"
              min="1"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </Field>
          <Field label="Current volume (litres)">
            <Input
              required
              type="number"
              min="0"
              value={form.currentVolume}
              onChange={(e) =>
                setForm({ ...form, currentVolume: e.target.value })
              }
            />
          </Field>
          <Field label="Water source">
            <Select
              value={form.source}
              onChange={(e) =>
                setForm({ ...form, source: e.target.value as Tank["source"] })
              }
            >
              <option>BWSSB</option>
              <option>Borewell</option>
              <option>Tanker</option>
              <option>Rainwater</option>
              <option>Treated water</option>
            </Select>
          </Field>
          <Field label="Minimum reserve (%)">
            <Input
              required
              type="number"
              min="0"
              max="90"
              value={form.reserveThreshold}
              onChange={(e) =>
                setForm({ ...form, reserveThreshold: e.target.value })
              }
            />
          </Field>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit">{initial ? "Save changes" : "Add tank"}</Button>
        </div>
      </form>
    </Modal>
  );
}
function DeliveryModal({
  initial,
  close,
  save,
}: {
  initial: Delivery | null;
  close: () => void;
  save: (delivery: Omit<Delivery, "id">) => void;
}) {
  const [form, setForm] = useState({
    supplier: initial?.supplier ?? "",
    contact: initial?.contact ?? "",
    deliveryDate: fmtDateInput(initial?.deliveryDate),
    orderedQuantity: String(initial?.orderedQuantity ?? ""),
    receivedQuantity: String(initial?.receivedQuantity ?? ""),
    price: String(initial?.price ?? ""),
    source: initial?.source ?? "Tanker",
    status: initial?.status ?? "Scheduled",
    verification: initial?.verification ?? "Pending",
  });
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = deliverySchema.safeParse({
      ...form,
      orderedQuantity: Number(form.orderedQuantity),
      receivedQuantity: Number(form.receivedQuantity),
      price: Number(form.price),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the form");
      return;
    }
    save({
      ...result.data,
      deliveryDate: new Date(
        `${result.data.deliveryDate}T09:00:00`,
      ).toISOString(),
    });
  };
  return (
    <Modal title={initial ? "Edit delivery" : "New delivery"} close={close}>
      <form onSubmit={submit} className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Supplier">
            <Input
              required
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              placeholder="Supplier name"
            />
          </Field>
          <Field label="Contact">
            <Input
              required
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              placeholder="+91 ..."
            />
          </Field>
          <Field label="Delivery date">
            <Input
              required
              type="date"
              value={form.deliveryDate}
              onChange={(e) =>
                setForm({ ...form, deliveryDate: e.target.value })
              }
            />
          </Field>
          <Field label="Water source">
            <Select
              value={form.source}
              onChange={(e) =>
                setForm({
                  ...form,
                  source: e.target.value as Delivery["source"],
                })
              }
            >
              <option>Tanker</option>
              <option>BWSSB</option>
              <option>Borewell</option>
              <option>Rainwater</option>
              <option>Treated water</option>
            </Select>
          </Field>
          <Field label="Ordered quantity (L)">
            <Input
              required
              type="number"
              min="1"
              value={form.orderedQuantity}
              onChange={(e) =>
                setForm({ ...form, orderedQuantity: e.target.value })
              }
            />
          </Field>
          <Field label="Received quantity (L)">
            <Input
              required
              type="number"
              min="0"
              value={form.receivedQuantity}
              onChange={(e) =>
                setForm({ ...form, receivedQuantity: e.target.value })
              }
            />
          </Field>
          <Field label="Price (INR)">
            <Input
              required
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </Field>
          <Field label="Delivery status">
            <Select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as Delivery["status"],
                })
              }
            >
              <option>Scheduled</option>
              <option>Received</option>
              <option>Cancelled</option>
            </Select>
          </Field>
        </div>
        <Field label="Verification">
          <Select
            value={form.verification}
            onChange={(e) =>
              setForm({
                ...form,
                verification: e.target.value as Delivery["verification"],
              })
            }
          >
            <option>Pending</option>
            <option>Verified</option>
          </Select>
        </Field>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit">
            {initial ? "Save changes" : "Create delivery"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
function QualityModal({
  close,
  save,
}: {
  close: () => void;
  save: (quality: Omit<QualityRecord, "id">) => void;
}) {
  const [form, setForm] = useState({
    date: fmtDateInput(),
    location: "Main UG Sump",
    ph: "7.2",
    turbidity: "0.8",
    tds: "220",
    chlorine: "0.3",
  });
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = qualitySchema.safeParse({
      ...form,
      ph: Number(form.ph),
      turbidity: Number(form.turbidity),
      tds: Number(form.tds),
      chlorine: Number(form.chlorine),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the form");
      return;
    }
    save({
      ...result.data,
      date: new Date(`${result.data.date}T09:00:00`).toISOString(),
    });
  };
  return (
    <Modal title="Add quality reading" close={close}>
      <form onSubmit={submit} className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Testing date">
            <Input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </Field>
          <Field label="Testing location">
            <Input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </Field>
          <Field label="pH">
            <Input
              required
              type="number"
              step="0.1"
              min="0"
              max="14"
              value={form.ph}
              onChange={(e) => setForm({ ...form, ph: e.target.value })}
            />
          </Field>
          <Field label="Turbidity (NTU)">
            <Input
              required
              type="number"
              step="0.1"
              min="0"
              value={form.turbidity}
              onChange={(e) => setForm({ ...form, turbidity: e.target.value })}
            />
          </Field>
          <Field label="TDS (ppm)">
            <Input
              required
              type="number"
              min="0"
              value={form.tds}
              onChange={(e) => setForm({ ...form, tds: e.target.value })}
            />
          </Field>
          <Field label="Chlorine residual (mg/L)">
            <Input
              required
              type="number"
              step="0.01"
              min="0"
              value={form.chlorine}
              onChange={(e) => setForm({ ...form, chlorine: e.target.value })}
            />
          </Field>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit">Save reading</Button>
        </div>
      </form>
    </Modal>
  );
}

function AlertModal({
  close,
  save,
}: {
  close: () => void;
  save: (alert: Omit<Alert, "id" | "read">) => void;
}) {
  const [form, setForm] = useState({
    severity: "warning" as Alert["severity"],
    title: "",
    description: "",
    action: "",
    date: fmtDateInput(),
  });
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = alertSchema.safeParse(form);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the form");
      return;
    }
    save({
      ...result.data,
      date: new Date(`${result.data.date}T09:00:00`).toISOString(),
    });
  };
  return (
    <Modal title="Create alert" close={close}>
      <form onSubmit={submit} className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Severity">
            <Select
              value={form.severity}
              onChange={(e) =>
                setForm({
                  ...form,
                  severity: e.target.value as Alert["severity"],
                })
              }
            >
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </Select>
          </Field>
          <Field label="Date">
            <Input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Alert title">
          <Input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Review irrigation usage"
          />
        </Field>
        <Field label="Description">
          <textarea
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="min-h-24 w-full rounded-lg border border-white/10 bg-[#0b1624] px-3 py-2.5 text-sm text-white outline-none focus:border-aqua-400/60"
            placeholder="What happened or needs attention?"
          />
        </Field>
        <Field label="Recommended action">
          <Input
            required
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
            placeholder="e.g. Inspect the common-area meter"
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit">Create alert</Button>
        </div>
      </form>
    </Modal>
  );
}
