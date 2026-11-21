import type { NextPage } from "next";
import { useState, useEffect } from "react";
import { GetStaticProps } from "next";
import { getOfferProducts } from "../services/productService";
import { IProduct } from "../lib/types/products";
import ProductList from "../components/productList/ProductList";

const Offers: NextPage<{
  products?: IProduct[];
}> = ({ products: initialProducts = [] }) => {
  const [products, setProducts] = useState<IProduct[]>(initialProducts);

  useEffect(() => {
    let isMounted = true;
    getOfferProducts().then((latest) => {
      if (isMounted && latest.length > 0) {
        setProducts(latest);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div>
      <ProductList productList={products} />
    </div>
  );
};

export default Offers;

export const getStaticProps: GetStaticProps = async () => {
  const products = await getOfferProducts();
  return {
    props: {
      products: products,
    },
    revalidate: 60,
  };
};
