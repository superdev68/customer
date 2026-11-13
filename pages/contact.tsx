import React, { useState } from "react";
import { toast } from "react-toastify";
import { submitContact } from "../services/api";
import { IContactPayload } from "../lib/types/contact";
import { getError } from "../utilities/error";

interface Props {
  submitHandler?: (contact: IContactPayload) => void | Promise<void>;
  errorMessage?: string;
}

const Contact: React.FC<Props> = ({ submitHandler, errorMessage: externalError = "" }) => {
  const [formData, setFormData] = useState<IContactPayload>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(externalError);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    if (errorMessage) setErrorMessage("");
    if (successMessage) setSuccessMessage("");
  };

  const onSubmitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { name, email, phone, message } = formData;

    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setErrorMessage("Vui lòng điền đầy đủ tất cả các trường.");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage("Email không hợp lệ. Vui lòng kiểm tra lại.");
      return;
    }

    // Validate phone number (ít nhất 9 ký tự số)
    const phoneClean = phone.replace(/[\s.-]/g, "");
    if (!/^\d{9,12}$/.test(phoneClean)) {
      setErrorMessage("Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số).");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");
      setSuccessMessage("");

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

      toast.success("Gửi thông tin liên hệ thành công! Chúng mình sẽ phản hồi bạn sớm nhất.");
      setSuccessMessage("Cảm ơn bạn! Thông tin liên hệ đã được lưu thành công.");
      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
    } catch (err) {
      const errorText = getError(err);
      setErrorMessage(errorText || "Có lỗi xảy ra khi gửi liên hệ. Vui lòng thử lại sau.");
      toast.error(errorText || "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full px-5 py-4">
      {/* Title */}
      <h2 className="text-lg md:text-2xl font-bold">Liên hệ</h2>

      <p className="mt-8 mb-8 text-sm leading-6 max-w-[850px]">
        Banmackbook luôn lắng nghe và tiếp nhận mọi ý kiến đóng góp của bạn. Hãy
        liên hệ với chúng mình bằng cách điền thông tin vào form dưới đây. Chúng
        mình sẽ phản hồi bạn trong thời gian sớm nhất.
      </p>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20">
        {/* Left content */}
        <div>
          <div className="flex flex-col gap-4 mb-14 text-sm">
            <div>
              <i className="fa-solid fa-house w-3"></i>
              <span>Số 8, ngõ 355/82 Xuân Đỉnh, Bắc Từ Liêm, Hà Nội</span>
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

          <form onSubmit={onSubmitHandler}>
            <div className="flex flex-col gap-4">
              {/* Name */}
              <div>
                 <label
                  htmlFor="email"
                  className="block text-sm font-bold mb-1.5"
                >
                  Họ và tên
                </label>

                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nhập tên đầy đủ..."
                  required
                  disabled={isSubmitting}
                  className="w-full h-12 py-2 px-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-palette-primary disabled:bg-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-bold mb-1.5"
                >
                  Email
                </label>

                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Nhập email..."
                  required
                  disabled={isSubmitting}
                  className="w-full h-12 py-2 px-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-palette-primary disabled:bg-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-bold mb-1.5"
                >
                  Điện thoại
                </label>

                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại..."
                  required
                  disabled={isSubmitting}
                  className="w-full h-12 py-2 px-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-palette-primary disabled:bg-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-bold mb-1.5"
                >
                  Nội dung
                </label>

                <textarea
                  id="message"
                  rows={3}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Nhập nội dung liên hệ..."
                  required
                  disabled={isSubmitting}
                  className="w-full px-3 py-3 border-2 border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:border-palette-primary disabled:bg-gray-100"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="mt-3 p-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mt-3 p-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
                {successMessage}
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
                    <span>Đang gửi...</span>
                  </>
                ) : (
                  "Gửi đi"
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="w-full h-[490px] overflow-hidden rounded-2xl border border-gray-300">
          <iframe
            title="Bản đồ 355/82 Xuân Đỉnh, Hà Nội"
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
