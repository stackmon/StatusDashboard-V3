import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges conditional class names and lets later Tailwind utilities win over
 * earlier ones of the same group, so a caller can always override a default.
 *
 * @author Aloento
 * @since 1.8.0
 * @version 1.0.0
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
