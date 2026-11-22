import type { NextApiRequest, NextApiResponse } from "next";
import { fetchCategoriesV2 } from "../../../services/categoryService";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { keyword, parentId } = req.query;
    const categories = await fetchCategoriesV2({
      keyword: typeof keyword === "string" ? keyword : undefined,
      parentId: typeof parentId === "string" ? parentId : undefined,
    });

    return res.status(200).json({
      query: "*[_type=='category']",
      result: categories,
    });
  } catch (error: any) {
    console.error("API /api/categories/v2 error:", error);
    return res.status(500).json({
      message: "Internal server error fetching categories",
      error: error?.message,
    });
  }
}
