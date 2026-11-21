import sanityClient from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import { fetchProductsV2, getProductBySlug } from "../services/productService";
import { getAllCategories } from "../services/categoryService";
import { resolveImageUrl } from "../services/api";

// Connect to sanity (for users / sanity data if needed)
export const sanity = sanityClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "3c4n15ly",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2022-06-04",
  useCdn: true,
  token: process.env.NEXT_PUBLIC_SANITY_TOKEN,
});

// Be able to use sanity images
const builder = imageUrlBuilder(sanity);

export const urlFor = (source: any) => {
  let ref =
    source?.asset?._ref ||
    source?.asset?.url ||
    source?.url ||
    (typeof source === "string" ? source : "");

  // Tự động sửa projectId sai (39dzq0hv -> 3c4n15ly) từ API trả về
  if (typeof ref === "string" && ref.includes("cdn.sanity.io/images/39dzq0hv/")) {
    ref = ref.replace("cdn.sanity.io/images/39dzq0hv/", "cdn.sanity.io/images/3c4n15ly/");
  }

  if (
    typeof ref === "string" &&
    (ref.startsWith("http://") ||
      ref.startsWith("https://") ||
      ref.startsWith("/"))
  ) {
    const resolvedUrl = resolveImageUrl(ref);
    return {
      url: () => resolvedUrl,
    };
  }

  if (!source) {
    return {
      url: () => "/images/logo.png",
    };
  }

  try {
    return builder.image(source);
  } catch {
    return {
      url: () => (typeof ref === "string" && ref ? ref : "/images/logo.png"),
    };
  }
};

// Client proxy that intercepts product and category queries to fetch from the new API
export const client = {
  fetch: async (query: string, params?: any): Promise<any> => {
    // If it's a category query, route to our new categories API
    if (
      query.includes("_type=='category'") ||
      query.includes('_type=="category"')
    ) {
      const categories = await getAllCategories();
      return categories;
    }

    // If it's a product query, route to our new products API
    if (
      query.includes("_type=='product'") ||
      query.includes('_type=="product"')
    ) {
      if (query.includes("slug.current==")) {
        const match = query.match(/slug\.current\s*==\s*["']([^"']+)["']/);
        if (match && match[1]) {
          const product = await getProductBySlug(match[1]);
          return product;
        }
      }
      const products = await fetchProductsV2();
      if (query.includes("isOffer==true")) {
        return products.filter(
          (p) => p.isOffer === true || (p.discount && p.discount > 0)
        );
      }
      return products;
    }

    // Otherwise, route to sanity (e.g. for users login/register)
    return (sanity as any).fetch(query, params);
  },
};
