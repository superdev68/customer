import React from "react";
import Image from "next/image";
import { resolveImageUrl } from "../../services/api";

interface Props {
  brandName: string;
  imageSrc: string;
}
const BrandBox: React.FC<Props> = ({ brandName, imageSrc: rawImageSrc }) => {
  // Ảnh upload lưu ở backend (/public/...) -> dùng URL tuyệt đối của backend
  const imageSrc = resolveImageUrl(rawImageSrc);
  const isLocalImage = imageSrc && imageSrc.startsWith("/");

  return (
    <div className="relative flex items-center justify-center p-3 lg:p-2 shadow-md lg:shadow-xl bg-white dark:bg-palette-card">
      {/* Khung cố định tỉ lệ 300x175 cho mọi ảnh (kể cả ảnh lỗi) */}
      <div
        className="relative w-full max-w-[300px] overflow-hidden"
        style={{ aspectRatio: "300 / 175" }}
      >
        {isLocalImage ? (
          <Image
            src={imageSrc}
            alt={brandName}
            layout="fill"
            objectFit="contain"
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={imageSrc}
            alt={brandName}
            className="absolute inset-0 w-full h-full object-contain"
          />
        )}
      </div>
      <div className="absolute dark:inset-0 dark:bg-slate-800/40 pointer-events-none"></div>
    </div>
  );
};

export default BrandBox;
