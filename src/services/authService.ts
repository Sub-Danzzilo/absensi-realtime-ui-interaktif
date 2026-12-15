import type { Pengguna } from "@/types";
import { AKUN } from "@/data/seed";
import { S } from "@/constants/strings";

// AuthController: login(), buatSesiLogin(), arahkanSesuaiPeran()
export async function login(username: string, password: string): Promise<Pengguna> {
  await new Promise((r) => setTimeout(r, 250));
  if (!username.trim() || !password.trim()) throw new Error(S.errInputKosong);
  const akun = AKUN.find((a) => a.username === username.trim() && a.password === password);
  if (!akun) throw new Error(S.errKredensial);
  return akun.user;
}

export const rutePeran = (p: Pengguna) => (p.role === "dosen" ? "/d" : "/m");
