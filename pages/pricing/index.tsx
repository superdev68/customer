import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  getPricingCategories,
  getPricingTableBySlug,
  getPricingTables,
} from "../../services/pricingService";
import {
  IPricingCategory,
  IPricingTableDetail,
  IPricingTableSummary,
} from "../../lib/types/pricing";
import PricingView from "../../components/pricing/PricingView";

const PricingIndexPage: React.FC = () => {
  const router = useRouter();
  const [categories, setCategories] = useState<IPricingCategory[]>([]);
  const [tables, setTables] = useState<IPricingTableSummary[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [activeTable, setActiveTable] = useState<IPricingTableDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const [cats, tbls] = await Promise.all([
          getPricingCategories(),
          getPricingTables(),
        ]);
        setCategories(cats || []);
        setTables(tbls || []);

        const queryCat =
          typeof router.query.category === "string" ? router.query.category : "";
        if (queryCat) {
          setSelectedCategory(queryCat);
        }
      } catch (err) {
        console.error("Failed to load pricing data", err);
      } finally {
        setLoading(false);
      }
    };
    if (router.isReady) {
      init();
    }
  }, [router.isReady, router.query.category]);

  const filteredTables = selectedCategory
    ? tables.filter((t) => t.categorySlug === selectedCategory)
    : tables;

  useEffect(() => {
    if (filteredTables.length === 0) {
      setSelectedSlug("");
      setActiveTable(null);
      return;
    }
    const exists = filteredTables.some((t) => t.slug === selectedSlug);
    if (!exists) {
      setSelectedSlug(filteredTables[0].slug);
    }
  }, [selectedCategory, tables]);

  useEffect(() => {
    if (!selectedSlug) return;
    let cancelled = false;
    setLoadingDetail(true);
    getPricingTableBySlug(selectedSlug)
      .then((data) => {
        if (!cancelled) setActiveTable(data);
      })
      .catch((err) => {
        console.error("Failed to load pricing table detail", err);
        if (!cancelled) setActiveTable(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  return (
    <>
      <Head>
        <title>Bảng giá dịch vụ | BanMacbook</title>
        <meta
          name="description"
          content="Tham khảo bảng giá các gói dịch vụ chuyên nghiệp, minh bạch và chi tiết."
        />
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-palette-mute mb-6">
          <Link href="/">
            <a className="hover:text-palette-primary">Trang chủ</a>
          </Link>
          <span>/</span>
          <span className="text-palette-base font-medium">Bảng giá</span>
        </nav>

        {/* Category Tabs */}
        {categories.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => setSelectedCategory("")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                selectedCategory === ""
                  ? "bg-palette-primary text-white shadow-sm"
                  : "bg-palette-card border border-gray-200 dark:border-gray-700 text-palette-base hover:border-palette-primary"
              }`}
            >
              Tất cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  selectedCategory === cat.slug
                    ? "bg-palette-primary text-white shadow-sm"
                    : "bg-palette-card border border-gray-200 dark:border-gray-700 text-palette-base hover:border-palette-primary"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Table Switcher (if multiple tables in category) */}
        {filteredTables.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {filteredTables.map((tbl) => (
              <button
                key={tbl.id}
                type="button"
                onClick={() => setSelectedSlug(tbl.slug)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  selectedSlug === tbl.slug
                    ? "bg-palette-primary/10 text-palette-primary border border-palette-primary"
                    : "bg-palette-card text-palette-mute border border-gray-200 dark:border-gray-700 hover:text-palette-base"
                }`}
              >
                {tbl.title}
              </button>
            ))}
          </div>
        )}

        {loading || loadingDetail ? (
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
