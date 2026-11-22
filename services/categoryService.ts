import api from "./api";
import {
  ICategoryV2,
  ICategoryListV2Response,
  ICategoryTreeNode,
  ICategoryMenuItem,
} from "../lib/types/categories";
import menuItemsMock from "../mock/menuItems";

// Icons
import { BsLaptop, BsBook } from "react-icons/bs";
import { IoShirtOutline, IoShirtSharp } from "react-icons/io5";
import { MdOutlineToys, MdCategory } from "react-icons/md";
import { RiHeartPulseLine } from "react-icons/ri";
import { AiOutlineHome } from "react-icons/ai";
import { BiFootball } from "react-icons/bi";
import { ImMobile } from "react-icons/im";
import { FiMonitor, FiHeadphones } from "react-icons/fi";
import { GiLargeDress } from "react-icons/gi";
import { FaBaby, FaRedhat } from "react-icons/fa";
import { HiOutlineTag } from "react-icons/hi";

// Icon mapping dựa theo slug/title của category
export const getCategoryIcon = (identifier?: string) => {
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
 * Chuyển đổi danh sách categories từ API V2 sang format MenuItems của Header / MegaMenu
 */
export const buildMenuItemsFromCategories = (
  categories: ICategoryV2[]
): ICategoryMenuItem[] => {
  if (!categories || categories.length === 0) {
    return menuItemsMock as unknown as ICategoryMenuItem[];
  }

  const tree = getCategoryTree(categories);

  // Map từ cây danh mục thành menuItems
  const dynamicMenu: ICategoryMenuItem[] = tree.map((rootNode) => {
    const rootSlug = rootNode.slug?.current || rootNode.title.toLowerCase();
    const icon = getCategoryIcon(rootSlug || rootNode.title);

    let productsGroup: any = undefined;

    if (rootNode.children && rootNode.children.length > 0) {
      productsGroup = rootNode.children.map((subNode) => {
        const subSlug = subNode.slug?.current || subNode.title.toLowerCase();
        const subIcon = getCategoryIcon(subSlug || subNode.title);

        // Subtitles từ children cấp 3 (nếu có) hoặc các brand/tags con
        const subtitles =
          subNode.children && subNode.children.length > 0
            ? subNode.children.map((c3) => c3.slug?.current || c3.title)
            : [];

        return {
          title: subSlug,
          displayTitle: subNode.title,
          icon: subIcon,
          subtitles,
        };
      });
    }

    return {
      category: rootSlug,
      title: rootNode.title,
      slug: rootSlug,
      icon,
      description: rootNode.description,
      productsGroup,
    };
  });

  // Hợp nhất với menuItems gốc để giữ các mục đặc trưng nếu cần
  const existingSlugs = new Set(dynamicMenu.map((m) => m.category.toLowerCase()));
  (menuItemsMock as unknown as ICategoryMenuItem[]).forEach((mockItem) => {
    if (!existingSlugs.has(mockItem.category.toLowerCase())) {
      dynamicMenu.push(mockItem);
    }
  });

  return dynamicMenu;
};
