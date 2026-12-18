import { CURRENCY_RATE_BDT } from '@/lib/constants';

/** Convert DummyJSON USD price to whole BDT taka (R1). */
export function usdToBdt(usdPrice: number): number {
  return Math.round(usdPrice * CURRENCY_RATE_BDT);
}