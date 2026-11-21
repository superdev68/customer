import type { NextPage } from "next";
import { useState, useEffect } from "react";
import { GetStaticProps } from "next";
import { getNewestProducts } from "../services/productService";
import { IProduct } from "../lib/types/products";
import ProductList from "../components/productList/ProductList";
import { newestProductsFn } from "../utilities/sortByTimeStamp";

const NewestProduct: NextPage<{
  products?: IProduct[];
}> = ({ products: initialProducts = [] }) => {
  const [productsList, setProductsList] = useState<IProduct[]>(() =>
    newestProductsFn(initialProducts)
  );

  useEffect(() => {
    let isMounted = true;
    getNewestProducts().then((latest) => {
      if (isMounted && latest.length > 0) {
        setProductsList(newestProductsFn(latest));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex flex-wrap">
      {productsList.length ? <ProductList productList={productsList} /> : null}
    </div>
  );
};

export default NewestProduct;

export const getStaticProps: GetStaticProps = async () => {
  const products = await getNewestProducts();

  return {
    props: {
      products: products,
    },
    revalidate: 60,
  };
};
