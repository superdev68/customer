import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { getPricingTableBySlug } from "../../services/pricingService";
import { IPricingTableDetail } from "../../lib/types/pricing";
import PricingView from "../../components/pricing/PricingView";

const PricingDetailPage: React.FC = () => {
  const router = useRouter();
  const { slug } = router.query;

  const [table, setTable] = useState<IPricingTableDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!router.isReady || typeof slug !== "string") return;
    setLoading(true);
    setError(null);
    getPricingTableBySlug(slug)
      .then((data) => setTable(data))
      .catch(() => setError("Không tìm thấy bảng giá yêu cầu."))
      .finally(() => setLoading(false));
  }, [router.isReady, slug]);

  return (
    <>
      <Head>
        <title>{table ? `${table.title} | BanMacbook` : "Bảng giá | BanMacbook"}</title>
        {table?.subtitle && <meta name="description" content={table.subtitle} />}
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav className="flex items-center gap-2 text-xs text-palette-mute mb-6">
          <Link href="/">
            <a className="hover:text-palette-primary">Trang chủ</a>
          </Link>
          <span>/</span>
          <Link href="/pricing">
            <a className="hover:text-palette-primary">Bảng giá</a>
          </Link>
          {table && (
            <>
              <span>/</span>
              <span className="text-palette-base font-medium">{table.title}</span>
            </>
          )}
        </nav>

        {loading ? (
          <div className="py-20 text-center text-palette-mute">
            Đang tải bảng giá...
          </div>
        ) : error || !table ? (
          <div className="py-16 text-center bg-palette-card rounded-2xl border border-gray-200 dark:border-gray-700">
            <p className="text-palette-mute mb-4">
              {error || "Không tìm thấy bảng giá."}
            </p>
            <Link href="/pricing">
              <a className="inline-block px-5 py-2.5 rounded-lg bg-palette-primary text-white text-sm font-semibold">
                Xem tất cả bảng giá
              </a>
            </Link>
          </div>
        ) : (
          <PricingView table={table} />
        )}
      </div>
    </>
  );
};

export default PricingDetailPage;
