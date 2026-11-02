import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { settingBoxActions } from "../../../store/settingBox-slice";
import { MdLanguage } from "react-icons/md";
import { useLanguage } from "../../../hooks/useLanguage";
import LanguageItem from "./LanguageItem";

const LANGUAGES = [
  { code: "vi", label: "Vi", dir: "ltr" },
  { code: "en", label: "En", dir: "ltr" },
  { code: "fa", label: "Fa", dir: "ltr" },
];

const Language = () => {
  const { t, locale } = useLanguage();
  const dispatch = useDispatch();
  const [openLang, setOpenLang] = useState(false);

  useEffect(() => {
    document.documentElement.dir = locale === "en" ? "ltr" : "ltr";
  }, [locale]);

  function onCloseLangBox(isOpen: boolean) {
    setOpenLang(isOpen);
  }

  return (
    <div className="relative rtl:ml-2 rtl:pl-2 ltr:mr-2 ltr:pr-2">
      <div className="md:hidden">
        <h3>{t.language}</h3>
        <div className={`ltr:ml-2 rtl:mr-2 mt-2 z-10`}>
          {
            LANGUAGES.map((language) => (
              <LanguageItem
                key={language.code}
                language={language.code}
                onCloseBox={() => dispatch(settingBoxActions.closeSettingBox())}
              />
            ))
          }
        </div>
      </div>

      <div
        className="hidden md:flex items-center cursor-pointer"
        onClick={() => setOpenLang((prevState) => !prevState)}
      >
        <p className="mx-[0.3rem] text-sm font-bold font-english">
          {LANGUAGES.find((language) => language.code === locale)?.label ?? "En"}
        </p>
        <MdLanguage style={{ fontSize: "1.3rem" }} />
      </div>
      {openLang ? (
        <>
          <div
            className="fixed inset-0 -z-1"
            onClick={() => setOpenLang(false)}
          ></div>
          <div
            className={`absolute top-6 ltr:right-0 rtl:left-0 bg-palette-card py-3 px-6 shadow-md rounded-md z-10`}
          >
            {/* <LanguageItem language="fa" onCloseBox={onCloseLangBox} /> */}
            <LanguageItem language="vi" onCloseBox={onCloseLangBox} />
            <LanguageItem language="en" onCloseBox={onCloseLangBox} />
          </div>
        </>
      ) : null}
    </div>
  );
};

export default Language;
