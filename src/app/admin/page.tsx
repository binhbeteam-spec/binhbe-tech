import { redirect } from "next/navigation";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { listArticles, listPartnerInquiries, listSetupItems, listUsers } from "@/lib/db";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/dang-nhap");
  }

  const articles = listArticles({ status: "all" });
  const inquiries = listPartnerInquiries();
  const setupItems = listSetupItems();
  const users = user.role === "admin" ? listUsers() : [];

  return (
    <AdminDashboardClient
      currentUser={user}
      initialArticles={articles}
      initialInquiries={inquiries}
      initialSetupItems={setupItems}
      initialUsers={users}
    />
  );
}
