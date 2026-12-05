import type { NextPage } from "next";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { useDispatch } from "react-redux";
import { categoryActions } from "../store/category-slice";

import { getAllCategories } from "../services/categoryService";
import { getLatestBlogPosts } from "../services/blogService";
import { getPricingTables } from "../services/pricingService";
import { getPublicTemplates } from "../services/templateService";
// import { getBanners } from "../services/api";

// import Benefits from "../components/Benefits";
// import Carousel from "../components/carousel";
const TemplateShowcase = dynamic(() => import("../components/templates/TemplateShowcase"));
const Category = dynamic(() => import("../components/category/Category"));
const Brands = dynamic(() => import("../components/brands"));
const LatestBlog = dynamic(() => import("../components/latestBlog"));
const PricingSection = dynamic(() => import("../components/pricing/PricingSection"));
const Banners = dynamic(() => import("../components/banners"), { ssr: false });

import { ITemplate } from "../lib/types/template";
import { ICategoryV2 } from "../lib/types/categories";
import { IBlogPostSummary } from "../lib/types/blog";
import { IPricingTable } from "../lib/types/pricing";
// import { IBanner } from "../lib/types/banner";
import ScrollReveal from "../components/animations/ScrollReveal";

const Home: NextPage<{
  templates?: ITemplate[];
  categories?: ICategoryV2[];
  blogPosts?: IBlogPostSummary[];
  pricingTables?: IPricingTable[];
  // banners?: IBanner[];
}> = ({
  templates: initialTemplates = [],
  categories: initialCategories = [],
  blogPosts: initialBlogPosts = [],
  pricingTables: initialPricingTables = [],
  // banners: initialBanners = [],
}) => {
  const dispatch = useDispatch();
  const [templates, setTemplates] = useState<ITemplate[]>(initialTemplates);

  useEffect(() => {
    if (initialCategories.length > 0) {
      dispatch(categoryActions.setCategories(initialCategories));
    }

    let isMounted = true;

    getPublicTemplates()
      .then((latestTemplates) => {
        if (isMounted) {
          setTemplates(latestTemplates);
        }
      })
      .catch(() => {});

    getAllCategories().then((latestCategories) => {
      if (isMounted && latestCategories.length > 0) {
        dispatch(categoryActions.setCategories(latestCategories));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [dispatch, initialCategories]);

  return (
    <div>
      {/* <Carousel initialBanners={initialBanners} /> */}

      {/* <ScrollReveal>
        <Benefits />
      </ScrollReveal> */}

      <ScrollReveal delay={0.1}>
        <TemplateShowcase templates={templates} maxItems={16} showViewAllButton />
      </ScrollReveal>

      <ScrollReveal>
        <Category />
      </ScrollReveal>

      <ScrollReveal>
        <Banners />
      </ScrollReveal>

      <ScrollReveal>
        <Brands />
      </ScrollReveal>

      <ScrollReveal>
        <LatestBlog initialPosts={initialBlogPosts} limit={16} />
      </ScrollReveal>

      <ScrollReveal>
        <PricingSection initialTables={initialPricingTables} />
      </ScrollReveal>
    </div>
  );
};

export default Home;

export const getStaticProps = async () => {
  const [templates, categories, blogPosts, pricingTables /*, banners */] = await Promise.all([
    getPublicTemplates().catch(() => []),
    getAllCategories().catch(() => []),
    getLatestBlogPosts(16).catch(() => []),
    getPricingTables().catch(() => []),
    // getBanners(true).catch(() => []),
  ]);

  return {
    props: {
      templates,
      categories,
      blogPosts,
      pricingTables,
      // banners,
    },
    revalidate: 60,
  };
};
