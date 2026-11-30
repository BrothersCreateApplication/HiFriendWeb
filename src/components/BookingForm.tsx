"use client";

import { useState } from "react";
import { submitLead } from "@/lib/leads-client";

interface BookingFormProps {
  zones: { zone: string; price: string }[];
  storeName: string;
}

interface FormData {
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  zone: string;
  machines: number;
  notes: string;
}

const initialForm: FormData = {
  name: "",
  phone: "",
  email: "",
  date: "",
  time: "",
  zone: "",
  machines: 1,
  notes: "",
};

export default function BookingForm({ zones, storeName }: BookingFormProps) {
  const [form, setForm] = useState<FormData>(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const validate = (): boolean => {
    const errs: Partial<FormData> = {};
    if (!form.name.trim()) errs.name = "Vui lòng nhập họ tên";
    if (!form.phone.trim()) errs.phone = "Vui lòng nhập số điện thoại";
    else if (!/^(0|\+84)\d{9,10}$/.test(form.phone.replace(/\s/g, "")))
      errs.phone = "Số điện thoại không hợp lệ";
    if (!form.date) errs.date = "Vui lòng chọn ngày";
    if (!form.time) errs.time = "Vui lòng chọn giờ";
    if (!form.zone) errs.zone = "Vui lòng chọn khu vực";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sentName, setSentName] = useState({ name: "", phone: "" });

  // 26/11/2026: lưu vào kho "Data đặt chỗ chơi game" trên server (trước đây chỉ lưu localStorage của khách)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate() || sending) return;
    setSending(true);
    setSendError("");
    const website = (new FormData(e.currentTarget).get("website") as string) || "";
    const err = await submitLead({
      kind: "booking",
      form: "Đặt chỗ",
      name: form.name,
      phone: form.phone,
      email: form.email,
      branch: storeName,
      zone: form.zone,
      machines: form.machines,
      visit_date: form.date,
      visit_time: form.time,
      message: form.notes,
      website,
    });
    setSending(false);
    if (err) {
      setSendError(err);
      return;
    }
    setSentName({ name: form.name, phone: form.phone });
    setSubmitted(true);
    setForm(initialForm);
  };

  const update = (field: keyof FormData, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  if (submitted) {
    return (
      <div className="py-6 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h3 className="font-druk-wide text-[18px] text-black font-bold uppercase tracking-[0.02em]">
          Đặt máy thành công!
        </h3>
        <p className="font-suisse text-[15px] text-black/60 mt-3 max-w-md mx-auto">
          Cảm ơn {sentName.name} đã đặt máy tại {storeName}. Chúng tôi sẽ liên hệ
          xác nhận trong vòng 15 phút qua số điện thoại {sentName.phone}.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="font-druk-wide mt-6 bg-black text-white text-[13px] tracking-[0.15em] px-6 py-3 hover:bg-black/80 transition-all uppercase"
        >
          Đặt máy khác
        </button>
      </div>
    );
  }

  // Set min date to today
  const today = new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={handleSubmit}>
      <h3 className="font-druk-wide text-[18px] md:text-[22px] text-black font-medium uppercase tracking-[0.02em]">
        Đặt máy trực tuyến
      </h3>
      <p className="font-suisse text-[15px] text-black/60 mt-2">
        Điền thông tin để đặt máy tại {storeName}. Chúng tôi sẽ xác nhận lại với bạn.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
        {/* Name */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            HỌ VÀ TÊN <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className={`w-full bg-white border ${
              errors.name ? "border-red-400" : "border-neutral-300"
            } px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors font-suisse`}
            placeholder="Nguyễn Văn A"
          />
          {errors.name && (
            <p className="text-red-500 text-[11px] mt-1">{errors.name}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            SỐ ĐIỆN THOẠI <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={`w-full bg-white border ${
              errors.phone ? "border-red-400" : "border-neutral-300"
            } px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors font-suisse`}
            placeholder="0934.06.00.99"
          />
          {errors.phone && (
            <p className="text-red-500 text-[11px] mt-1">{errors.phone}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            EMAIL
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className="w-full bg-white border border-neutral-300 px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors font-suisse"
            placeholder="email@example.com"
          />
        </div>

        {/* Zone */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            KHU VỰC <span className="text-red-500">*</span>
          </label>
          <select
            value={form.zone}
            onChange={(e) => update("zone", e.target.value)}
            className={`w-full bg-white border ${
              errors.zone ? "border-red-400" : "border-neutral-300"
            } px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors font-suisse`}
          >
            <option value="">-- Chọn khu vực --</option>
            {zones.map((z) => (
              <option key={z.zone} value={z.zone}>
                {z.zone} ({z.price}/giờ)
              </option>
            ))}
          </select>
          {errors.zone && (
            <p className="text-red-500 text-[11px] mt-1">{errors.zone}</p>
          )}
        </div>

        {/* Date */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            NGÀY <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={form.date}
            min={today}
            onChange={(e) => update("date", e.target.value)}
            className={`w-full bg-white border ${
              errors.date ? "border-red-400" : "border-neutral-300"
            } px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors font-suisse`}
          />
          {errors.date && (
            <p className="text-red-500 text-[11px] mt-1">{errors.date}</p>
          )}
        </div>

        {/* Time */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            GIỜ <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            value={form.time}
            onChange={(e) => update("time", e.target.value)}
            className={`w-full bg-white border ${
              errors.time ? "border-red-400" : "border-neutral-300"
            } px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors font-suisse`}
          />
          {errors.time && (
            <p className="text-red-500 text-[11px] mt-1">{errors.time}</p>
          )}
        </div>

        {/* Machines */}
        <div>
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            SỐ LƯỢNG MÁY
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => update("machines", Math.max(1, form.machines - 1))}
              className="w-9 h-9 bg-white border border-neutral-300 flex items-center justify-center hover:bg-neutral-100 transition-colors text-black font-bold"
            >
              −
            </button>
            <span className="font-suisse text-[17px] text-black font-bold min-w-[30px] text-center">
              {form.machines}
            </span>
            <button
              type="button"
              onClick={() => update("machines", Math.min(20, form.machines + 1))}
              className="w-9 h-9 bg-white border border-neutral-300 flex items-center justify-center hover:bg-neutral-100 transition-colors text-black font-bold"
            >
              +
            </button>
          </div>
        </div>

        {/* Notes - full width */}
        <div className="md:col-span-2">
          <label className="font-druk-wide text-[11px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">
            GHI CHÚ
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            className="w-full bg-white border border-neutral-300 px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors resize-none font-suisse"
            placeholder="Yêu cầu đặc biệt (nếu có)..."
          />
        </div>
      </div>

      {/* Bẫy bot: ô ẩn, người thật không thấy và không điền */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {sendError && (
        <p role="alert" className="font-suisse text-[13px] text-red-600 mt-5">{sendError}</p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="font-druk-wide w-full bg-[#23c3f3] text-white text-[15px] tracking-[0.15em] px-8 py-3.5 hover:bg-black transition-colors duration-200 uppercase mt-6 disabled:opacity-60"
      >
        {sending ? "ĐANG GỬI..." : "ĐẶT MÁY NGAY"}
      </button>

      <p className="font-suisse text-[11px] text-black/40 mt-3 text-center">
        Chúng tôi sẽ liên hệ xác nhận trong vòng 15 phút
      </p>
    </form>
  );
}
