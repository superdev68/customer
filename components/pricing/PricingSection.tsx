import React, { useEffect, useState } from "react";
import { IPricingTable } from "../../lib/types/pricing";
import { getPricingTables } from "../../services/pricingService";
import PricingView from "./PricingView";

interface PricingSectionProps {
  initialTables?: IPricingTable[];
}

const PricingSection: React.FC<PricingSectionProps> = ({
  initialTables = [],
}) => {
  const [tables, setTables] = useState<IPricingTable[]>(initialTables);
  const [selectedCode, setSelectedCode] = useState<string>(
    initialTables[0]?.code || ""
  );

  useEffect(() => {
    let isMounted = true;
    getPricingTables()
      .then((res) => {
        if (!isMounted) return;
        const list = res || [];
        setTables(list);
        setSelectedCode((prev) =>
          prev && list.some((t) => t.code === prev) ? prev : list[0]?.code || ""
        );
      })
      .catch(() => {
        // giữ dữ liệu initialTables nếu API lỗi
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!tables || tables.length === 0) {
    return null;
  }

  const activeTable =
    tables.find((t) => t.code === selectedCode) || tables[0];

  return (
    <div
      id="pricing"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      {tables.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tables.map((tbl) => (
            <button
              key={tbl.id}
              type="button"
              onClick={() => setSelectedCode(tbl.code)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                activeTable.code === tbl.code
                  ? "bg-palette-primary text-white shadow-sm"
                  : "bg-palette-card border border-gray-200 dark:border-gray-700 text-palette-base hover:border-palette-primary"
              }`}
            >
              {tbl.name}
            </button>
          ))}
        </div>
      )}

      <PricingView table={activeTable} />
    </div>
  );
};

export default PricingSection;
