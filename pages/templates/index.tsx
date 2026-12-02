import React, { useEffect, useState } from "react";
import type { GetServerSideProps, NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { getPublicTemplates } from "../../services/templateService";
import { ITemplate } from "../../lib/types/template";
import TemplateShowcase from "../../components/templates/TemplateShowcase";

interface TemplatesPageProps {
  initialTemplates: ITemplate[];
  initialTag?: string;
}

const TemplatesPage: NextPage<TemplatesPageProps> = ({
  initialTemplates = [],
  initialTag = "",
}) => {
  const router = useRouter();
  const [templates, setTemplates] = useState<ITemplate[]>(initialTemplates);

  useEffect(() => {
    const tagParam = typeof router.query.tag === "string" ? router.query.tag : undefined;
    let isMounted = true;
    getPublicTemplates(tagParam ? { tag: tagParam } : {})
      .then((list) => {
        if (isMounted) setTemplates(list);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [router.query.tag]);

  return (
    <>
      <Head>
        <title>Kho Website Templates | Cộng đồng thiết kế giao diện</title>
        <meta
          name="description"
          content="Khám phá bộ sưu tập Website Templates, Landing Page, SaaS UI chất lượng cao."
        />
      </Head>

      <div className="min-h-screen py-6">
        <div className="mx-auto px-4 xl:max-w-[1440px]">
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-palette-mute dark:text-slate-400 mb-2">
            <Link href="/">
              <a className="hover:text-palette-primary transition-colors">Trang chủ</a>
            </Link>
            <span>/</span>
            <span className="text-palette-base dark:text-white font-medium">Templates</span>
            {initialTag && (
              <>
                <span>/</span>
                <span className="text-palette-primary font-semibold">#{initialTag}</span>
              </>
            )}
          </nav>

          {initialTag && (
            <div className="mb-4 flex items-center gap-3">
              <span className="text-sm text-palette-mute dark:text-slate-300">
                Đang lọc theo thẻ: <strong className="text-palette-primary">#{initialTag}</strong>
              </span>
              <Link href="/templates">
                <a className="text-xs px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                  ✕ Bỏ lọc
                </a>
              </Link>
            </div>
          )}
        </div>

        <TemplateShowcase
          templates={templates}
          maxItems={0}
          showViewAllButton={false}
          title={initialTag ? `Templates với thẻ #${initialTag}` : "Tất cả Website Templates"}
          subtitle="Chọn mẫu giao diện phù hợp cho dự án của bạn — xem trước trực tiếp và sử dụng ngay."
        />
      </div>
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const tag = typeof context.query.tag === "string" ? context.query.tag : "";
  try {
    const initialTemplates = await getPublicTemplates(tag ? { tag } : {});
    return {
      props: {
        initialTemplates,
        initialTag: tag,
      },
    };
  } catch {
    return {
      props: {
        initialTemplates: [],
        initialTag: tag,
      },
    };
  }
};

export default TemplatesPage;
