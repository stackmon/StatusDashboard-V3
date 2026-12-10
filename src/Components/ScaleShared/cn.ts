import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Shared class joiner for the ported Scale components. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
