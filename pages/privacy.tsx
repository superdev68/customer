import React from "react";
import { useLanguage } from "../hooks/useLanguage";

const Privacy = () => {
  const { t } = useLanguage();

  const sections = [
    {
      title: t.privacySection1Title,
      paragraphs: [t.privacySection1Desc],
      bullets: [
        t.privacySection1Item1,
        t.privacySection1Item2,
        t.privacySection1Item3,
        t.privacySection1Item4,
      ],
    },
    {
      title: t.privacySection2Title,
      paragraphs: [t.privacySection2Desc],
      bullets: [
        t.privacySection2Item1,
        t.privacySection2Item2,
        t.privacySection2Item3,
        t.privacySection2Item4,
        t.privacySection2Item5,
      ],
    },
    {
      title: t.privacySection3Title,
      paragraphs: [t.privacySection3Desc],
      bullets: [
        t.privacySection3Item1,
        t.privacySection3Item2,
        t.privacySection3Item3,
        t.privacySection3Item4,
        t.privacySection3Item5,
      ],
    },
    {
      title: t.privacySection4Title,
      paragraphs: [t.privacySection4Desc, t.privacySection4Desc2],
      bullets: [
        t.privacySection4Item1,
        t.privacySection4Item2,
        t.privacySection4Item3,
        t.privacySection4Item4,
      ],
    },
    {
      title: t.privacySection5Title,
      paragraphs: [t.privacySection5Desc],
      bullets: [
        t.privacySection5Item1,
        t.privacySection5Item2,
        t.privacySection5Item3,
        t.privacySection5Item4,
      ],
    },
    {
      title: t.privacySection6Title,
      paragraphs: [t.privacySection6Desc],
      bullets: [
        t.privacySection6Item1,
        t.privacySection6Item2,
        t.privacySection6Item3,
        t.privacySection6Item4,
        t.privacySection6Item5,
        t.privacySection6Item6,
      ],
    },
    {
      title: t.privacySection7Title,
      paragraphs: [
        t.privacySection7Desc,
        t.privacySection7Desc2,
        t.privacySection7Desc3,
      ],
    },
    {
      title: t.privacySection8Title,
      paragraphs: [t.privacySection8Desc],
      bullets: [
        t.privacySection8Item1,
        t.privacySection8Item2,
        t.privacySection8Item3,
        t.privacySection8Item4,
      ],
    },
    {
      title: t.privacySection9Title,
      paragraphs: [t.privacySection9Desc],
      bullets: [
        t.privacySection9Item1,
        t.privacySection9Item2,
        t.privacySection9Item3,
        t.privacySection9Item4,
        t.privacySection9Item5,
        t.privacySection9Item6,
      ],
    },
    {
      title: t.privacySection10Title,
      paragraphs: [t.privacySection10Desc, t.privacySection10Desc2],
    },
  ];

  return (
    <main className="min-h-screen py-12 sm:py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            {t.privacyTitle}
          </h1>
        </div>

        {/* Introduction */}
        <div className="mb-8 rounded-2xl border border-blue-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm sm:p-8">
          <p className="text-base leading-8 text-gray-600 dark:text-gray-300">
            {t.privacyIntroduction}
          </p>
        </div>

        {/* Table of contents */}
        <div className="mb-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm sm:p-8">
          <h2 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
            {t.privacyContents}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {sections.map((section, index) => (
              <a
                key={index}
                href={`#privacy-section-${index + 1}`}
                className="group flex items-start gap-3 rounded-lg p-2 text-sm text-gray-600 dark:text-gray-300 transition hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-[#1dbfaf]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 transition group-hover:bg-[#1dbfaf] group-hover:text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="pt-1 font-medium">{section.title}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Policy sections */}
        <div className="space-y-6">
          {sections.map((section, index) => (
            <section
              key={index}
              id={`privacy-section-${index + 1}`}
              className="scroll-mt-24 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition hover:shadow-md sm:p-8"
            >
              <div className="mb-5 flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-[#1dbfaf]/10 text-sm font-bold text-[#1dbfaf]">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h2 className="pt-1.5 text-xl font-bold text-gray-700 dark:text-white">
                  {section.title}
                </h2>
              </div>

              <div className="space-y-4 pl-0 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:pl-14 sm:text-base">
                {section.paragraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}

                {section.bullets && (
                  <ul className="space-y-3">
                    {section.bullets.map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1dbfaf]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Privacy;
