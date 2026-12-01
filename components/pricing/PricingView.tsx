import React, { useMemo } from "react";
import Link from "next/link";
import {
  IPricingFeatureItem,
  IPricingMatrixCell,
  IPricingPackage,
  IPricingTableDetail,
} from "../../lib/types/pricing";
import { BsCheckCircleFill, BsClock, BsDashCircle, BsStarFill } from "react-icons/bs";

interface PricingViewProps {
  table: IPricingTableDetail;
}

function formatMoney(amount: number, currency: string) {
  const formatted = new Intl.NumberFormat("vi-VN").format(amount);
  return currency === "VND" ? `${formatted}₫` : `${formatted} ${currency}`;
}

export function formatPackagePrice(pkg: IPricingPackage): string {
  if (pkg.priceLabel && pkg.priceLabel.trim()) {
    return pkg.priceLabel;
  }
  if (pkg.priceType === "contact") {
    return "Liên hệ";
  }
  const currency = pkg.currency || "VND";
  if (pkg.priceType === "from" && pkg.priceMin != null) {
    return `Từ ${formatMoney(pkg.priceMin, currency)}`;
  }
  if (pkg.priceType === "range" && pkg.priceMin != null && pkg.priceMax != null) {
    return `${formatMoney(pkg.priceMin, currency)} - ${formatMoney(pkg.priceMax, currency)}`;
  }
  if (pkg.priceMin != null) {
    return formatMoney(pkg.priceMin, currency);
  }
  return "Liên hệ";
}

const PricingView: React.FC<PricingViewProps> = ({ table }) => {
  const packages = table.packages || [];
  const featureGroups = table.featureGroups || [];

  const cellLookup = useMemo(() => {
    const map: Record<string, IPricingMatrixCell> = {};
    (table.matrix || []).forEach((cell) => {
      map[`${cell.packageId}_${cell.featureId}`] = cell;
    });
    return map;
  }, [table.matrix]);

  const renderCellContent = (
    pkg: IPricingPackage,
    feature: IPricingFeatureItem
  ) => {
    const cell = cellLookup[`${pkg.id}_${feature.id}`];
    if (!cell || !cell.isIncluded) {
      return (
        <span className="inline-flex items-center justify-center text-gray-300 dark:text-gray-600" title="Không bao gồm">
          <BsDashCircle className="w-5 h-5" />
        </span>
      );
    }

    if (feature.valueType === "boolean") {
      if (cell.valueText && cell.valueText.trim() && cell.valueText.trim().toLowerCase() !== "có") {
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            <BsCheckCircleFill className="w-4 h-4 shrink-0" />
            <span>{cell.valueText}</span>
          </span>
        );
      }
      return (
        <span className="inline-flex items-center justify-center text-emerald-500" title="Bao gồm">
          <BsCheckCircleFill className="w-5 h-5" />
        </span>
      );
    }

    if (feature.valueType === "number" && cell.valueNumber != null) {
      return (
        <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
          {new Intl.NumberFormat("vi-VN").format(cell.valueNumber)}
          {cell.valueText ? ` ${cell.valueText}` : ""}
        </span>
      );
    }

    if (cell.valueText && cell.valueText.trim()) {
      return (
        <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
          {cell.valueText}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center justify-center text-emerald-500">
        <BsCheckCircleFill className="w-5 h-5" />
      </span>
    );
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-palette-primary/10 text-palette-primary mb-3">
          {table.categoryName}
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-palette-base mb-3">
          {table.title}
        </h1>
        {table.subtitle && (
          <p className="text-base sm:text-lg font-medium text-palette-mute mb-2">
            {table.subtitle}
          </p>
        )}
        {table.description && (
          <p className="text-sm text-palette-mute leading-relaxed">
            {table.description}
          </p>
        )}
      </div>

      {/* Pricing Cards */}
      {packages.length === 0 ? (
        <div className="text-center py-12 bg-palette-card rounded-2xl border border-gray-200 dark:border-gray-700 text-palette-mute">
          Bảng giá này hiện chưa có gói dịch vụ nào.
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 ${
            packages.length === 1
              ? "max-w-md mx-auto"
              : packages.length === 2
              ? "md:grid-cols-2 max-w-4xl mx-auto"
              : "md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {packages.map((pkg) => {
            const ctaHref = pkg.buttonUrl && pkg.buttonUrl.trim() ? pkg.buttonUrl.trim() : "/contact";
            const isExternal = ctaHref.startsWith("http://") || ctaHref.startsWith("https://");

            return (
              <div
                key={pkg.id}
                className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 transition-all duration-200 ${
                  pkg.isFeatured
                    ? "bg-palette-card border-2 border-palette-primary shadow-xl scale-[1.01]"
                    : "bg-palette-card border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md"
                }`}
              >
                {pkg.isFeatured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-palette-primary px-4 py-1 text-xs font-bold text-white shadow">
                    <BsStarFill className="w-3 h-3" />
                    <span>Phổ biến nhất</span>
                  </div>
                )}

                <div>
                  <h2 className="text-xl font-bold text-palette-base mb-1.5">
                    {pkg.name}
                  </h2>
                  {pkg.shortDescription && (
                    <p className="text-sm text-palette-mute min-h-[40px] mb-5">
                      {pkg.shortDescription}
                    </p>
                  )}

                  <div className="py-4 px-4 rounded-xl bg-gray-50 dark:bg-gray-800/70 mb-5">
                    <div className="text-2xl sm:text-3xl font-extrabold text-palette-primary">
                      {formatPackagePrice(pkg)}
                    </div>
                    {pkg.duration && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-palette-mute">
                        <BsClock className="w-3.5 h-3.5" />
                        <span>Thời gian dự kiến: {pkg.duration}</span>
                      </div>
                    )}
                  </div>

                  {pkg.description && (
                    <p className="text-xs text-palette-mute leading-relaxed mb-5">
                      {pkg.description}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  {isExternal ? (
                    <a
                      href={ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block w-full text-center rounded-xl py-3 px-4 text-sm font-bold transition-colors ${
                        pkg.isFeatured
                          ? "bg-palette-primary text-white hover:opacity-90 shadow-md"
                          : "border-2 border-palette-primary text-palette-primary hover:bg-palette-primary hover:text-white"
                      }`}
                    >
                      {pkg.buttonText || "Liên hệ ngay"}
                    </a>
                  ) : (
                    <Link href={ctaHref}>
                      <a
                        className={`block w-full text-center rounded-xl py-3 px-4 text-sm font-bold transition-colors ${
                          pkg.isFeatured
                            ? "bg-palette-primary text-white hover:opacity-90 shadow-md"
                            : "border-2 border-palette-primary text-palette-primary hover:bg-palette-primary hover:text-white"
                        }`}
                      >
                        {pkg.buttonText || "Liên hệ ngay"}
                      </a>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Feature Comparison Table */}
      {packages.length > 0 && featureGroups.length > 0 && (
        <div className="space-y-4">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-palette-base">
              So sánh chi tiết tính năng
            </h2>
            <p className="text-sm text-palette-mute mt-1">
              Đối chiếu đầy đủ các hạng mục giữa từng gói dịch vụ
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-palette-card shadow-sm">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80">
                  <th className="py-4 px-5 text-sm font-bold text-palette-base w-64 sm:w-72">
                    Hạng mục / Tính năng
                  </th>
                  {packages.map((pkg) => (
                    <th
                      key={pkg.id}
                      className={`py-4 px-4 text-center border-l border-gray-200 dark:border-gray-700 ${
                        pkg.isFeatured ? "bg-palette-primary/5" : ""
                      }`}
                    >
                      <div className="text-sm font-bold text-palette-base">
                        {pkg.name}
                      </div>
                      <div className="text-xs font-semibold text-palette-primary mt-0.5">
                        {formatPackagePrice(pkg)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {featureGroups.map((group) => (
                  <React.Fragment key={group.groupName}>
                    <tr className="bg-gray-100/70 dark:bg-gray-800/50">
                      <td
                        colSpan={packages.length + 1}
                        className="py-2.5 px-5 text-xs font-bold uppercase tracking-wider text-palette-primary"
                      >
                        {group.groupName}
                      </td>
                    </tr>
                    {group.features.map((feature) => (
                      <tr
                        key={feature.id}
                        className="hover:bg-gray-50/60 dark:hover:bg-gray-800/30 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="text-sm font-medium text-palette-base">
                            {feature.name}
                          </div>
                          {feature.description && (
                            <div className="text-xs text-palette-mute mt-0.5">
                              {feature.description}
                            </div>
                          )}
                        </td>
                        {packages.map((pkg) => (
                          <td
                            key={`${pkg.id}_${feature.id}`}
                            className={`py-3.5 px-4 text-center border-l border-gray-200 dark:border-gray-700 ${
                              pkg.isFeatured ? "bg-palette-primary/[0.03]" : ""
                            }`}
                          >
                            {renderCellContent(pkg, feature)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PricingView;
