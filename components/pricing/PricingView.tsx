import React from "react";
import Link from "next/link";
import { IPricingPlan, IPricingTable } from "../../lib/types/pricing";
import { BsCheckCircleFill, BsClock, BsGift, BsStarFill } from "react-icons/bs";

interface PricingViewProps {
  table: IPricingTable;
}

function formatMoney(amount: number | null | undefined, currency = "VND") {
  if (amount == null) return "";
  const formatted = new Intl.NumberFormat("vi-VN").format(amount);
  return currency === "VND" ? `${formatted}đ` : `${formatted} ${currency}`;
}

export function formatPlanPrice(plan: IPricingPlan): string {
  if (plan.priceType === "contact") {
    return plan.priceLabel || "Liên hệ báo giá";
  }
  const currency = plan.currency || "VND";
  if (plan.priceType === "from") {
    return `Từ ${formatMoney(plan.priceMin, currency)}`;
  }
  if (plan.priceType === "range") {
    return `${formatMoney(plan.priceMin, currency)} – ${formatMoney(plan.priceMax, currency)}`;
  }
  return formatMoney(plan.priceMin, currency) || plan.priceLabel || "Liên hệ";
}

const PricingView: React.FC<PricingViewProps> = ({ table }) => {
  const plans = table.plans || [];

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-palette-primary/10 text-palette-primary mb-3">
          {table.name}
        </span>
        {table.heading && (
          <h2 className="text-2xl sm:text-4xl font-extrabold text-palette-base mb-3">
            {table.heading}
          </h2>
        )}
        {table.description && (
          <p className="text-sm sm:text-base text-palette-mute leading-relaxed">
            {table.description}
          </p>
        )}
      </div>

      {/* Plan Cards */}
      {plans.length === 0 ? (
        <div className="text-center py-12 bg-palette-card rounded-2xl border border-gray-200 dark:border-gray-700 text-palette-mute">
          Bảng giá này hiện chưa có gói dịch vụ nào.
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 ${
            plans.length === 1
              ? "max-w-md mx-auto"
              : plans.length === 2
                ? "md:grid-cols-2 max-w-4xl mx-auto"
                : "md:grid-cols-2 lg:grid-cols-3"
          }`}
        >
          {plans.map((plan) => {
            const features = (plan.items || []).filter(
              (i) => i.itemType === "feature",
            );
            const bonuses = (plan.items || []).filter(
              (i) => i.itemType === "bonus",
            );
            const ctaHref =
              plan.ctaUrl && plan.ctaUrl.trim()
                ? plan.ctaUrl.trim()
                : "/contact";
            const isExternal =
              ctaHref.startsWith("http://") ||
              ctaHref.startsWith("https://") ||
              ctaHref.startsWith("#");

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 transition-all duration-200 ${
                  plan.isFeatured
                    ? "bg-palette-card border-2 border-palette-primary shadow-xl scale-[1.01]"
                    : "bg-palette-card border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md"
                }`}
              >
                {(plan.badgeText || plan.isFeatured) && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-palette-primary px-4 py-1 text-xs font-bold text-white shadow whitespace-nowrap">
                    <BsStarFill className="w-3 h-3" />
                    <span>{plan.badgeText || "Được chọn nhiều nhất"}</span>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold text-palette-base mb-1">
                    {plan.name}
                  </h3>
                  {plan.tagline && (
                    <p className="text-xs font-semibold text-palette-primary mb-2">
                      {plan.tagline}
                    </p>
                  )}
                  {plan.description && (
                    <p className="text-sm text-palette-mute mb-5 leading-relaxed">
                      {plan.description}
                    </p>
                  )}

                  <div className="py-4 px-4 rounded-xl bg-gray-50 dark:bg-gray-800/70 mb-5">
                    <div className="text-2xl sm:text-3xl font-extrabold text-palette-primary">
                      {formatPlanPrice(plan)}
                    </div>
                    {plan.deliveryText && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-palette-mute">
                        <BsClock className="w-3.5 h-3.5 shrink-0" />
                        <span>{plan.deliveryText}</span>
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  {features.length > 0 && (
                    <ul className="space-y-2.5 mb-5">
                      {features.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start gap-2 text-sm text-palette-base"
                        >
                          <BsCheckCircleFill className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{item.content}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Bonuses */}
                  {bonuses.length > 0 && (
                    <div className="mb-6 pt-4 border-t border-dashed border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-2">
                        <BsGift className="w-3.5 h-3.5" />
                        <span>Ưu đãi đi kèm</span>
                      </div>
                      <ul className="space-y-2">
                        {bonuses.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-start gap-2 text-sm text-palette-base"
                          >
                            <span className="text-amber-500 shrink-0">🎁</span>
                            <span>{item.content}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  {isExternal ? (
                    <a
                      href={ctaHref}
                      target="#"
                      // target={ctaHref.startsWith("http") ? "_blank" : undefined}
                      rel={
                        ctaHref.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className={`block w-full text-center rounded-xl py-3 px-4 text-sm font-bold transition-colors ${
                        plan.isFeatured
                          ? "bg-palette-primary text-white hover:opacity-90 shadow-md"
                          : "border-2 border-palette-primary text-palette-primary hover:bg-palette-primary hover:text-white"
                      }`}
                    >
                      {plan.ctaLabel || "Liên hệ tư vấn"}
                    </a>
                  ) : (
                    <Link href={ctaHref}>
                      <a
                        className={`block w-full text-center rounded-xl py-3 px-4 text-sm font-bold transition-colors ${
                          plan.isFeatured
                            ? "bg-palette-primary text-white hover:opacity-90 shadow-md"
                            : "border-2 border-palette-primary text-palette-primary hover:bg-palette-primary hover:text-white"
                        }`}
                      >
                        {plan.ctaLabel || "Liên hệ tư vấn"}
                      </a>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default PricingView;
