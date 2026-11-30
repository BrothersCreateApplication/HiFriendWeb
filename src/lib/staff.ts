import "server-only";

// Tài khoản nhân viên trang quản trị (26/11/2026). Lưu trong kho cài đặt (mục "staff"), mật khẩu băm scrypt.
import type { Role } from "@/lib/admin-auth";
import { readDoc, writeDoc } from "@/lib/site-store";

export type StaffAccount = {
  id: string;
  name: string;
  email: string;
  role: Exclude<Role, "owner">;
  branch?: string; // chỉ dùng cho Quản lý chi nhánh
  passHash: string;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
};

/** Bản gửi xuống trình duyệt: không bao giờ kèm mật khẩu băm. */
export type StaffPublic = Omit<StaffAccount, "passHash">;
export const toPublic = ({ passHash: _passHash, ...rest }: StaffAccount): StaffPublic => rest; // eslint-disable-line @typescript-eslint/no-unused-vars

export async function listStaff(): Promise<StaffAccount[]> {
  return (await readDoc<StaffAccount[]>("staff")) ?? [];
}

export async function saveStaff(list: StaffAccount[]) {
  await writeDoc("staff", list);
}
