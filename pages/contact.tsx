import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getContactServices, submitContact } from "../services/api";
import { IContactPayload, IContactService } from "../lib/types/contact";
import { getError } from "../utilities/error";
import { useLanguage } from "../hooks/useLanguage";

interface Props {
  submitHandler?: (contact: IContactPayload) => void | Promise<void>;
  errorMessage?: string;
}

const Contact: React.FC<Props> = ({
  submitHandler,
  errorMessage: externalError = "",
}) => {
  const { t } = useLanguage();

  const [formData, setFormData] = useState<IContactPayload>({
    name: "",
    companyName: "",
    email: "",
    phone: "",
    message: "",
    serviceIds: [],
  });
  const [services, setServices] = useState<IContactService[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(externalError);

  useEffect(() => {
    getContactServices()
      .then((res) => setServices(Array.isArray(res) ? res : []))
      .catch(() => setServices([]));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    // if (fieldErrors[id]) {
    //   setFieldErrors((prev) => {
    //     const next = { ...prev };
    //     delete next[id];
    //     return next;
    //   });
    // }
    if (errorMessage) setErrorMessage("");
  };

  const toggleService = (serviceId: number) => {
    setFormData((prev) => {
      const current = prev.serviceIds || [];
      const exists = current.includes(serviceId);
      return {
        ...prev,
        serviceIds: exists
          ? current.filter((id) => id !== serviceId)
          : [...current, serviceId],
      };
    });
    if (errorMessage) setErrorMessage("");
  };

  const onSubmitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const {
      name,
      companyName,
      email,
      phone,
      message,
      serviceIds = [],
    } = formData;

    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setErrorMessage(
        t.contactFillAllFields || "Vui lòng điền đầy đủ các trường bắt buộc.",
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage(
        t.contactInvalidEmail || "Email không hợp lệ. Vui lòng kiểm tra lại.",
      );
      return;
    }

    const phoneClean = phone.replace(/[\s.-]/g, "");
    if (!/^\d{9,12}$/.test(phoneClean)) {
      setErrorMessage(
        t.contactInvalidPhone ||
          "Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số).",
      );
      return;
    }

    if (services.length > 0 && serviceIds.length === 0) {
      setErrorMessage("Vui lòng chọn ít nhất một dịch vụ cần tư vấn.");
      return;
    }

    const payload: IContactPayload = {
      name: name.trim(),
      companyName: companyName?.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim(),
      serviceIds,
    };

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      if (submitHandler) {
        await submitHandler(payload);
      } else {
        await submitContact(payload);
      }

      toast.success(
        t.contactSuccessToast ||
          "Gửi thông tin liên hệ thành công! Chúng mình sẽ phản hồi bạn sớm nhất.",
      );
      setFormData({
        name: "",
        companyName: "",
        email: "",
        phone: "",
        message: "",
        serviceIds: [],
      });
      // setFieldErrors({});
    } catch (err) {
      const errorText = getError(err);
      setErrorMessage(
        errorText ||
          t.contactErrorToast ||
          "Có lỗi xảy ra khi gửi liên hệ. Vui lòng thử lại sau.",
      );
      toast.error(
        errorText || t.contactErrorToast || "Có lỗi xảy ra, vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full px-5 py-4">
      <h2 className="text-lg md:text-2xl font-bold">
        {t.contactTitle || "Liên hệ"}
      </h2>

      <p className="mt-8 mb-8 text-sm leading-6 max-w-[850px]">
        {t.contactDescription ||
          "Banmackbook luôn lắng nghe và tiếp nhận mọi ý kiến đóng góp của bạn. Hãy liên hệ với chúng mình bằng cách điền thông tin vào form dưới đây. Chúng mình sẽ phản hồi bạn trong thời gian sớm nhất."}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20">
        <div>
          <div className="flex flex-col gap-4 mb-10 text-sm">
            <div>
              <i className="fa-solid fa-house w-3"></i>
              <span>
                {t.contactAddress ||
                  "Số 8, ngõ 355/82 Xuân Đỉnh, Bắc Từ Liêm, Hà Nội"}
              </span>
            </div>

            <div>
              <i className="fa-solid fa-phone w-3"></i>
              <a href="tel:0352222868" className="underline">
                0352 222 868
              </a>
            </div>

            <div>
              <i className="fa-solid fa-envelope w-3"></i>
              <a href="mailto:hoanvf8@gmail.com" className="underline">
                hoanvf8@gmail.com
              </a>
            </div>
          </div>

          <form onSubmit={onSubmitHandler} noValidate>
            <div className="flex flex-col gap-4">
              {/* Họ tên & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-bold mb-1.5"
                  >
                    {t.contactFullName || "Họ và tên"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={
                      t.contactNamePlaceholder || "Nhập tên đầy đủ..."
                    }
                    required
                    disabled={isSubmitting}
                    className="w-full h-12 py-2 px-4 rounded-xl bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border border-transparent focus:border-palette-primary focus:outline-none transition-colors disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-bold mb-1.5"
                  >
                    {t.contactEmail || "Email"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t.contactEmailPlaceholder || "Nhập email..."}
                    required
                    disabled={isSubmitting}
                    className="w-full h-12 py-2 px-4 rounded-xl bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border border-transparent focus:border-palette-primary focus:outline-none transition-colors disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Doanh nghiệp/ brand & Số điện thoại */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="companyName"
                    className="block text-sm font-bold mb-1.5"
                  >
                    Doanh nghiệp/ brand
                  </label>
                  <input
                    type="text"
                    id="companyName"
                    value={formData.companyName || ""}
                    onChange={handleChange}
                    placeholder="Nhập tên doanh nghiệp"
                    disabled={isSubmitting}
                    className="w-full h-12 py-2 px-4 rounded-xl bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border border-transparent focus:border-palette-primary focus:outline-none transition-colors disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-bold mb-1.5"
                  >
                    {t.contactPhone || "Số điện thoại"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={
                      t.contactPhonePlaceholder || "Nhập số điện thoại"
                    }
                    required
                    disabled={isSubmitting}
                    className="w-full h-12 py-2 px-4 rounded-xl bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border border-transparent focus:border-palette-primary focus:outline-none transition-colors disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Dịch vụ cần tư vấn */}
              {services.length > 0 && (
                <div>
                  <label className="block text-sm font-bold mb-2.5">
                    Dịch vụ cần tư vấn <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {services.map((service) => {
                      const isSelected = (formData.serviceIds || []).includes(
                        service.id,
                      );
                      return (
                        <button
                          key={service.id}
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => toggleService(service.id)}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 ${
                            isSelected
                              ? "bg-[#1dbfaf] text-white border-[#1dbfaf] shadow-sm"
                              : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-gray-300 dark:border-slate-600 hover:border-[#1dbfaf] hover:text-[#1dbfaf]"
                          }`}
                        >
                          {service.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Nội dung */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-bold mb-1.5"
                >
                  {t.contactMessage || "Nội dung"}{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="message"
                  rows={3}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={
                    t.contactMessagePlaceholder || "Nhập nội dung liên hệ..."
                  }
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-xl bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 resize-none border border-transparent focus:border-palette-primary focus:outline-none transition-colors disabled:opacity-60"
                />
                {/* {fieldErrors.message && (
                  <span className="text-xs text-red-500 mt-1 block font-medium">
                    {fieldErrors.message}
                  </span>
                )} */}
              </div>
            </div>

            {errorMessage && (
              <div className="mt-3 p-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg">
                {errorMessage}
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#1dbfaf] hover:bg-[#17a597] text-white font-bold text-sm px-10 py-3 rounded-full shadow-lg transition duration-200 disabled:opacity-60 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    <span>{t.contactSending || "Đang gửi..."}</span>
                  </>
                ) : (
                  t.contactSend || "Gửi đi"
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="w-full h-[490px] overflow-hidden rounded-2xl border border-gray-300">
          <iframe
            title={t.contactMapTitle || "Bản đồ 355/82 Xuân Đỉnh, Hà Nội"}
            src="https://maps.google.com/maps?q=355%2F82%20Xuan%20Dinh%2C%20Ha%20Noi&t=&z=16&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
