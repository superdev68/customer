import api from "./api";
import mockMenuItems from "../mock/menuItems";
import {
  ICategoryV2,
  ICategoryListV2Response,
  ICategoryTreeNode,
  ICategoryMenuItem,
} from "../lib/types/categories";

// Icons
import { BsLaptop, BsBook } from "react-icons/bs";
import { IoShirtOutline, IoShirtSharp } from "react-icons/io5";
import { MdOutlineToys, MdCategory } from "react-icons/md";
import { RiHeartPulseLine } from "react-icons/ri";
import { AiOutlineHome, AiOutlinePercentage } from "react-icons/ai";
import { BiFootball } from "react-icons/bi";
import { ImMobile } from "react-icons/im";
import { FiMonitor, FiHeadphones, FiLayout } from "react-icons/fi";
import { GiLargeDress } from "react-icons/gi";
import { FaBaby, FaRedhat } from "react-icons/fa";
import { HiOutlineTag } from "react-icons/hi";

const EXPLICIT_ICON_MAP: Record<string, any> = {
  laptop: BsLaptop,
  mobile: ImMobile,
  monitor: FiMonitor,
  headphones: FiHeadphones,
  tag: HiOutlineTag,
  fashion: IoShirtOutline,
  toys: MdOutlineToys,
  cosmetic: RiHeartPulseLine,
  home: AiOutlineHome,
  sport: BiFootball,
  book: BsBook,
  template: FiLayout,
  offer: AiOutlinePercentage,
  category: MdCategory,
};

export const hasExplicitCategoryIcon = (iconName?: string): boolean => {
  const normalizedIcon = (iconName || "").trim().toLowerCase();
  return Boolean(normalizedIcon && EXPLICIT_ICON_MAP[normalizedIcon]);
};

// Icon mapping dựa theo icon Admin đã chọn hoặc tự đoán theo slug/title của category
export const getCategoryIcon = (identifier?: string, iconName?: string) => {
  const normalizedIcon = (iconName || "").trim().toLowerCase();
  if (normalizedIcon && EXPLICIT_ICON_MAP[normalizedIcon]) {
    return EXPLICIT_ICON_MAP[normalizedIcon];
  }

  const key = (identifier || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  if (key.includes("laptop") || key.includes("macbook") || key.includes("dell")) {
    return BsLaptop;
  }
  if (key.includes("mobile") || key.includes("phone") || key.includes("iphone")) {
    return ImMobile;
  }
  if (key.includes("computer") || key.includes("pc") || key.includes("monitor")) {
    return FiMonitor;
  }
  if (key.includes("electronic") || key.includes("digital")) {
    return BsLaptop;
  }
  if (key.includes("women") || key.includes("nu")) {
    return GiLargeDress;
  }
  if (key.includes("men") || key.includes("nam")) {
    return IoShirtSharp;
  }
  if (key.includes("child") || key.includes("baby") || key.includes("kid")) {
    return FaBaby;
  }
  if (key.includes("fashion") || key.includes("cloth") || key.includes("ao")) {
    return IoShirtOutline;
  }
  if (key.includes("toy")) {
    return MdOutlineToys;
  }
  if (key.includes("book") || key.includes("sach") || key.includes("stationery")) {
    return BsBook;
  }
  if (key.includes("cosmetic") || key.includes("beauty") || key.includes("mypham")) {
    return RiHeartPulseLine;
  }
  if (key.includes("home") || key.includes("house") || key.includes("giadung")) {
    return AiOutlineHome;
  }
  if (key.includes("sport") || key.includes("thethao")) {
    return BiFootball;
  }
  if (key.includes("headphone") || key.includes("loa") || key.includes("audio")) {
    return FiHeadphones;
  }
  if (key.includes("accessor") || key.includes("phukien")) {
    return HiOutlineTag;
  }

  return MdCategory;
};

/**
 * Gọi API https://admin.banmacbook.com/api/categories/v2
 */
export const fetchCategoriesV2 = async (params?: {
  keyword?: string;
  parentId?: string;
}): Promise<ICategoryV2[]> => {
  try {
    const response = await api.get<ICategoryListV2Response>("/categories/v2", {
      params,
    });
    return response.data?.result || [];
  } catch (error) {
    console.error("Error fetching categories v2 from API:", error);
    return [];
  }
};

/**
 * Lấy toàn bộ danh sách categories từ API V2
 */
export const getAllCategories = async (): Promise<ICategoryV2[]> => {
  return fetchCategoriesV2();
};

/**
 * Lấy chi tiết category theo ID
 */
export const getCategoryById = async (
  id: string,
  cachedList?: ICategoryV2[]
): Promise<ICategoryV2 | null> => {
  const list = cachedList || (await getAllCategories());
  return list.find((c) => String(c._id) === String(id)) || null;
};

/**
 * Lấy chi tiết category theo slug
 */
export const getCategoryBySlug = async (
  slug: string,
  cachedList?: ICategoryV2[]
): Promise<ICategoryV2 | null> => {
  const list = cachedList || (await getAllCategories());
  const cleanSlug = (slug || "").toLowerCase();
  return (
    list.find(
      (c) =>
        (c.slug?.current || "").toLowerCase() === cleanSlug ||
        (c.title || "").toLowerCase() === cleanSlug
    ) || null
  );
};

/**
 * Lọc danh sách danh mục gốc (không có parent hoặc parents rỗng)
 */
export const getRootCategories = (categories: ICategoryV2[]): ICategoryV2[] => {
  return categories.filter((c) => !c.parents || c.parents.length === 0);
};

/**
 * Lọc danh sách danh mục con trực thuộc một danh mục cha theo ID
 */
export const getSubCategories = (
  parentId: string,
  categories: ICategoryV2[]
): ICategoryV2[] => {
  return categories.filter(
    (c) =>
      Array.isArray(c.parents) &&
      c.parents.some((p) => String(p._ref) === String(parentId))
  );
};

/**
 * Xây dựng cây danh mục phân cấp đa tầng (Category Tree)
 */
export const getCategoryTree = (
  categories: ICategoryV2[]
): ICategoryTreeNode[] => {
  const idMap = new Map<string, ICategoryTreeNode>();

  // Khởi tạo các node
  categories.forEach((cat) => {
    idMap.set(String(cat._id), {
      ...cat,
      children: [],
      level: 0,
    });
  });

  const rootNodes: ICategoryTreeNode[] = [];

  categories.forEach((cat) => {
    const node = idMap.get(String(cat._id))!;
    const parentRef = cat.parents?.[0]?._ref;

    if (parentRef && idMap.has(String(parentRef))) {
      const parentNode = idMap.get(String(parentRef))!;
      node.parentTitle = parentNode.title;
      node.level = (parentNode.level || 0) + 1;
      parentNode.children = parentNode.children || [];
      parentNode.children.push(node);
    } else {
      rootNodes.push(node);
    }
  });

  return rootNodes;
};

/**
 * Chuẩn hóa link động của category (nếu có link tùy chỉnh thì dùng, không thì fallback theo slug)
 */
export const resolveCategoryHref = (
  customLink?: string | null,
  fallbackPath = "/"
): string => {
  const trimmed = (customLink || "").trim();
  if (trimmed) {
    if (
      /^https?:\/\//i.test(trimmed) ||
      trimmed.startsWith("/") ||
      trimmed.startsWith("#")
    ) {
      return trimmed;
    }
    return `/${trimmed}`;
  }
  return fallbackPath;
};

/**
 * Kiểm tra đường dẫn có phải link ngoài (http/https) không
 */
export const isExternalLink = (href?: string | null): boolean => {
  return /^https?:\/\//i.test((href || "").trim());
};

/**
 * Chuyển đổi danh sách categories từ API V2 sang format MenuItems của Header / MegaMenu
 */
export const buildMenuItemsFromCategories = (
  categories: ICategoryV2[]
): ICategoryMenuItem[] => {
  if (!categories || categories.length === 0) {
    return [];
  }

  const tree = getCategoryTree(categories);

  // Map từ cây danh mục thành menuItems (chỉ lưu dữ liệu serializable vào Redux store)
  const dynamicMenu: ICategoryMenuItem[] = tree.map((rootNode) => {
    const rootSlug = rootNode.slug?.current || rootNode.title.toLowerCase();
    const rootHref = resolveCategoryHref(rootNode.link, `/${rootSlug}`);

    let productsGroup: any = undefined;

    if (rootNode.children && rootNode.children.length > 0) {
      productsGroup = rootNode.children.map((subNode) => {
        const subSlug = subNode.slug?.current || subNode.title.toLowerCase();
        const subHref = resolveCategoryHref(
          subNode.link,
          `/${rootSlug}/${subSlug}`
        );

        // Subtitles từ children cấp 3 (nếu có) kèm link động riêng
        const subtitles =
          subNode.children && subNode.children.length > 0
            ? subNode.children.map((c3) => {
                const c3Slug = c3.slug?.current || c3.title.toLowerCase();
                return {
                  title: c3Slug,
                  displayTitle: c3.title,
                  href: resolveCategoryHref(
                    c3.link,
                    `/${rootSlug}/${subSlug}/${c3Slug}`
                  ),
                };
              })
            : [];

        return {
          title: subSlug,
          displayTitle: subNode.title,
          href: subHref,
          subtitles,
        };
      });
    }

    return {
      category: rootSlug,
      title: rootNode.title,
      slug: rootSlug,
      href: rootHref,
      iconName: typeof rootNode.icon === "string" ? rootNode.icon : undefined,
      description: rootNode.description,
      productsGroup,
    };
  });

  return dynamicMenu;
};
