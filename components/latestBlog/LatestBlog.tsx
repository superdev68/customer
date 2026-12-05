import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../hooks/useLanguage";
import { IBlogPostSummary } from "../../lib/types/blog";
import { getLatestBlogPosts, resolveImageUrl } from "../../services/blogService";
import { mockBlogPosts } from "../../mock/blog";
import SectionTitle from "../UI/SectionTitle";
import { HiOutlineCalendar, HiOutlineClock, HiOutlineEye } from "react-icons/hi";

interface Props {
  initialPosts?: IBlogPostSummary[];
  limit?: number;
}

const LatestBlog: React.FC<Props> = ({ initialPosts = [], limit = 16 }) => {
  const { t, locale } = useLanguage();
  const [posts, setPosts] = useState<IBlogPostSummary[]>(
    initialPosts.length > 0 ? initialPosts.slice(0, limit) : mockBlogPosts.slice(0, limit)
  );

  useEffect(() => {
    let isMounted = true;
    getLatestBlogPosts(limit)
      .then((data) => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setPosts(data.slice(0, limit));
        }
      })
      .catch(() => {
        // Fallback to initialPosts or mockBlogPosts if backend is offline
        if (initialPosts.length > 0) {
          setPosts(initialPosts.slice(0, limit));
        } else {
          setPosts(mockBlogPosts.slice(0, limit));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [initialPosts, limit]);

  if (!posts || posts.length === 0) {
    return null;
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toLocaleDateString(
        locale === "en" ? "en-US" : "vi-VN",
        {
          year: "numeric",
          month: "short",
          day: "numeric",
        }
      );
    } catch {
      return "";
    }
  };

  return (
    <section className="mx-auto my-6 md:my-10 px-4 sm:px-6 lg:px-8 xl:max-w-[2130px]">
      <div className="text-center mb-6 md:mb-8">
        <SectionTitle title="latestBlogTitle" />
        <p className="mt-2 text-xs sm:text-sm text-palette-mute dark:text-slate-400 max-w-2xl mx-auto">
          {t.latestBlogSubtitle ||
            "Cập nhật tin tức công nghệ, mẹo tối ưu macOS và kinh nghiệm chọn mua MacBook mới nhất"}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
        {posts.map((post) => {
          const displayDate = formatDate(post.publishedAt || post.createdAt);
          const imgSrc =
            resolveImageUrl(post.thumbnailUrl) ||
            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800";

          return (
            <article
              key={post.id}
              className="group bg-palette-card dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 dark:border-slate-800/80 flex flex-col transition-all duration-300 transform hover:-translate-y-1"
            >
              {/* Thumbnail Container */}
              <Link href={`/blog/${post.slug}`}>
                <a className="block relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-700">
                  <img
                    src={imgSrc}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e: any) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800";
                    }}
                  />
                  {post.category?.name && (
                    <span className="absolute top-3 left-3 bg-palette-primary text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md backdrop-blur-sm">
                      {post.category.name}
                    </span>
                  )}
                </a>
              </Link>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex-grow flex flex-col justify-between">
                <div>
                  {/* Meta: Date & Read Time */}
                  <div className="flex items-center text-xs text-palette-mute dark:text-slate-400 gap-3 mb-2">
                    {displayDate && (
                      <span className="flex items-center gap-1">
                        <HiOutlineCalendar className="text-palette-primary" />
                        {displayDate}
                      </span>
                    )}
                    {post.readMinutes && (
                      <span className="flex items-center gap-1">
                        <HiOutlineClock className="text-palette-primary" />
                        {post.readMinutes} {t.readMinutesUnit || "phút đọc"}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-sm sm:text-base font-bold text-palette-base dark:text-slate-100 leading-snug line-clamp-2 mb-2 group-hover:text-palette-primary transition-colors">
                    <Link href={`/blog/${post.slug}`}>
                      <a>{post.title}</a>
                    </Link>
                  </h3>

                  {/* Excerpt */}
                  <p className="text-xs text-palette-mute dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {post.excerpt || post.title}
                  </p>
                </div>

                {/* Footer: Views & Read More */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-palette-mute dark:text-slate-400">
                  <span className="flex items-center gap-1 font-medium" title="Lượt xem">
                    <HiOutlineEye /> {post.viewCount || 0}
                  </span>

                  <Link href={`/blog/${post.slug}`}>
                    <a className="inline-flex items-center gap-1 text-palette-primary font-semibold hover:underline">
                      <span>{t.readMore || "Đọc tiếp"}</span>
                      <span>&rarr;</span>
                    </a>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Button See All Blogs */}
      <div className="text-center mt-8 md:mt-10">
        <Link href="/blog">
          <a className="inline-flex items-center gap-2 py-3 px-8 md:px-12 text-sm md:text-base font-semibold bg-palette-primary text-palette-side rounded-xl shadow-lg hover:shadow-xl hover:opacity-95 transition-all duration-300">
            <span>{t.seeAllBlogs || "Xem tất cả bài viết"}</span>
            <span>&rarr;</span>
          </a>
        </Link>
      </div>
    </section>
  );
};

export default LatestBlog;
