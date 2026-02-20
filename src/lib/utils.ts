import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatShortTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function computeWeightedScore(
  outputScore: number,
  outputMax: number,
  effortScore: number,
  effortMax: number,
  outputWeight: number,
  effortWeight: number
): number {
  const outputPct = outputMax > 0 ? outputScore / outputMax : 0;
  const effortPct = effortMax > 0 ? effortScore / effortMax : 0;
  return Math.round((outputPct * outputWeight + effortPct * effortWeight) * 100) / 100;
}
