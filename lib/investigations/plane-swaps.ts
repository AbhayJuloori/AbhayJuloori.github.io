import data from "./plane-swaps.json";

/** Copied from results/site.json in the delay-receipts project (built by its src/site.py). */
export type Minutes = { airline: number; lateAircraft: number; airSystem: number; weather: number };
export type Situation = { flights: number; filed: number; minutes: Minutes };
export type HistoryPoint = { month: string; t: number; swaps: number; filed: number };
export type SwapExample = {
  date: string;
  tail: string;
  inbound: string;
  dueIn: string;
  arrivalDelay: number;
  outbound: string;
  dueOut: string;
  departureDelay: number;
  minutes: Minutes;
};
export type Airline = {
  name: string;
  late: Situation | null;
  swapped: Situation;
  onTime: Situation | null;
  history: HistoryPoint[];
  examples: SwapExample[];
};
export type BrandRow = { operator: string; brand: string; flights: number; filed: number };

export const airlines = data.airlines as Airline[];
export const brands = data.brands as BrandRow[];

export function getAirline(name: string) {
  const airline = airlines.find((item) => item.name === name);
  if (!airline) throw new Error(`No plane swap data for ${name}`);
  return airline;
}

export function percent(share: number) {
  if (share > 0 && share < 0.01) return "under 1%";
  if (share >= 0.995 && share < 1) return `${(share * 100).toFixed(1)}%`;
  return `${Math.round(share * 100)}%`;
}

export const count = (value: number) => value.toLocaleString("en-US");

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function monthLabel(month: string) {
  const [year, number] = month.split("-");
  return `${months[Number(number) - 1]} ${year}`;
}

export function dateLabel(date: string) {
  const [year, month, day] = date.split("-");
  return `${months[Number(month) - 1]} ${Number(day)}, ${year}`;
}

/** "17:32" as minutes after midnight, and back again as "5:32 pm". */
export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function clockLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
}

export function minutesLabel(minutes: Minutes) {
  const parts: [string, number][] = [
    ["late aircraft", minutes.lateAircraft],
    ["airline", minutes.airline],
    ["air system", minutes.airSystem],
    ["weather", minutes.weather],
  ];
  return parts.filter(([, value]) => value > 0).map(([label, value]) => `${label} ${value}`).join(", ");
}
