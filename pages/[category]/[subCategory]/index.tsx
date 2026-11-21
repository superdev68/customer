import type { NextPage } from "next";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { GetStaticProps, GetStaticPaths } from "next";
import { getAllProducts, getProductsBySubCategory } from "../../../services/productService";
import { IProduct } from "../../../lib/types/products";
import ProductList from "../../../components/productList/ProductList";

const SubCategory: NextPage<{
  products?: IProduct[];
}> = ({ products: initialProducts = [] }) => {
  const router = useRouter();
  const { category, subCategory: subCat } = router.query as {
    category: string;
    subCategory: string;
  };
  const [products, setProducts] = useState<IProduct[]>(initialProducts);

  useEffect(() => {
    let isMounted = true;
    if (category && subCat) {
      getProductsBySubCategory(category, subCat).then((latest) => {
        if (isMounted && latest.length > 0) {
          setProducts(latest);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [category, subCat]);

  return (
    <div>
      <ProductList productList={products} />
    </div>
  );
};

export default SubCategory;

export const getStaticPaths: GetStaticPaths = async () => {
  const products = await getAllProducts();
  const pairMap = new Map<string, { category: string; subCategory: string }>();
  products.forEach((p) => {
    if (p.category?.[0] && p.category?.[1]) {
      const key = `${p.category[0]}/${p.category[1]}`;
      if (!pairMap.has(key)) {
        pairMap.set(key, { category: p.category[0], subCategory: p.category[1] });
      }
    }
  });

  const paths = Array.from(pairMap.values()).map((item) => ({
    params: {
      category: item.category,
      subCategory: item.subCategory,
    },
  }));

  return {
    fallback: "blocking",
    paths,
  };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const subCategory = context.params?.subCategory as string;
  const category = context.params?.category as string;
  const products = await getProductsBySubCategory(category, subCategory);

  return {
    props: {
      products: products,
    },
    revalidate: 60,
  };
};
