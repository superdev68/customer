import type { NextPage } from "next";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { GetStaticProps, GetStaticPaths } from "next";
import { getAllProducts, getProductsByCategory } from "../../services/productService";
import { IProduct } from "../../lib/types/products";
import ProductList from "../../components/productList/ProductList";

const CategoryPage: NextPage<{
  products?: IProduct[];
}> = ({ products: initialProducts = [] }) => {
  const router = useRouter();
  const category = (router.query.category as string) || "";
  const [products, setProducts] = useState<IProduct[]>(initialProducts);

  useEffect(() => {
    let isMounted = true;
    if (category) {
      getProductsByCategory(category).then((latest) => {
        if (isMounted && latest.length > 0) {
          setProducts(latest);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [category]);

  return (
    <div>
      <ProductList productList={products} />
    </div>
  );
};

export default CategoryPage;

export const getStaticPaths: GetStaticPaths = async () => {
  const products = await getAllProducts();
  const categories = Array.from(
    new Set(products.map((p) => p.category?.[0]).filter(Boolean))
  );
  const paths = categories.map((category) => ({
    params: {
      category: String(category),
    },
  }));
  return {
    fallback: "blocking",
    paths,
  };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const category = context.params?.category as string;
  const products = await getProductsByCategory(category);

  return {
    props: {
      products: products,
    },
    revalidate: 60,
  };
};
