import { notFound, redirect } from "next/navigation";
import { getSessionUser, isStaffRole } from "@/lib/auth";
import { getArticleById } from "@/lib/db";
import { ArticleEditorStudio } from "@/components/ArticleEditorStudio";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/dang-nhap");
  }

  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    notFound();
  }

  const article = getArticleById(numId);
  if (!article) {
    notFound();
  }

  const canEdit = isStaffRole(user.role) || article.author_id === user.id;
  if (!canEdit) {
    redirect("/tai-khoan");
  }

  return <ArticleEditorStudio user={user} initialArticle={article} />;
}
