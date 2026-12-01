import React, { useState } from "react";
import { toast } from "react-toastify";
import { submitContact } from "../services/api";
import { IContactPayload } from "../lib/types/contact";
import { getError } from "../utilities/error";
import { useLanguage } from "../hooks/useLanguage";

interface Props {
  submitHandler?: (contact: IContactPayload) => void | Promise<void>;
  errorMessage?: string;
}

const Contact: React.FC<Props> = ({ submitHandler, errorMessage: externalError = "" }) => {
  const { t } = useLanguage();

  const [formData, setFormData] = useState<IContactPayload>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(externalError);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    if (fieldErrors[id]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
    if (errorMessage) setErrorMessage("");
  };

  const onSubmitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { name, email, phone, message } = formData;
    const errors: { [key: string]: string } = {};

    if (!name.trim()) {
      errors.name = t.contactNameRequired || "Vui lòng nhập họ và tên.";
    }

    if (!email.trim()) {
      errors.email = t.contactEmailRequired || "Vui lòng nhập email.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        errors.email = t.contactInvalidEmail || "Email không hợp lệ. Vui lòng kiểm tra lại.";
      }
    }

    if (!phone.trim()) {
      errors.phone = t.contactPhoneRequired || "Vui lòng nhập số điện thoại.";
    } else {
      const phoneClean = phone.replace(/[\s.-]/g, "");
      if (!/^\d{9,12}$/.test(phoneClean)) {
        errors.phone = t.contactInvalidPhone || "Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số).";
      }
    }

    if (!message.trim()) {
      errors.message = t.contactMessageRequired || "Vui lòng nhập nội dung liên hệ.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      if (submitHandler) {
        await submitHandler({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
        });
      } else {
        await submitContact({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim(),
        });
      }

      toast.success(t.contactSuccessToast || "Gửi thông tin liên hệ thành công! Chúng mình sẽ phản hồi bạn sớm nhất.");
      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
      setFieldErrors({});
    } catch (err) {
      const errorText = getError(err);
      setErrorMessage(errorText || t.contactErrorToast || "Có lỗi xảy ra khi gửi liên hệ. Vui lòng thử lại sau.");
      toast.error(errorText || t.contactErrorToast || "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full px-5 py-4">
      {/* Title */}
      <h2 className="text-lg md:text-2xl font-bold">{t.contactTitle || "Liên hệ"}</h2>

      <p className="mt-8 mb-8 text-sm leading-6 max-w-[850px]">
        {t.contactDescription ||
          "Banmackbook luôn lắng nghe và tiếp nhận mọi ý kiến đóng góp của bạn. Hãy liên hệ với chúng mình bằng cách điền thông tin vào form dưới đây. Chúng mình sẽ phản hồi bạn trong thời gian sớm nhất."}
      </p>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20">
        {/* Left content */}
        <div>
          <div className="flex flex-col gap-4 mb-14 text-sm">
            <div>
              <i className="fa-solid fa-house w-3"></i>
              <span>{t.contactAddress || "Số 8, ngõ 355/82 Xuân Đỉnh, Bắc Từ Liêm, Hà Nội"}</span>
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
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-bold mb-1.5"
                >
                  {t.contactFullName || "Họ và tên"}
                </label>

                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t.contactNamePlaceholder || "Nhập tên đầy đủ..."}
                  disabled={isSubmitting}
                  className={`w-full h-12 py-2 px-4 rounded-lg bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border transition-colors disabled:opacity-60 focus:outline-none ${
                    fieldErrors.name
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-palette-primary"
                  }`}
                />
                {fieldErrors.name && (
                  <span className="text-xs text-red-500 mt-1 block font-medium">
                    {fieldErrors.name}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-bold mb-1.5"
                >
                  {t.contactEmail || "Email"}
                </label>

                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t.contactEmailPlaceholder || "Nhập email..."}
                  disabled={isSubmitting}
                  className={`w-full h-12 py-2 px-4 rounded-lg bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border transition-colors disabled:opacity-60 focus:outline-none ${
                    fieldErrors.email
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-palette-primary"
                  }`}
                />
                {fieldErrors.email && (
                  <span className="text-xs text-red-500 mt-1 block font-medium">
                    {fieldErrors.email}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-bold mb-1.5"
                >
                  {t.contactPhone || "Điện thoại"}
                </label>

                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t.contactPhonePlaceholder || "Nhập số điện thoại..."}
                  disabled={isSubmitting}
                  className={`w-full h-12 py-2 px-4 rounded-lg bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 border transition-colors disabled:opacity-60 focus:outline-none ${
                    fieldErrors.phone
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-palette-primary"
                  }`}
                />
                {fieldErrors.phone && (
                  <span className="text-xs text-red-500 mt-1 block font-medium">
                    {fieldErrors.phone}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-bold mb-1.5"
                >
                  {t.contactMessage || "Nội dung"}
                </label>

                <textarea
                  id="message"
                  rows={3}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t.contactMessagePlaceholder || "Nhập nội dung liên hệ..."}
                  disabled={isSubmitting}
                  className={`w-full px-4 py-3 rounded-lg bg-slate-600/10 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 resize-none border transition-colors disabled:opacity-60 focus:outline-none ${
                    fieldErrors.message
                      ? "border-red-500 focus:border-red-500"
                      : "border-transparent focus:border-palette-primary"
                  }`}
                />
                {fieldErrors.message && (
                  <span className="text-xs text-red-500 mt-1 block font-medium">
                    {fieldErrors.message}
                  </span>
                )}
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
