import { redirect } from "next/navigation";
import { getSessionUser, getUserRole } from "@/lib/domain/access";

export async function requireUser(redirectTo = "/login") {
  const user = await getSessionUser();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}

export async function requireCreator() {
  const user = await requireUser("/login?next=/creator/dashboard");
  const role = await getUserRole(user.id);

  if (role !== "creator" && role !== "admin") {
    redirect("/feed");
  }

  return user;
}
