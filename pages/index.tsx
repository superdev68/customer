import type { NextPage } from "next";
import { useEffect } from "react";
import dynamic from "next/dynamic";

import { useDispatch } from "react-redux";
import { specialOfferProductsActions } from "../store/specialOfferProducts-slice";
import { newestProductsActions } from "../store/newestProduct-slice";

import { getAllProducts } from "../services/productService";

import Benefits from "../components/Benefits";
import Carousel from "../components/carousel";
const Offers = dynamic(() => import("../components/Offers/Offers"));
const Category = dynamic(() => import("../components/category/Category"));
const Newest = dynamic(() => import("../components/newest/Newest"));
const Brands = dynamic(() => import("../components/brands"));
const Banners = dynamic(() => import("../components/banners"), { ssr: false });

import { IProduct } from "../lib/types/products";
import { newestProductsFn } from "../utilities/sortByTimeStamp";
import ScrollReveal from "../components/animations/ScrollReveal";

const Home: NextPage<{ products?: IProduct[] }> = ({ products: initialProducts = [] }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (initialProducts.length > 0) {
      const offersProducts = initialProducts.filter((item) => item.discount);
      dispatch(specialOfferProductsActions.addProducts(offersProducts));

      const sortedProductsByTimeStamp = newestProductsFn(initialProducts);
      dispatch(newestProductsActions.addProducts(sortedProductsByTimeStamp));
    }

    // Luôn gọi API ở client-side để hiển thị trong tab Network và cập nhật dữ liệu mới nhất
    let isMounted = true;
    getAllProducts().then((latestProducts) => {
      if (isMounted && latestProducts.length > 0) {
        const offersProducts = latestProducts.filter((item) => item.discount);
        dispatch(specialOfferProductsActions.addProducts(offersProducts));

        const sortedProductsByTimeStamp = newestProductsFn(latestProducts);
        dispatch(newestProductsActions.addProducts(sortedProductsByTimeStamp));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [dispatch, initialProducts]);

  return (
    <div>
      <Carousel />

      <ScrollReveal>
        <Benefits />
      </ScrollReveal>

      <ScrollReveal delay={0.1}>
        <Offers />
      </ScrollReveal>

      <ScrollReveal>
        <Category />
      </ScrollReveal>

      <ScrollReveal>
        <Newest />
      </ScrollReveal>

      <ScrollReveal>
        <Banners />
      </ScrollReveal>

      <ScrollReveal>
        <Brands />
      </ScrollReveal>
    </div>
  );
};

export default Home;

export const getStaticProps = async () => {
  const products = await getAllProducts();

  return {
    props: {
      products,
    },
    revalidate: 60,
  };
};
