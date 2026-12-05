import { TSlug } from "./products";
import { IconType } from "react-icons";
import { IDropDown } from "./dropDown";

export interface IParentRefV2 {
  _key: string;
  _ref: string;
  _type: "reference";
}

export interface ICategoryV2 {
  _id: string;
  _type: "category";
  _rev?: string;
  _createdAt?: string;
  _updatedAt?: string;
  title: string;
  description?: string;
  link?: string;
  slug: TSlug;
  parents?: IParentRefV2[];
  icon?: any;
  imageUrl?: string;
}

export interface ICategoryListV2Response {
  query: string;
  result: ICategoryV2[];
  syncTags?: string[];
  ms?: number;
}

// Node cây phân cấp danh mục
export interface ICategoryTreeNode extends ICategoryV2 {
  children?: ICategoryTreeNode[];
  parentTitle?: string;
  level?: number;
}

// Kiểu danh mục dùng cho Header Menu & SideBar
export interface ICategoryMenuItem {
  id?: string;
  category: string;
  title?: string;
  slug?: string;
  href?: string;
  icon?: IconType | any;
  iconName?: string;
  description?: string;
  productsGroup?: IDropDown[];
}

// State quản lý danh mục trong Redux
export interface ICategoryState {
  categories: ICategoryV2[];
  rootCategories: ICategoryV2[];
  categoryTree: ICategoryTreeNode[];
  menuItems: ICategoryMenuItem[];
  loading: boolean;
  error: string | null;
}

export interface ICategoryRootState {
  category: ICategoryState;
}

// Interface tương thích ngược với code cũ
export interface ICategory {
  _id?: string;
  title: string;
  slug: TSlug;
  description?: string;
  parents?: any;
}
