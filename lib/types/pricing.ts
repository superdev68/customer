export type PriceType = "fixed" | "from" | "range" | "contact";
export type FeatureValueType = "text" | "boolean" | "number";

export interface IPricingCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  status: number;
  sortOrder: number;
}

export interface IPricingTableSummary {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  slug: string;
  status: number;
  sortOrder: number;
  packageCount: number;
}

export interface IPricingPackage {
  id: number;
  pricingTableId: number;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  priceType: PriceType;
  priceMin?: number | null;
  priceMax?: number | null;
  priceLabel?: string | null;
  currency: string;
  duration?: string | null;
  buttonText?: string | null;
  buttonUrl?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface IPricingFeatureItem {
  id: number;
  name: string;
  description?: string | null;
  groupName?: string | null;
  valueType: FeatureValueType;
  sortOrder: number;
  isActive: boolean;
}

export interface IPricingFeatureGroup {
  groupName: string;
  features: IPricingFeatureItem[];
}

export interface IPricingMatrixCell {
  id: number;
  packageId: number;
  featureId: number;
  valueText?: string | null;
  valueNumber?: number | null;
  isIncluded: boolean;
  sortOrder: number;
}

export interface IPricingTableDetail {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  slug: string;
  status: number;
  sortOrder: number;
  packages: IPricingPackage[];
  featureGroups: IPricingFeatureGroup[];
  matrix: IPricingMatrixCell[];
}
