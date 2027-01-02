import type { SiteConfig } from '../types';

export interface PricingSelection {
  packageCode: string;
  packageName: string;
  amount: number;
  listPrice: number;
  days: number;
  gradeLabel: string;
  certName: string;
  openSetsCount: number;
  approvedQsCount: number;
  levelId: string;
}
