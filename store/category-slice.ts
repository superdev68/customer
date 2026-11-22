import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  ICategoryV2,
  ICategoryTreeNode,
  ICategoryMenuItem,
  ICategoryState,
} from "../lib/types/categories";
import {
  getRootCategories,
  getCategoryTree,
  buildMenuItemsFromCategories,
} from "../services/categoryService";
import menuItemsMock from "../mock/menuItems";

const initialState: ICategoryState = {
  categories: [],
  rootCategories: [],
  categoryTree: [],
  menuItems: menuItemsMock as unknown as ICategoryMenuItem[],
  loading: false,
  error: null,
};

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    setCategories(state, action: PayloadAction<ICategoryV2[]>) {
      const cats = action.payload || [];
      state.categories = cats;
      state.rootCategories = getRootCategories(cats);
      state.categoryTree = getCategoryTree(cats);
      state.menuItems = buildMenuItemsFromCategories(cats);
      state.loading = false;
      state.error = null;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const categoryActions = categorySlice.actions;
export default categorySlice.reducer;
