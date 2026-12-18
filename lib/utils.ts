export { cn } from "cn"

export function formatTaka(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}