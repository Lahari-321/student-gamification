import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth/auth";
import { ROLE_DEFAULT_PATH } from "@/lib/auth/route-config";
export default async function AuthRedirectPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword) redirect("/change-password");

  redirect(ROLE_DEFAULT_PATH[user.role]);
}
