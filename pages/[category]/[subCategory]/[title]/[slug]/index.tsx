import type { GetStaticPaths, GetStaticProps, NextPage } from "next";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import ProductDetails from "../../../../../components/productDetails";
import { getAllProducts, getProductBySlug, getRelatedProducts } from "../../../../../services/productService";
import { IProduct } from "../../../../../lib/types/products";

const ProductDetailsPage: NextPage<{
  product?: IProduct;
  products?: IProduct[];
}> = ({ product: initialProduct, products: initialProducts = [] }) => {
  const router = useRouter();
  const slug = (router.query.slug as string) || initialProduct?.slug?.current || "";
  const [product, setProduct] = useState<IProduct | undefined>(initialProduct);
  const [products, setProducts] = useState<IProduct[]>(initialProducts);

  useEffect(() => {
    let isMounted = true;
    if (slug) {
      getProductBySlug(slug).then((prod) => {
        if (isMounted && prod) {
          setProduct(prod);
          getRelatedProducts(prod).then((rel) => {
            if (isMounted && rel.length > 0) {
              setProducts(rel);
            }
          });
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (!product) {
    return (
      <div className="flex justify-center items-center py-24">
        <p className="text-palette-mute text-lg">Đang tải sản phẩm...</p>
      </div>
    );
  }

  return (
    <div>
      <ProductDetails product={product} products={products} />
    </div>
  );
};

export default ProductDetailsPage;

export const getStaticPaths: GetStaticPaths = async () => {
  const products = await getAllProducts();
  const paths = products
    .filter(
      (product) =>
        product.slug?.current &&
        product.category?.[0] &&
        product.category?.[1] &&
        product.category?.[2]
    )
    .map((product) => ({
      params: {
        slug: product.slug.current,
        category: product.category[0],
        subCategory: product.category[1],
        title: product.category[2],
      },
    }));

  return {
    fallback: "blocking",
    paths,
  };
};

export const getStaticProps: GetStaticProps = async (context) => {
  const slug = context.params?.slug as string;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      notFound: true,
    };
  }

  const products = await getRelatedProducts(product);

  return {
    props: {
      product,
      products,
    },
    revalidate: 60,
  };
};
