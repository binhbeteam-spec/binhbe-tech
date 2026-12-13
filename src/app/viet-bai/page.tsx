import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { ArticleEditorStudio } from "@/components/ArticleEditorStudio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Soạn thảo & Đóng góp bài viết",
  description:
    "Trình soạn thảo trực quan kiểu Word Office để viết và đóng góp bài đánh giá gear, quy trình AI hoặc hướng dẫn sửa lỗi lên binhbe.tech.",
};

export default async function VietBaiPage() {
  const user = await getSessionUser();
  return <ArticleEditorStudio user={user} />;
}
