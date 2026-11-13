import { IoLocationOutline } from "react-icons/io5";

const ZaloOfficialCard = () => {
  return (
    <div className="min-h-screen bg-[#e9edf1] p-4 md:p-6">
      <div className="mx-auto max-w-[1140px] rounded-xl bg-white px-6 py-10 shadow-sm md:px-12 md:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_300px]">
          {/* LEFT CONTENT */}
          <div>
            {/* Header */}
            <div className="flex flex-wrap items-start gap-6">
              {/* Avatar */}
              <div className="flex h-[100px] w-[100px] shrink-0 flex-col items-center justify-center rounded-full bg-[#0866ff] text-white">
                <span className="text-[30px] font-bold tracking-tight">
                  Zalo
                </span>
                <span className="text-[9px]">Official Account</span>
              </div>

              {/* Account information */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold text-[#071c38] md:text-[30px]">
                    Zalo Official Account
                  </h1>

                  {/* <BadgeCheck
                    size={29}
                    className="fill-yellow-400 text-yellow-400"
                  /> */}
                </div>

                <p className="mt-2 text-[17px] text-[#183653]">BanMacBook</p>

                <button
                  type="button"
                  className="mt-4 flex h-[66px] w-full max-w-[310px] items-center justify-center gap-3 rounded-xl border-[5px] border-[#b5d0ff] bg-[#0866ff] text-lg font-semibold text-white transition hover:bg-blue-700"
                >
                  Nhắn tin
                </button>
              </div>
            </div>

            {/* Detail information */}
            <div className="mt-11">
              <h2 className="mb-5 text-2xl font-medium text-[#071c38]">
                Thông tin chi tiết
              </h2>

              {/* Address */}
              <div className="flex items-start gap-4">
                <IoLocationOutline
                  size={24}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-slate-500"
                />

                {/* <MapPin
                  size={24}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-slate-500"
                /> */}

                <p className="text-[18px] leading-7 text-[#34516f]">
                  Số 8, 355/82 Xuân Đỉnh,Quận Bắc Từ Liêm, Thành phố Hà Nội
                </p>
              </div>
              {/* Working hours */}
              <div className="mt-3 flex items-center gap-4">
                {/* <Clock3
                  size={24}
                  strokeWidth={1.5}
                  className="shrink-0 text-slate-500"
                /> */}

                <p className="text-[18px] text-[#34516f]">
                  <span className="font-medium text-[#21c78b]">
                    Đang mở cửa
                  </span>
                  <span className="mx-1">•</span>
                  Đóng cửa lúc 18:00
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="mt-8 border-t border-slate-200 pt-7">
              <p className="text-[17px] leading-[30px] text-[#34516f]">
                Zalo Official Account (Zalo OA) là tài khoản chính thức của
                Doanh Nghiệp, Media và Cơ quan nhà nước với mục đích kết nối và
                mang lại giá trị với người dùng Zalo.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="flex h-[250px] w-[250px] items-center justify-center rounded-lg bg-white p-2 shadow-md">
              <img
                src="/images/zalo.jpg"
                alt="Zalo Official Account QR Code"
                className="h-full w-full object-contain"
              />
            </div>

            <p className="mt-3 max-w-[260px] text-center text-[15px] leading-6 text-[#34516f]">
              Mở Zalo, bấm quét QR để quét và xem trên điện thoại
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZaloOfficialCard;
