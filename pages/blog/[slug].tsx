import React, { useState } from "react";
import type { GetServerSideProps, NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import {
  getBlogPostBySlug,
  recordPostShare,
  resolveImageUrl,
} from "../../services/blogService";
import { IBlogPostDetail, IBlogPostSummary } from "../../lib/types/blog";
import {
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineEye,
  HiOutlineShare,
  HiOutlineTag,
  HiOutlineLink,
} from "react-icons/hi";
import {
  FaFacebookF,
  FaTwitter,
} from "react-icons/fa";
import { SiZalo } from "react-icons/si";
import { BsShop } from "react-icons/bs";

interface BlogPostPageProps {
  post: IBlogPostDetail | null;
  error?: string;
}

const BlogPostDetailPage: NextPage<BlogPostPageProps> = ({ post, error }) => {
  const router = useRouter();
  const [shareCount, setShareCount] = useState<number>(post?.shareCount || 0);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  if (router.isFallback) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-20 text-center text-palette-mute">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-palette-primary border-t-transparent mb-4"></div>
        <p>Đang tải bài viết...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="text-6xl mb-4">📄</div>
        <h1 className="text-2xl font-bold text-palette-base dark:text-slate-100 mb-2">
          Không tìm thấy bài viết
        </h1>
        <p className="text-palette-mute dark:text-slate-400 mb-6">
          {error || "Bài viết bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ."}
        </p>
        <Link href="/blog">
          <a className="inline-block px-5 py-2.5 bg-palette-primary text-white font-medium rounded-xl hover:bg-palette-primary/90 transition-colors">
            ← Quay lại trang Blog
          </a>
        </Link>
      </div>
    );
  }

  const handleShare = async (
    channel: "facebook" | "zalo" | "x" | "copy_link"
  ) => {
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    const title = post.title;

    try {
      // Gọi API ghi nhận sự kiện chia sẻ
      recordPostShare(post.id, channel)
        .then((res) => {
          if (res?.shareCount) setShareCount(res.shareCount);
        })
        .catch(() => {});

      if (channel === "copy_link") {
        if (navigator?.clipboard) {
          await navigator.clipboard.writeText(currentUrl);
          setIsCopied(true);
          toast.success("Đã sao chép liên kết vào bộ nhớ tạm!");
          setTimeout(() => setIsCopied(false), 3000);
        }
      } else if (channel === "facebook") {
        const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          currentUrl
        )}`;
        window.open(fbUrl, "_blank", "width=600,height=400");
      } else if (channel === "zalo") {
        const zaloUrl = `https://zalo.me/share?url=${encodeURIComponent(
          currentUrl
        )}&title=${encodeURIComponent(title)}`;
        window.open(zaloUrl, "_blank", "width=600,height=400");
      } else if (channel === "x") {
        const xUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          currentUrl
        )}&text=${encodeURIComponent(title)}`;
        window.open(xUrl, "_blank", "width=600,height=400");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const publishDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date(post.createdAt).toLocaleDateString("vi-VN");

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 py-6">
      <Head>
        <title>{`${post.title} - BanMacbook Blog`}</title>
        <meta name="description" content={post.excerpt || post.title} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt || post.title} />
        <meta property="og:type" content="article" />
        {post.thumbnailUrl && (
          <meta
            property="og:image"
            content={resolveImageUrl(post.thumbnailUrl)}
          />
        )}
      </Head>

      {/* Breadcrumb */}
      <nav className="flex items-center text-xs sm:text-sm text-palette-mute dark:text-slate-400 mb-6 flex-wrap gap-1">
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
        {post.category && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/blog?category=${post.category.slug}`}>
              <a className="hover:text-palette-primary font-medium">
                {post.category.name}
              </a>
            </Link>
          </>
        )}
      </nav>

      <article>
        {/* Category & Read Time */}
        <div className="flex items-center gap-3 mb-3">
          {post.category && (
            <Link href={`/blog?category=${post.category.slug}`}>
              <a className="bg-palette-primary/10 text-palette-primary hover:bg-palette-primary/20 text-xs font-semibold px-3 py-1 rounded-full transition-colors">
                {post.category.name}
              </a>
            </Link>
          )}
          {post.readMinutes && (
            <span className="flex items-center gap-1 text-xs text-palette-mute dark:text-slate-400">
              <HiOutlineClock />
              {post.readMinutes} phút đọc
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-palette-base dark:text-slate-100 leading-tight tracking-tight mb-5">
          {post.title}
        </h1>

        {/* Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-palette-mute dark:text-slate-400 mb-8">
          <div className="flex items-center gap-3">
            {post.author?.avatarUrl ? (
              <img
                src={resolveImageUrl(post.author.avatarUrl)}
                alt={post.author.name}
                className="w-10 h-10 rounded-full object-cover shadow-sm"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-palette-primary/10 text-palette-primary font-bold flex items-center justify-center">
                {post.author?.name?.charAt(0) || "A"}
              </div>
            )}
            <div>
              <div className="font-semibold text-palette-base dark:text-slate-200">
                {post.author?.name || "BanMacbook"}
              </div>
              <div className="flex items-center gap-1 text-xs">
                <HiOutlineCalendar /> {publishDate}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="flex items-center gap-1" title="Lượt xem">
              <HiOutlineEye className="text-base" /> {post.viewCount || 0} lượt xem
            </span>
            <span className="flex items-center gap-1" title="Lượt chia sẻ">
              <HiOutlineShare className="text-base" /> {shareCount} lượt chia sẻ
            </span>
          </div>
        </div>

        {/* Featured Image */}
        {post.thumbnailUrl && (
          <div className="rounded-2xl overflow-hidden mb-8 shadow-md bg-slate-100 dark:bg-slate-800">
            <img
              src={resolveImageUrl(post.thumbnailUrl)}
              alt={post.title}
              className="w-full max-h-[500px] object-cover"
            />
          </div>
        )}

        {/* Excerpt Lead */}
        {post.excerpt && (
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border-l-4 border-palette-primary text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed mb-8">
            {post.excerpt}
          </div>
        )}

        {/* Rich HTML Content */}
        <div
          className="blog-rich-content text-slate-800 dark:text-slate-200 text-base sm:text-lg leading-relaxed mb-10 space-y-4"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mb-8">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-semibold text-palette-base dark:text-slate-300 flex items-center gap-1">
                <HiOutlineTag /> Thẻ liên quan:
              </span>
              {post.tags.map((t) => (
                <Link key={t.id} href={`/blog?tag=${t.slug}`}>
                  <a className="text-xs bg-slate-100 hover:bg-palette-primary/10 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:text-palette-primary px-3 py-1.5 rounded-full transition-colors">
                    #{t.name}
                  </a>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Social Share Bar */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/30 dark:from-slate-800 dark:to-slate-800/60 border border-slate-200/80 dark:border-slate-700 mb-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-palette-base dark:text-slate-100 mb-0.5">
              Chia sẻ bài viết này
            </h4>
            <p className="text-xs text-palette-mute dark:text-slate-400 mb-0">
              Lan tỏa kiến thức và mẹo hữu ích này đến bạn bè & đồng nghiệp
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleShare("facebook")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1877F2] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <FaFacebookF /> Facebook
            </button>
            <button
              onClick={() => handleShare("zalo")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0068FF] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <SiZalo className="text-sm" /> Zalo
            </button>
            <button
              onClick={() => handleShare("x")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#000000] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <FaTwitter /> X
            </button>
            <button
              onClick={() => handleShare("copy_link")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              <HiOutlineLink className="text-base" />
              {isCopied ? "Đã sao chép!" : "Sao chép link"}
            </button>
          </div>
        </div>

        {/* Author Box */}
        {post.author && (
          <div className="p-6 rounded-2xl bg-palette-card dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-start gap-4 mb-12">
            {post.author.avatarUrl ? (
              <img
                src={resolveImageUrl(post.author.avatarUrl)}
                alt={post.author.name}
                className="w-14 h-14 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-palette-primary/10 text-palette-primary font-bold text-xl flex items-center justify-center flex-shrink-0">
                {post.author.name.charAt(0)}
              </div>
            )}
            <div>
              <span className="text-xs uppercase font-bold text-palette-primary tracking-wider">
                Tác giả bài viết
              </span>
              <h3 className="text-base font-bold text-palette-base dark:text-slate-100 mb-1">
                {post.author.name}
              </h3>
              <p className="text-xs sm:text-sm text-palette-mute dark:text-slate-400 mb-0 leading-relaxed">
                Chuyên viên công nghệ & đánh giá sản phẩm tại BanMacbook. Luôn cập nhật những thủ thuật và tin tức hữu ích nhất đến cộng đồng người dùng Apple.
              </p>
            </div>
          </div>
        )}

        {/* Related Posts */}
        {post.relatedPosts && post.relatedPosts.length > 0 && (
          <div className="pt-8 border-t border-slate-200 dark:border-slate-700">
            <h3 className="text-xl sm:text-2xl font-bold text-palette-base dark:text-slate-100 mb-6">
              Bài Viết Liên Quan 📌
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {post.relatedPosts.map((rp) => (
                <article
                  key={rp.id}
                  className="group bg-palette-card dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md border border-slate-100 dark:border-slate-700 flex flex-col transition-all"
                >
                  <Link href={`/blog/${rp.slug}`}>
                    <a className="block h-36 overflow-hidden bg-slate-100 dark:bg-slate-700">
                      <img
                        src={
                          resolveImageUrl(rp.thumbnailUrl) ||
                          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"
                        }
                        alt={rp.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  </Link>
                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div>
                      {rp.category && (
                        <span className="text-[10px] font-semibold text-palette-primary uppercase mb-1 block">
                          {rp.category.name}
                        </span>
                      )}
                      <h4 className="text-sm font-bold text-palette-base dark:text-slate-100 line-clamp-2 group-hover:text-palette-primary transition-colors mb-2">
                        <Link href={`/blog/${rp.slug}`}>
                          <a>{rp.title}</a>
                        </Link>
                      </h4>
                    </div>
                    <div className="text-[11px] text-palette-mute dark:text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/50">
                      <span>{rp.readMinutes || 5} phút đọc</span>
                      <span>👁️ {rp.viewCount || 0}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { slug } = context.params || {};

  if (!slug || typeof slug !== "string") {
    return { notFound: true };
  }

  try {
    const post = await getBlogPostBySlug(slug);
    return {
      props: {
        post,
      },
    };
  } catch (err: any) {
    return {
      props: {
        post: null,
        error: err.response?.data?.message || "Không thể tải bài viết.",
      },
    };
  }
};

export default BlogPostDetailPage;
