import { FaLinkedin, FaTwitterSquare, FaTelegramPlane } from "react-icons/fa";
import { AiFillInstagram } from "react-icons/ai";

export const footerContent = [
  {
    title: "zishopMap",
    subtitles: [
      {
        text: "aboutUs",
        href: "/about",
      },
      {
        text: "contactUs",
        href: "/contact",
      },
    ],
  },
  {
    title: "customerServices",
    subtitles: [
      {
        text: "commonQuestions",
        href: "/faq",
      },
      {
        text: "privacy",
        href: "/privacy",
      },
    ],
  },
  {
    title: "products",
    subtitles: [
      {
        text: "dinhthinhhr",
        href: "https://dinhthinhhr.com",
      },
      {
        text: "vieclamxanhgw",
        href: "https://vieclamxanhgw.com.vn/",
      },
      {
        text: "shipf",
        href: "https://play.google.com/store/apps/details?id=com.n.shipf&hl=en-US",
      },
    ],
  },
  // {
  //   title: "shoppingGuide",
  //   subtitles: [
  //     {
  //       text: "howToPlaceAnOrder",
  //       href: "/blank",
  //     },
  //     {
  //       text: "orderSubmissionProcedure",
  //       href: "/blank",
  //     },
  //     {
  //       text: "paymentMethods",
  //       href: "/blank",
  //     },
  //   ],
  // },
];

export const socialMedia = [
  {
    name: "instagram",
    icon: AiFillInstagram,
    href: "/",
  },
  {
    name: "linkedin",
    icon: FaLinkedin,
    href: "/",
  },
  {
    name: "twitter",
    icon: FaTwitterSquare,
    href: "/",
  },
  {
    name: "telegram",
    icon: FaTelegramPlane,
    href: "/",
  },
];
