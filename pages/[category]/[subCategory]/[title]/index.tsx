import type { NextPage } from "next";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { GetStaticProps, GetStaticPaths } from "next";
import { getAllProducts, getProductsByTitle } from "../../../../services/productService";
import { IProduct } from "../../../../lib/types/products";
import ProductList from "../../../../components/productList/ProductList";

const BrandPage: NextPage<{
  products?: IProduct[];
}> = ({ products: initialProducts = [] }) => {
  const router = useRouter();
  const { subCategory: subCat, title } = router.query as {
    subCategory: string;
    title: string;
  };
  const [products, setProducts] = useState<IProduct[]>(initialProducts);

  useEffect(() => {
    let isMounted = true;
    if (subCat && title) {
      getProductsByTitle(subCat, title).then((latest) => {
        if (isMounted && latest.length > 0) {
          setProducts(latest);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [subCat, title]);

  return (
    <div>
      <ProductList productList={products} />
    </div>
  );
};

export default BrandPage;

export const getStaticPaths: GetStaticPaths = async () => {
  const products = await getAllProducts();
  const tripletMap = new Map<
    string,
    { category: string; subCategory: string; title: string }
  >();

  products.forEach((p) => {
    if (p.category?.[0] && p.category?.[1] && p.category?.[2]) {
      const key = `${p.category[0]}/${p.category[1]}/${p.category[2]}`;
      if (!tripletMap.has(key)) {
        tripletMap.set(key, {
          category: p.category[0],
          subCategory: p.category[1],
          title: p.category[2],
        });
      }
    }
  });

  const paths = Array.from(tripletMap.values()).map((item) => ({
    params: {
      category: item.category,
      subCategory: item.subCategory,
      title: item.title,
    },
  }));

  return {
    fallback: "blocking",
    paths,
  };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const title = context.params?.title as string;
  const subCategory = context.params?.subCategory as string;
  const products = await getProductsByTitle(subCategory, title);

  return {
    props: {
      products: products,
    },
    revalidate: 60,
  };
};
