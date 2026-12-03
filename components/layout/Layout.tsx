import React, { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import Head from "next/head";
import { ThemeProvider } from "next-themes";
import Header from "../header";
import store from "../../store/index";
import Footer from "../footer";
import { ToastContainer } from "react-toastify";
import { useLanguage } from "../../hooks/useLanguage";
import NextNProgress from "nextjs-progressbar";
import { getAllCategories } from "../../services/categoryService";
import { categoryActions } from "../../store/category-slice";

const AppInit = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;
    getAllCategories().then((categories) => {
      if (isMounted && categories && categories.length > 0) {
        dispatch(categoryActions.setCategories(categories));
      }
    });
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  return null;
};

const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { locale } = useLanguage();
  return (
    <Provider store={store}>
      <ThemeProvider enableSystem={true} attribute="class">
        <Head>
          <title>ZShop</title>
        </Head>
        <AppInit />
        <div className="flex flex-col min-h-[100vh]">
          <NextNProgress height={7} />
          <Header />
          <main className="flex-grow  md:mt-40">{children}</main>
          <Footer />
        </div>
        <ToastContainer
          autoClose={2000}
          hideProgressBar={true}
          rtl={false}
          position={"top-right"}
        />
      </ThemeProvider>
    </Provider>
  );
};

export default Layout;
