import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import Slide from "./Slide";
import { NextArrow, PrevArrow } from "./Arrows";
import { HiOutlineChevronRight, HiOutlineChevronLeft } from "react-icons/hi";
import { getBanners } from "../../services/api";
import { IBanner } from "../../lib/types/banner";

interface CarouselProps {
  initialBanners?: IBanner[];
}

const Carousel: React.FC<CarouselProps> = ({ initialBanners = [] }) => {
  const [banners, setBanners] = useState<IBanner[]>(initialBanners);

  useEffect(() => {
    let isMounted = true;
    getBanners(true)
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setBanners(data);
        }
      })
      .catch(() => {
        // Giữ nguyên state hiện tại nếu không kết nối được backend
      });
    return () => {
      isMounted = false;
    };
  }, []);

  if (banners.length === 0) {
    return null;
  }

  const hasMultiple = banners.length > 1;

  const settings = {
    dots: hasMultiple,
    infinite: hasMultiple,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: hasMultiple,
    autoplaySpeed: 5000,
    cssEase: "linear",
    arrows: hasMultiple,
    nextArrow: <NextArrow to="next" />,
    prevArrow: <PrevArrow to="prev" />,
    appendDots: (dots: React.ReactNode) => (
      <div className="bg-transparent !pb-[40px]">
        <ul> {dots} </ul>
      </div>
    ),
  };

  return (
    <div className="relative">
      <Slider {...settings}>
        {banners.map((banner) => (
          <Slide
            key={banner.id}
            id={banner.id}
            title={banner.title}
            description={banner.description}
            imageUrl={banner.imageUrl}
            linkUrl={banner.linkUrl}
          />
        ))}
      </Slider>
      {hasMultiple && (
        <>
          <div className="absolute top-1/2 right-4 md:right-3 lg:right-8 shadow-lg rounded-full bg-palette-card/80 p-1 drop-shadow-lg text-[0.8rem] md:text-[1.8rem] pointer-events-none">
            <HiOutlineChevronRight />
          </div>
          <div className="absolute top-1/2 left-4 md:left-3 lg:left-8 shadow-lg rounded-full bg-palette-card/80 p-1 drop-shadow-lg text-[0.8rem] md:text-[1.8rem] pointer-events-none">
            <HiOutlineChevronLeft />
          </div>
        </>
      )}
    </div>
  );
};

export default Carousel;
