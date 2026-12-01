export type PriceType = "from" | "fixed" | "range" | "contact";
export type PlanItemType = "feature" | "bonus";

export interface IPricingPlanItem {
  id: number;
  itemType: PlanItemType;
  content: string;
  sortOrder: number;
}

export interface IPricingPlan {
  id: number;
  pricingTableId: number;
  code: string;
  name: string;
  tagline?: string | null;
  description?: string | null;
  badgeText?: string | null;
  isFeatured: boolean;
  priceType: PriceType;
  priceMin?: number | null;
  priceMax?: number | null;
  currency: string;
  priceLabel?: string | null;
  deliveryText?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  items: IPricingPlanItem[];
}

export interface IPricingTable {
  id: number;
  code: string;
  name: string;
  heading?: string | null;
  description?: string | null;
  isActive: boolean;
  planCount: number;
  plans: IPricingPlan[];
}
