import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "../../hooks/useLanguage";
import { isExternalLink } from "../../services/categoryService";

interface Props {
  imgSrc: string;
  bgc: string;
  categoryTitle: string;
  href: string;
}
const CategorySmBox: React.FC<Props> = ({
  imgSrc,
  bgc,
  categoryTitle,
  href,
}) => {
  const { t, locale } = useLanguage();
  const displayTitle = t[`${categoryTitle}`] || categoryTitle;
  const external = isExternalLink(href);

  const cardBody = (
    <div
      className={`flex flex-col items-center text-center  ${
        locale === "en"
          ? "w-[10rem] sm:w-[13rem]"
          : "min-w-[7rem] w-[9.3rem] sm:w-[10rem]"
      } my-2`}
    >
      <div
        className={`flex items-center justify-center w-[60px] h-[60px] rounded-full bg-palette-${bgc}`}
      >
        <Image
          src={`/images/category-icon/${imgSrc}`}
          alt={categoryTitle}
          width={45}
          height={45}
          className="drop-shadow-lg"
        />
      </div>
      <h3 className="text-sm md:text-base font-bold mt-2">{displayTitle}</h3>
    </div>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {cardBody}
      </a>
    );
  }

  return (
    <Link href={`${href}`}>
      <a>{cardBody}</a>
    </Link>
  );
};

export default CategorySmBox;
