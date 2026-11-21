import type { NextApiRequest, NextApiResponse } from "next";
import { getAllCategories } from "../../../services/categoryService";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const categories = await getAllCategories();
    return res.status(200).json(categories);
  } catch (error: any) {
    console.error("API /api/categories error:", error);
    return res.status(500).json({
      message: "Internal server error fetching categories",
      error: error?.message,
    });
  }
}
