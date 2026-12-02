import React, { useState, useEffect } from "react";
import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  getBlogPosts,
  getBlogCategories,
  getLatestBlogPosts,
  getPopularBlogPosts,
  getBlogTags,
  resolveImageUrl,
} from "../../services/blogService";
import {
  IBlogCategory,
  IBlogPostSummary,
  IPaginatedBlogPosts,
  ITag,
} from "../../lib/types/blog";
import {
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineEye,
  HiOutlineShare,
  HiOutlineSearch,
  HiOutlineTag,
} from "react-icons/hi";
import { BsShop } from "react-icons/bs";

const BlogIndexPage: NextPage = () => {
  const router = useRouter();
  const { category: queryCat, tag: queryTag, keyword: queryKey, page: queryPage } = router.query;

  const [postsData, setPostsData] = useState<IPaginatedBlogPosts | null>(null);
  const [categories, setCategories] = useState<IBlogCategory[]>([]);
  const [latestPosts, setLatestPosts] = useState<IBlogPostSummary[]>([]);
  const [popularPosts, setPopularPosts] = useState<IBlogPostSummary[]>([]);
  const [tags, setTags] = useState<ITag[]>([]);
  const [searchInput, setSearchInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  // Load danh mục, bài mới nhất, tags 1 lần
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      getBlogCategories(),
      getLatestBlogPosts(5),
      getPopularBlogPosts(5),
      getBlogTags(),
    ])
      .then(([cats, latest, popular, tagsList]) => {
        if (!isMounted) return;
        setCategories(cats || []);
        setLatestPosts(latest || []);
        setPopularPosts(popular || []);
        setTags(tagsList || []);
      })
      .catch((err) => console.error("Error loading blog widgets:", err));

    return () => {
      isMounted = false;
    };
  }, []);

  // Load danh sách bài viết khi query thay đổi
  useEffect(() => {
    if (!router.isReady) return;

    setLoading(true);
    const cat = typeof queryCat === "string" ? queryCat : undefined;
    const tg = typeof queryTag === "string" ? queryTag : undefined;
    const kw = typeof queryKey === "string" ? queryKey : undefined;
    const pg = typeof queryPage === "string" ? parseInt(queryPage, 10) - 1 : 0;

    if (kw) setSearchInput(kw);

    getBlogPosts({
      category: cat,
      tag: tg,
      keyword: kw,
      page: Math.max(0, pg),
      size: 8,
    })
      .then((data) => setPostsData(data))
      .catch((err) => console.error("Error loading posts:", err))
      .finally(() => setLoading(false));
  }, [router.isReady, queryCat, queryTag, queryKey, queryPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push({
      pathname: "/blog",
      query: {
        ...(queryCat ? { category: queryCat } : {}),
        ...(searchInput.trim() ? { keyword: searchInput.trim() } : {}),
      },
    });
  };

  const handlePageChange = (newPage: number) => {
    router.push({
      pathname: "/blog",
      query: {
        ...router.query,
        page: newPage,
      },
    });
  };

  const currentCategory = categories.find((c) => c.slug === queryCat);

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Head>
        <title>
          {currentCategory
            ? `${currentCategory.name} - Tin tức & Blog`
            : "Tin tức, Kinh nghiệm & Đánh giá MacBook - BanMacbook"}
        </title>
        <meta
          name="description"
          content="Cập nhật tin tức công nghệ mới nhất, thủ thuật tối ưu macOS và đánh giá chi tiết các dòng MacBook từ chuyên gia."
        />
      </Head>

      {/* Breadcrumb */}
      <nav className="flex items-center text-xs sm:text-sm text-palette-mute dark:text-slate-400 mb-6">
        <Link href="/">
          <a className="flex items-center hover:text-palette-primary">
            <BsShop className="mr-1.5" />
            <span>Trang chủ</span>
          </a>
        </Link>
        <span className="mx-2">/</span>
        <Link href="/blog">
          <a className="hover:text-palette-primary font-medium">Tin tức & Blog</a>
        </Link>
        {currentCategory && (
          <>
            <span className="mx-2">/</span>
            <span className="text-palette-base dark:text-slate-200 font-semibold">
              {currentCategory.name}
            </span>
          </>
        )}
        {queryTag && (
          <>
            <span className="mx-2">/</span>
            <span className="text-palette-base dark:text-slate-200 font-semibold">
              #{queryTag}
            </span>
          </>
        )}
      </nav>

      {/* Hero Header */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-palette-primary/90 to-blue-700 text-white p-6 sm:p-10 mb-8 shadow-lg">
        <div className="max-w-3xl">
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide uppercase mb-3">
            Góc Công Nghệ & Thủ Thuật
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Tin Tức, Đánh Giá & Mẹo Sử Dụng MacBook
          </h1>
          <p className="text-sm sm:text-base text-white/90 mb-6">
            Khám phá những mẹo hay nhất, tối ưu pin, so sánh chi tiết và tin tức công nghệ nóng hổi nhất từ đội ngũ BanMacbook.
          </p>

          {/* Search Box in Hero */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl">
            <input
              type="text"
              placeholder="Tìm kiếm bài viết, mẹo hay, thủ thuật macOS..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-11 pr-24 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-500 shadow-md focus:outline-none focus:ring-2 focus:ring-palette-primary text-sm"
            />
            <HiOutlineSearch className="absolute left-3.5 top-3.5 text-gray-400 text-xl" />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-palette-primary text-white rounded-lg font-medium text-xs sm:text-sm hover:bg-palette-primary/90 transition-colors"
            >
              Tìm kiếm
            </button>
          </form>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-palette-side dark:border-slate-800">
        <Link href="/blog">
          <a
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
              !queryCat && !queryTag
                ? "bg-palette-primary text-white shadow-sm"
                : "bg-palette-card dark:bg-slate-800 text-palette-mute dark:text-slate-300 hover:bg-palette-primary/10"
            }`}
          >
            Tất cả bài viết
          </a>
        </Link>
        {categories.map((cat) => (
          <Link key={cat.id} href={`/blog?category=${cat.slug}`}>
            <a
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                queryCat === cat.slug
                  ? "bg-palette-primary text-white shadow-sm"
                  : "bg-palette-card dark:bg-slate-800 text-palette-mute dark:text-slate-300 hover:bg-palette-primary/10"
              }`}
            >
              {cat.name}
            </a>
          </Link>
        ))}
      </div>

      {/* Main Grid: Articles + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cột chính: Danh sách bài viết */}
        <div className="lg:col-span-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-palette-card dark:bg-slate-800 rounded-2xl p-4 animate-pulse shadow-sm h-80"
                >
                  <div className="bg-gray-300 dark:bg-slate-700 h-44 rounded-xl mb-4"></div>
                  <div className="bg-gray-300 dark:bg-slate-700 h-5 w-3/4 rounded mb-2"></div>
                  <div className="bg-gray-300 dark:bg-slate-700 h-4 w-full rounded mb-3"></div>
                </div>
              ))}
            </div>
          ) : !postsData || postsData.content.length === 0 ? (
            <div className="text-center py-16 bg-palette-card dark:bg-slate-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700">
              <div className="text-5xl mb-3">🔍</div>
              <h3 className="text-lg font-bold text-palette-base dark:text-slate-200 mb-1">
                Không tìm thấy bài viết nào
              </h3>
              <p className="text-sm text-palette-mute dark:text-slate-400 mb-4">
                Hãy thử tìm kiếm với từ khóa khác hoặc chọn danh mục bài viết khác.
              </p>
              <Link href="/blog">
                <a className="inline-block px-4 py-2 bg-palette-primary text-white text-xs sm:text-sm font-medium rounded-lg">
                  Xem tất cả bài viết
                </a>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {postsData.content.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-palette-card dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-slate-100 dark:border-slate-800 flex flex-col transition-all duration-300"
                  >
                    {/* Thumbnail */}
                    <Link href={`/blog/${post.slug}`}>
                      <a className="block relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-700">
                        <img
                          src={
                            resolveImageUrl(post.thumbnailUrl) ||
                            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600"
                          }
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e: any) => {
                            e.target.src =
                              "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600";
                          }}
                        />
                        {post.category && (
                          <span className="absolute top-3 left-3 bg-palette-primary text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                            {post.category.name}
                          </span>
                        )}
                      </a>
                    </Link>

                    {/* Content */}
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        {/* Meta time & read */}
                        <div className="flex items-center text-xs text-palette-mute dark:text-slate-400 gap-3 mb-2">
                          <span className="flex items-center gap-1">
                            <HiOutlineCalendar />
                            {post.publishedAt
                              ? new Date(post.publishedAt).toLocaleDateString("vi-VN")
                              : new Date(post.createdAt).toLocaleDateString("vi-VN")}
                          </span>
                          {post.readMinutes && (
                            <span className="flex items-center gap-1">
                              <HiOutlineClock />
                              {post.readMinutes} phút đọc
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h2 className="text-base sm:text-lg font-bold text-palette-base dark:text-slate-100 leading-snug line-clamp-2 mb-2 group-hover:text-palette-primary transition-colors">
                          <Link href={`/blog/${post.slug}`}>
                            <a>{post.title}</a>
                          </Link>
                        </h2>

                        {/* Excerpt */}
                        <p className="text-xs sm:text-sm text-palette-mute dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                          {post.excerpt || "Nhấn để đọc chi tiết bài viết..."}
                        </p>
                      </div>

                      {/* Author & Stats Footer */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-palette-mute dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          {post.author?.avatarUrl ? (
                            <img
                              src={resolveImageUrl(post.author.avatarUrl)}
                              alt={post.author.name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold">
                              {post.author?.name?.charAt(0) || "A"}
                            </div>
                          )}
                          <span className="font-medium text-palette-base dark:text-slate-300 truncate max-w-[120px]">
                            {post.author?.name || "BanMacbook"}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1" title="Lượt xem">
                            <HiOutlineEye /> {post.viewCount || 0}
                          </span>
                          <span className="flex items-center gap-1" title="Lượt chia sẻ">
                            <HiOutlineShare /> {post.shareCount || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {postsData.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    disabled={postsData.first}
                    onClick={() => handlePageChange(postsData.number)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm disabled:opacity-40"
                  >
                    Trước
                  </button>
                  {Array.from({ length: postsData.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`w-8 h-8 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                        postsData.number + 1 === p
                          ? "bg-palette-primary text-white"
                          : "border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    disabled={postsData.last}
                    onClick={() => handlePageChange(postsData.number + 2)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm disabled:opacity-40"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-8">
          {/* Widget: Danh mục */}
          <div className="bg-palette-card dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-palette-base dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-700 mb-3">
              Chuyên Mục Blog
            </h3>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/blog?category=${cat.slug}`}>
                    <a
                      className={`flex items-center justify-between text-xs sm:text-sm py-1.5 px-2 rounded-lg transition-colors ${
                        queryCat === cat.slug
                          ? "bg-palette-primary/10 text-palette-primary font-semibold"
                          : "text-palette-mute dark:text-slate-300 hover:text-palette-primary"
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-slate-400">›</span>
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Widget: Bài viết mới nhất */}
          {latestPosts.length > 0 && (
            <div className="bg-palette-card dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-palette-base dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
                Bài Viết Mới Nhất
              </h3>
              <div className="space-y-4">
                {latestPosts.map((item) => (
                  <Link key={item.id} href={`/blog/${item.slug}`}>
                    <a className="group flex gap-3 items-center">
                      <img
                        src={
                          resolveImageUrl(item.thumbnailUrl) ||
                          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200"
                        }
                        alt={item.title}
                        className="w-16 h-14 rounded-lg object-cover flex-shrink-0 group-hover:opacity-90"
                      />
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs sm:text-sm font-semibold text-palette-base dark:text-slate-200 line-clamp-2 leading-snug group-hover:text-palette-primary transition-colors">
                          {item.title}
                        </h4>
                        <span className="text-[11px] text-palette-mute dark:text-slate-400">
                          {item.publishedAt
                            ? new Date(item.publishedAt).toLocaleDateString("vi-VN")
                            : ""}
                        </span>
                      </div>
                    </a>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Widget: Xem nhiều nhất */}
          {popularPosts.length > 0 && (
            <div className="bg-palette-card dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-palette-base dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
                Đọc Nhiều Nhất 🔥
              </h3>
              <div className="space-y-3">
                {popularPosts.map((item, idx) => (
                  <Link key={item.id} href={`/blog/${item.slug}`}>
                    <a className="group flex items-start gap-3 py-1">
                      <span className="w-6 h-6 rounded-full bg-palette-primary/10 text-palette-primary flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {idx + 1}
                      </span>
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs sm:text-sm font-semibold text-palette-base dark:text-slate-200 line-clamp-2 leading-snug group-hover:text-palette-primary transition-colors">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-palette-mute dark:text-slate-400 mt-1">
                          <span>👁️ {item.viewCount} xem</span>
                          <span>•</span>
                          <span>{item.readMinutes || 5} phút</span>
                        </div>
                      </div>
                    </a>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Widget: Tags phổ biến */}
          {tags.length > 0 && (
            <div className="bg-palette-card dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-palette-base dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-700 mb-3 flex items-center gap-1.5">
                <HiOutlineTag /> Thẻ Tags Phổ Biến
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Link key={t.id} href={`/blog?tag=${t.slug}`}>
                    <a
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                        queryTag === t.slug
                          ? "bg-palette-primary text-white border-palette-primary"
                          : "border-slate-200 dark:border-slate-700 text-palette-mute dark:text-slate-300 hover:border-palette-primary hover:text-palette-primary"
                      }`}
                    >
                      #{t.name}
                    </a>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default BlogIndexPage;
