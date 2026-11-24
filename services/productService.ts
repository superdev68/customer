import api from "./api";
import { IProduct } from "../lib/types/products";

export function slugify(text: string): string {
  return (text || "")
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

export function inferSubCategory(product: any): string {
  const name = (product.name || "").toLowerCase();
  const type = (product.details?.type || "").toLowerCase();

  // 1. Loa / tai nghe / máy tính bảng (other)
  if (
    type.includes("loa") ||
    type.includes("tai nghe") ||
    type.includes("tablet") ||
    name.includes("speaker") ||
    name.includes("headphones") ||
    name.includes("headphone") ||
    name.includes("airpods") ||
    name.includes("earbuds") ||
    name.includes("ipad") ||
    name.includes("surface pro") ||
    name.includes("surface go") ||
    name.includes("galaxy tab")
  ) {
    return "other";
  }

  // 2. Chuột / bàn phím / màn hình (computer)
  if (
    name.includes("monitor") ||
    type.includes("bàn phím") ||
    type.includes("chuột") ||
    type.includes("màn hình") ||
    name.includes("keyboard") ||
    name.includes("mouse")
  ) {
    return "computer";
  }

  // 3. Laptop
  if (
    name.includes("laptop") ||
    name.includes("macbook") ||
    name.includes("notebook") ||
    name.includes("zenbook") ||
    name.includes("vivobook") ||
    name.includes("yoga") ||
    name.includes("precision") ||
    name.includes("vostro") ||
    name.includes("thinkbook") ||
    name.includes("ideapad") ||
    name.includes("zbook") ||
    name.includes("xps") ||
    name.includes("galaxy book")
  ) {
    return "laptop";
  }

  // 4. Điện thoại (mobile)
  if (
    name.includes("iphone") ||
    name.includes("galaxy a") ||
    name.includes("galaxy s") ||
    name.includes("galaxy z") ||
    name.includes("galaxy note") ||
    name.includes("redmi") ||
    name.includes("smartphone")
  ) {
    return "mobile";
  }

  return "all";
}

export function inferTitle(product: any, subCategory: string): string {
  const name = (product.name || "").toLowerCase();
  const type = (product.details?.type || "").toLowerCase();
  const brand = (product.brand || "").toLowerCase();

  // Nhóm 'other': speaker, headphones, tablet, powerBank
  if (subCategory === "other") {
    if (type.includes("loa") || name.includes("speaker") || name.includes("soundbar")) {
      return "speaker";
    }
    if (
      type.includes("tai nghe") ||
      name.includes("headphones") ||
      name.includes("headphone") ||
      name.includes("airpods") ||
      name.includes("earbuds") ||
      name.includes("in-ear") ||
      name.includes("over-ear") ||
      name.includes("btnc") ||
      name.includes("tws")
    ) {
      return "headphones";
    }
    if (
      type.includes("tablet") ||
      name.includes("tablet") ||
      name.includes("ipad") ||
      name.includes("surface") ||
      name.includes("tab ") ||
      name.includes("tab s")
    ) {
      return "tablet";
    }
    if (type.includes("pin") || name.includes("powerbank") || name.includes("sạc dự phòng")) {
      return "powerBank";
    }
  }

  // Nhóm 'computer': monitor, mouse, keyboard, hard
  if (subCategory === "computer") {
    if (name.includes("monitor") || type.includes("màn hình")) return "monitor";
    if (name.includes("mouse") || type.includes("chuột")) return "mouse";
    if (name.includes("keyboard") || type.includes("bàn phím")) return "keyboard";
    if (name.includes("hard") || name.includes("ssd") || name.includes("ổ cứng") || name.includes("usb")) return "hard";
  }

  // Nhóm 'laptop' & 'mobile': thương hiệu
  if (brand) return brand;
  const brands = [
    "apple",
    "asus",
    "dell",
    "hp",
    "lenovo",
    "samsung",
    "xiaomi",
    "sony",
    "jbl",
    "logitech",
    "corsair",
    "steelseries",
    "beats",
    "microsoft",
  ];
  for (const b of brands) {
    if (name.includes(b)) return b;
  }
  return "item";
}

export function parseDescriptionToDetails(description?: string): Record<string, any> {
  if (!description || typeof description !== "string") return {};
  const result: Record<string, any> = {};
  // Cấu trúc dạng: "bluetooth: True; connectionType: Bluetooth; depth: 13.2 cm; frequency response: 55Hz–20kHz; height: 13.6 cm; width: 28.8 cm"
  const parts = description.split(";");
  for (const part of parts) {
    const colonIdx = part.indexOf(":");
    if (colonIdx === -1) continue;
    let key = part.slice(0, colonIdx).trim();
    let val: any = part.slice(colonIdx + 1).trim();

    const lowerKey = key.toLowerCase();
    if (lowerKey === "frequency response" || lowerKey === "frequency_response") {
      key = "frequency_response";
    } else if (lowerKey === "connectiontype" || lowerKey === "connection_type") {
      key = "connectionType";
    } else if (lowerKey === "noisecancelling" || lowerKey === "noise cancelling") {
      key = "noise_cancelling";
    } else if (lowerKey === "soundisolating" || lowerKey === "sound isolating") {
      key = "sound_isolating";
    } else if (lowerKey === "operatingsystem" || lowerKey === "operating system") {
      key = "operating_system";
    }

    if (typeof val === "string") {
      if (val.toLowerCase() === "true") val = true;
      else if (val.toLowerCase() === "false") val = false;
    }

    if (key) {
      result[key] = val;
    }
  }
  return result;
}

export function mapDetailKeys(details: Record<string, any>): Record<string, any> {
  const mapped: Record<string, any> = {};
  const keyAliases: Record<string, string> = {
    cpu: "processor",
    os: "operating_system",
    screen_type: "display_type",
    gpu: "graphic",
    connection: "connectionType",
    true_wireless: "wireless",
    mechanical: "mechanical_keys",
    backlit: "backlit_keys",
    ergonomic: "ergonomic_design",
  };

  for (const [k, v] of Object.entries(details)) {
    const targetKey = keyAliases[k] || k;
    mapped[targetKey] = v;
  }
  return mapped;
}

export function cleanProductName(name: string): string {
  return (name || "").replace(/^HOAN\s+/i, "").trim();
}

export function normalizeProduct(p: any): IProduct {
  const rawCategory =
    Array.isArray(p.category) && p.category.length
      ? p.category.map((c: any) => String(c).toLowerCase())
      : ["digital"];
  const cat0 = rawCategory[0] || "digital";
  const subCat = inferSubCategory(p);
  const title = inferTitle(p, subCat);

  const category = [cat0, subCat, title];
  const slugStr = p.slug?.current || slugify(p.name) || String(p._id);
  const slug = {
    _type: "slug",
    current: slugStr,
  };

  const rawImageArray: any[] = [];
  if (p.imageUrl) {
    rawImageArray.push(p.imageUrl);
  }
  if (Array.isArray(p.image) && p.image.length > 0) {
    p.image.forEach((img: any) => {
      const ref = typeof img === "object" ? (img?.asset?._ref || img?.url) : img;
      if (ref && !rawImageArray.includes(ref) && !rawImageArray.some((x: any) => (typeof x === "object" ? x?.asset?._ref === ref : x === ref))) {
        rawImageArray.push(img);
      }
    });
  } else if (Array.isArray(p.images) && p.images.length > 0) {
    p.images.forEach((img: any) => {
      const ref = typeof img === "object" ? (img?.url || img?.asset?._ref) : img;
      if (ref && !rawImageArray.includes(ref)) {
        rawImageArray.push(ref);
      }
    });
  }

  const image =
    rawImageArray.length > 0
      ? rawImageArray.map((img: any, idx: number) => {
          if (typeof img === "string") {
            return {
              _key: `img-${idx}`,
              _type: "image",
              asset: {
                _ref: img,
                _type: "reference",
              },
            };
          }
          return {
            _key: img?._key || `img-${idx}`,
            _type: "image",
            asset: {
              _type: "reference",
              ...(img?.asset || {}),
              _ref: img?.asset?._ref || img?.url || "/images/logo.png",
            },
          };
        })
      : [
          {
            _key: "default-img",
            _type: "image",
            asset: {
              _ref: "/images/logo.png",
              _type: "reference",
            },
          },
        ];

  const parsedDesc = parseDescriptionToDetails(p.description);
  const rawDetails = {
    ...parsedDesc,
    ...(p.details && typeof p.details === "object" ? p.details : {}),
  };
  const details = mapDetailKeys(rawDetails);

  return {
    ...p,
    name: cleanProductName(p.name),
    category,
    slug,
    brand: p.brand || title || "",
    image,
    details,
    description: p.description || "",
    price: Number(p.price) || 0,
    discount: Number(p.discount) || 0,
    starRating: typeof p.starRating === "number" ? p.starRating : 5,
  };
}

export const fetchProductsV2 = async (): Promise<IProduct[]> => {
  try {
    const response = await api.get<{ result: any[]; ms?: number }>("/products/v2");
    const data = response.data?.result || [];
    return data.map(normalizeProduct);
  } catch (error) {
    console.error("Error fetching products from API:", error);
    return [];
  }
};

export const getAllProducts = async (): Promise<IProduct[]> => {
  return fetchProductsV2();
};

export const getOfferProducts = async (): Promise<IProduct[]> => {
  const products = await fetchProductsV2();
  return products.filter((p) => p.isOffer === true || (p.discount && p.discount > 0));
};

export const getNewestProducts = async (): Promise<IProduct[]> => {
  const products = await fetchProductsV2();
  return products.filter((p) => Boolean(p.slug?.current));
};

export const getProductsByCategory = async (category: string): Promise<IProduct[]> => {
  const products = await fetchProductsV2();
  const cleanCat = (category || "").toLowerCase();
  return products.filter((p) => {
    if (!p.category) return false;
    return (
      p.category[0]?.toLowerCase() === cleanCat ||
      p.category.some((c: string) => String(c).toLowerCase() === cleanCat) ||
      String((p as any).categoryId || "").toLowerCase() === cleanCat
    );
  });
};

export const getProductsBySubCategory = async (
  category: string,
  subCategory: string
): Promise<IProduct[]> => {
  const products = await fetchProductsV2();
  return products.filter(
    (p) =>
      p.category &&
      p.category[0]?.toLowerCase() === category?.toLowerCase() &&
      p.category[1]?.toLowerCase() === subCategory?.toLowerCase()
  );
};

export const getProductsByTitle = async (
  subCategory: string,
  title: string
): Promise<IProduct[]> => {
  const products = await fetchProductsV2();
  return products.filter(
    (p) =>
      p.category &&
      (p.category[1]?.toLowerCase() === subCategory?.toLowerCase() ||
        p.category[0]?.toLowerCase() === subCategory?.toLowerCase()) &&
      p.category[2]?.toLowerCase() === title?.toLowerCase()
  );
};

export const getProductBySlug = async (slug: string): Promise<IProduct | null> => {
  const products = await fetchProductsV2();
  const product = products.find((p) => p.slug?.current === slug);
  if (!product) return null;

  // Gọi thêm chi tiết từ backend /products/:id nếu có _id để lấy đầy đủ description, details, stock...
  if (product._id) {
    try {
      const detailRes = await api.get<any>(`/products/${product._id}`);
      const detailData = detailRes.data;
      if (detailData) {
        const parsedDescDetails = parseDescriptionToDetails(detailData.description);
        const combinedDetails = {
          ...parsedDescDetails,
          ...(detailData.details || {}),
          ...(product.details || {}),
        };
        const mappedDetails = mapDetailKeys(combinedDetails);
        const cleanName = cleanProductName(detailData.name || product.name || "");

        let detailImages = product.image;
        const allImgUrls: string[] = [];
        if (detailData.imageUrl) {
          allImgUrls.push(detailData.imageUrl);
        }
        if (Array.isArray(detailData.images) && detailData.images.length > 0) {
          detailData.images.forEach((img: any) => {
            const u = typeof img === "object" ? img.url : img;
            if (u && !allImgUrls.includes(u)) {
              allImgUrls.push(u);
            }
          });
        }

        if (allImgUrls.length > 0) {
          detailImages = allImgUrls.map((url: string, idx: number) => ({
            _key: `img-${idx}`,
            _type: "image",
            asset: {
              _ref: url,
              _type: "reference",
            },
          }));
        }

        return {
          ...product,
          name: cleanName,
          image: detailImages,
          description: detailData.description || product.description || "",
          stock: detailData.stock ?? product.stock ?? 0,
          details: mappedDetails,
          price: Number(detailData.price ?? product.price) || 0,
          discount: Number(detailData.discount ?? product.discount) || 0,
          starRating:
            typeof detailData.starRating === "number"
              ? detailData.starRating
              : product.starRating,
        };
      }
    } catch (err) {
      console.warn("Could not fetch detail from /products/:id, using cached list data", err);
    }
  }

  return product;
};

export const getRelatedProducts = async (
  product: IProduct,
  limit = 10
): Promise<IProduct[]> => {
  const products = await fetchProductsV2();
  const related = products.filter(
    (p) =>
      p.slug?.current !== product.slug?.current &&
      (p.category?.[1] === product.category?.[1] ||
        p.category?.[0] === product.category?.[0])
  );
  return related.slice(0, limit);
};
