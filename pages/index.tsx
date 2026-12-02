import type { NextPage } from "next";
import { useEffect } from "react";
import dynamic from "next/dynamic";

import { useDispatch } from "react-redux";
import { specialOfferProductsActions } from "../store/specialOfferProducts-slice";
import { newestProductsActions } from "../store/newestProduct-slice";
import { categoryActions } from "../store/category-slice";

import { getAllProducts } from "../services/productService";
import { getAllCategories } from "../services/categoryService";
import { getLatestBlogPosts } from "../services/blogService";
import { getPricingTables } from "../services/pricingService";
import { getBanners } from "../services/api";

import Benefits from "../components/Benefits";
import Carousel from "../components/carousel";
const Offers = dynamic(() => import("../components/Offers/Offers"));
const Category = dynamic(() => import("../components/category/Category"));
const Newest = dynamic(() => import("../components/newest/Newest"));
const Brands = dynamic(() => import("../components/brands"));
const LatestBlog = dynamic(() => import("../components/latestBlog"));
const PricingSection = dynamic(() => import("../components/pricing/PricingSection"));
const Banners = dynamic(() => import("../components/banners"), { ssr: false });

import { IProduct } from "../lib/types/products";
import { ICategoryV2 } from "../lib/types/categories";
import { IBlogPostSummary } from "../lib/types/blog";
import { IPricingTable } from "../lib/types/pricing";
import { IBanner } from "../lib/types/banner";
import { newestProductsFn } from "../utilities/sortByTimeStamp";
import ScrollReveal from "../components/animations/ScrollReveal";

const Home: NextPage<{
  products?: IProduct[];
  categories?: ICategoryV2[];
  blogPosts?: IBlogPostSummary[];
  pricingTables?: IPricingTable[];
  banners?: IBanner[];
}> = ({
  products: initialProducts = [],
  categories: initialCategories = [],
  blogPosts: initialBlogPosts = [],
  pricingTables: initialPricingTables = [],
  banners: initialBanners = [],
}) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (initialCategories.length > 0) {
      dispatch(categoryActions.setCategories(initialCategories));
    }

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

    getAllCategories().then((latestCategories) => {
      if (isMounted && latestCategories.length > 0) {
        dispatch(categoryActions.setCategories(latestCategories));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [dispatch, initialProducts, initialCategories]);

  return (
    <div>
      <Carousel initialBanners={initialBanners} />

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

      <ScrollReveal>
        <LatestBlog initialPosts={initialBlogPosts} />
      </ScrollReveal>

      <ScrollReveal>
        <PricingSection initialTables={initialPricingTables} />
      </ScrollReveal>
    </div>
  );
};

export default Home;

export const getStaticProps = async () => {
  const [products, categories, blogPosts, pricingTables, banners] = await Promise.all([
    getAllProducts().catch(() => []),
    getAllCategories().catch(() => []),
    getLatestBlogPosts(8).catch(() => []),
    getPricingTables().catch(() => []),
    getBanners(true).catch(() => []),
  ]);

  return {
    props: {
      products,
      categories,
      blogPosts,
      pricingTables,
      banners,
    },
    revalidate: 60,
  };
};
