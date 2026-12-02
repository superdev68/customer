import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { getPricingTables } from "../../services/pricingService";
import { IPricingTable } from "../../lib/types/pricing";
import PricingView from "../../components/pricing/PricingView";

const PricingIndexPage: React.FC = () => {
  const [tables, setTables] = useState<IPricingTable[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPricingTables()
      .then((res) => {
        const list = res || [];
        setTables(list);
        if (list.length > 0) setSelectedCode(list[0].code);
      })
      .catch((err) => {
        console.error("Failed to load pricing tables", err);
        setTables([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeTable =
    tables.find((t) => t.code === selectedCode) || tables[0] || null;

  return (
    <>
      <Head>
        <title>
          {activeTable ? `${activeTable.name} | BanMacbook` : "Bảng giá | BanMacbook"}
        </title>
        <meta
          name="description"
          content="Tham khảo bảng giá các gói dịch vụ chuyên nghiệp, minh bạch và chi tiết."
        />
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav className="flex items-center gap-2 text-xs text-palette-mute mb-6">
          <Link href="/">
            <a className="hover:text-palette-primary">Trang chủ</a>
          </Link>
          <span>/</span>
          <span className="text-palette-base font-medium">Bảng giá</span>
        </nav>

        {tables.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {tables.map((tbl) => (
              <button
                key={tbl.id}
                type="button"
                onClick={() => setSelectedCode(tbl.code)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  activeTable?.code === tbl.code
                    ? "bg-palette-primary text-white shadow-sm"
                    : "bg-palette-card border border-gray-200 dark:border-gray-700 text-palette-base hover:border-palette-primary"
                }`}
              >
                {tbl.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-palette-mute">
            Đang tải bảng giá...
          </div>
        ) : activeTable ? (
          <PricingView table={activeTable} />
        ) : (
          <div className="py-16 text-center bg-palette-card rounded-2xl border border-gray-200 dark:border-gray-700">
            <p className="text-palette-mute mb-4">
              Hiện chưa có bảng giá nào được công bố.
            </p>
            <Link href="/contact">
              <a className="inline-block px-6 py-2.5 rounded-lg bg-palette-primary text-white text-sm font-semibold">
                Liên hệ nhận báo giá
              </a>
            </Link>
          </div>
        )}
      </div>
    </>
  );
};

export default PricingIndexPage;
