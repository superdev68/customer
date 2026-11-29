import React, { useEffect, useState } from "react";
import BrandBox from "./BrandBox";
import { brandContent } from "../../mock/brand";
import Slider from "react-slick";
import SectionTitle from "../UI/SectionTitle";
import { getBrands } from "../../services/api";
import { IBrand } from "../../lib/types/brand";

const Brands = () => {
  const [brands, setBrands] = useState<IBrand[]>(brandContent);

  useEffect(() => {
    let isMounted = true;
    getBrands(true)
      .then((data) => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setBrands(data);
        }
      })
      .catch(() => {
        // Fallback to mock/brand.js if backend is unavailable
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const totalBrands = brands.length;

  const settings = {
    infinite: totalBrands > 3,
    speed: 6000,
    slidesToShow: Math.min(8, Math.max(1, totalBrands)),
    slidesToScroll: Math.min(4, Math.max(1, totalBrands)),
    autoplay: totalBrands > 1,
    autoplaySpeed: 8000,
    cssEase: "linear",
    swipeToSlide: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: Math.min(6, Math.max(1, totalBrands)),
          slidesToScroll: Math.min(3, Math.max(1, totalBrands)),
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: Math.min(4, Math.max(1, totalBrands)),
          slidesToScroll: Math.min(4, Math.max(1, totalBrands)),
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: Math.min(3, Math.max(1, totalBrands)),
          slidesToScroll: Math.min(3, Math.max(1, totalBrands)),
        },
      },
    ],
  };

  return (
    <>
      {brands.length > 0 && (
        <div className="p-1 my-4 md:my-8 text-center">
          <SectionTitle title={"popularBrands"} />
          <Slider {...settings}>
            {brands.map((brandItem) => {
              const imgSrc = brandItem.imageUrl || brandItem.imgSrc || "";
              return (
                <BrandBox
                  key={brandItem.id}
                  brandName={brandItem.name}
                  imageSrc={imgSrc}
                />
              );
            })}
          </Slider>
        </div>
      )}
    </>
  );
};

export default Brands;
