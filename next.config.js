const buffer = require("buffer");
if (!buffer.SlowBuffer) {
  buffer.SlowBuffer = buffer.Buffer;
}

/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ["vi", "en"],
    defaultLocale: "vi",
    localeDetection: false,
  },
  images: {
    unoptimized: true,
    domains: [
      "cdn.sanity.io",
      "localhost",
      "127.0.0.1",
      "banmacbook.com",
      "admin.banmacbook.com",
      "images.unsplash.com",
      "unsplash.com",
      "placehold.co",
      "salt.tikicdn.com",
      "down-vn.img.susercontent.com",
      "cf.shopee.vn",
      "cdn.tgdd.vn",
      "fptshop.com.vn",
      "cellphones.com.vn",
      "lh3.googleusercontent.com",
      "i.imgur.com",
    ],
  },
  webpack: function (config) {
    config.module.rules.push({
      test: /\.(eot|woff|woff2|ttf|svg|png|jpg|gif)$/,
      use: {
        loader: "url-loader",
        options: {
          limit: 100000,
          name: "[name].[ext]",
        },
      },
    });
    return config;
  },
};

module.exports = nextConfig;
