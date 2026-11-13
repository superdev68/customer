import { useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import { useLanguage } from "../hooks/useLanguage";

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number | null) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const { t } = useLanguage();

  const faqs = Array.from({ length: 10 }, (_, index) => ({
    question: t[`faqQuestion${index + 1}`],
    answer: t[`faqAnswer${index + 1}`],
  }));

  return (
    <>
      <section className="w-full flex flex-col items-center justify-center py-4 px-4">
        <div className="w-full max-w-5xl">
          <div className="mb-10">
            <h2 className="text-3xl font-semibold text-neutral-900 text-center md:text-start mb-4">
              {t.faqTitle}
            </h2>
            <p className="text-neutral-800 max-w-[416px] text-sm text-center md:text-start mx-auto md:mx-0 leading-loose">
              {t.faqDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                onClick={() => toggleFAQ(index)}
                className={`bg-slate-50 p-3.5 rounded-lg cursor-pointer transition-all duration-300 border border-slate-200 hover:bg-slate-100 ${openIndex === index ? "row-span-2" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-neutral-800">
                    {faq.question}
                  </span>
                  <div
                    className={`text-slate-400 p-1 rounded transition-colors ${openIndex === index ? "bg-slate-200 text-slate-500" : "hover:bg-slate-300 hover:text-slate-500"}`}
                  >
                    {openIndex === index ? <FaMinus /> : <FaPlus />}
                  </div>
                </div>
                <div
                  className={`grid transition-all duration-300 ease-in-out ${openIndex === index ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default FAQ;
