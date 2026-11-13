import React, { useRef } from "react";

interface Props {
  submitHandler: (contact: IContact) => void;
  errorMessage?: string;
}

interface IContact {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const Contact: React.FC<Props> = ({ submitHandler, errorMessage = "" }) => {
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  function onSubmitHandler(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      nameRef.current?.value &&
      emailRef.current?.value &&
      phoneRef.current?.value &&
      messageRef.current?.value
    ) {
      const contact: IContact = {
        name: nameRef.current.value,
        email: emailRef.current.value,
        phone: phoneRef.current.value,
        message: messageRef.current.value,
      };

      submitHandler(contact);

      nameRef.current.value = "";
      emailRef.current.value = "";
      phoneRef.current.value = "";
      messageRef.current.value = "";
    }
  }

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
                <input
                  ref={nameRef}
                  type="text"
                  id="name"
                  placeholder="Nhập tên đầy đủ..."
                  required
                  className="w-full h-12 py-2 px-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-palette-primary"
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
                  ref={emailRef}
                  type="email"
                  id="email"
                  placeholder="Nhập email..."
                  required
                  className="w-full h-12 py-2 px-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-palette-primary"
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
                  ref={phoneRef}
                  type="tel"
                  id="phone"
                  placeholder="Nhập số điện thoại..."
                  required
                  className="w-full h-12 py-2 px-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-palette-primary"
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
                  ref={messageRef}
                  id="message"
                  rows={3}
                  placeholder="Nhập nội dung liên hệ..."
                  required
                  className="w-full px-3 py-3 border-2 border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:border-palette-primary"
                />
              </div>
            </div>

            {errorMessage && (
              <span className="text-rose-600 block mt-3 text-sm">
                {errorMessage}
              </span>
            )}

            <div className="flex justify-end mt-6">
              <button
                type="submit"
                className="bg-[#1dbfaf] hover:bg-[#1dbfaf] text-white font-bold text-sm px-10 py-3 rounded-full shadow-lg transition duration-200"
              >
                Gửi đi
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
