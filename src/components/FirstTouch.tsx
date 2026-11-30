"use client";
// Ghi nhận trang đầu tiên khách vào web và nguồn quảng cáo (utm) để gắn vào data khách khi họ gửi form.
import { useEffect } from "react";
import { rememberFirstTouch } from "@/lib/leads-client";

export default function FirstTouch() {
  useEffect(() => {
    rememberFirstTouch();
  }, []);
  return null;
}
