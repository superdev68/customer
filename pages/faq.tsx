
import { useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import { useLanguage } from "../hooks/useLanguage";

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  const { t } = useLanguage();

  const faqs = Array.from({ length: 10 }, (_, index) => ({
    question: t[`faqQuestion${index + 1}`],
    answer: t[`faqAnswer${index + 1}`],
  }));

  return (
    <section className="w-full flex flex-col items-center justify-center py-4 px-4">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="mb-10">
          <h2 className="text-3xl font-semibold text-neutral-900 dark:text-white text-center md:text-start mb-4">
            {t.faqTitle}
          </h2>

          <p className="text-neutral-700 dark:text-gray-300 max-w-[416px] text-sm text-center md:text-start mx-auto md:mx-0 leading-loose">
            {t.faqDescription}
          </p>
        </div>

        {/* FAQ List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                onClick={() => toggleFAQ(index)}
                className={`
                  p-3.5 rounded-lg cursor-pointer
                  transition-all duration-300 border
                  bg-slate-50 dark:bg-gray-800
                  border-slate-200 dark:border-gray-700
                  hover:bg-slate-100 dark:hover:bg-gray-700
                  ${isOpen ? "row-span-2 border-[#1dbfaf] dark:border-[#1dbfaf]" : ""}
                `}
              >
                {/* Question */}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-neutral-800 dark:text-gray-100">
                    {faq.question}
                  </span>

                  <div
                    className={`
                      shrink-0 p-2 rounded transition-colors
                      ${
                        isOpen
                          ? "bg-[#1dbfaf]/15 text-[#1dbfaf]"
                          : "text-slate-400 hover:bg-slate-200 hover:text-[#1dbfaf] dark:hover:bg-gray-600"
                      }
                    `}
                  >
                    {isOpen ? <FaMinus /> : <FaPlus />}
                  </div>
                </div>

                {/* Answer */}
                <div
                  className={`
                    grid transition-all duration-300 ease-in-out
                    ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100 mt-4"
                        : "grid-rows-[0fr] opacity-0"
                    }
                  `}
                >
                  <div className="overflow-hidden">
                    <p className="text-sm text-neutral-600 dark:text-gray-300 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
