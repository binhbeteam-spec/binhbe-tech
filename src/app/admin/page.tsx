import { redirect } from "next/navigation";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import {
  getSiteStats,
  listAllComments,
  listArticles,
  listPartnerInquiries,
  listSetupItems,
  listUsers,
} from "@/lib/db";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/dang-nhap");
  }

  const articles = listArticles({ status: "all" });
  const comments = listAllComments(100);
  const inquiries = listPartnerInquiries();
  const setupItems = listSetupItems();
  const users = user.role === "admin" ? listUsers() : [];
  const stats = getSiteStats();

  return (
    <AdminDashboardClient
      currentUser={user}
      initialArticles={articles}
      initialComments={comments}
      initialInquiries={inquiries}
      initialSetupItems={setupItems}
      initialUsers={users}
      stats={stats}
    />
  );
}
