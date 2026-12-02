import React from "react";
import Link from "next/link";
import { resolveImageUrl } from "../../services/api";

interface Props {
  id?: number;
  title: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
}

const Slide: React.FC<Props> = ({
  title,
  description,
  imageUrl,
  linkUrl = "/",
}) => {
  const resolvedImg = resolveImageUrl(imageUrl);
  const targetUrl = linkUrl && linkUrl.trim() ? linkUrl.trim() : "/";
  const isExternal =
    targetUrl.startsWith("http://") || targetUrl.startsWith("https://");
  const hasOverlayContent = Boolean(
    (title && title.trim()) || (description && description.trim())
  );

  const overlayContent = hasOverlayContent ? (
    <div
      className={`backdrop-filter backdrop-blur-[12px] bg-palette-card/60 p-3 md:p-8 lg:p-10 shadow-lg md:overflow-hidden ltr:text-left rtl:text-right rounded-md md:w-[60%] lg:w-[50%] md:mt-auto absolute bottom-0 md:top-[45%] md:right-[25%] md:bottom-auto`}
    >
      {title && (
        <h3 className="text-lg md:text-2xl lg:text-3xl font-medium">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-[13px] md:text-lg mt-2 md:mt-4 lg:mt-8">
          {description}
        </p>
      )}
    </div>
  ) : null;

  return (
    <div
      className={`relative w-[100%] h-[50vh] md:h-[70vh] bg-cover bg-center bg-no-repeat`}
      style={{
        backgroundImage: resolvedImg ? `url("${resolvedImg}")` : undefined,
      }}
    >
      {isExternal ? (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full h-full"
        >
          {overlayContent}
        </a>
      ) : (
        <Link href={targetUrl}>
          <a className="block w-full h-full">{overlayContent}</a>
        </Link>
      )}
    </div>
  );
};

export default Slide;
