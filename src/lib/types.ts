export type ArticleSection = "lab" | "ai" | "wiki";
export type ArticleStatus = "draft" | "pending" | "published" | "rejected";
export type UserRole = "admin" | "moderator" | "contributor";

export interface UserRecord {
  id: number;
  username: string;
  display_name: string;
  email: string;
  role: UserRole;
  bio: string;
  created_at: string;
}

export interface LabSpecRow {
  label: string;
  value: string;
}

export interface LabLogEntry {
  milestone: string;
  note: string;
}

export interface ArticleMeta {
  // Tech Lab fields
  productName?: string;
  priceRange?: string;
  scoreOverall?: number;
  scores?: {
    label: string;
    score: number;
  }[];
  goodFor?: string;
  skipIf?: string;
  specs?: LabSpecRow[];
  durabilityLogs?: LabLogEntry[];
  youtubeUrl?: string;
  dealUrl?: string;
  shopUrl?: string;
  sponsored?: boolean;
  sponsorNote?: string;
  // AI Blueprint fields
  difficulty?: "Cơ bản" | "Trung bình" | "Nâng cao";
  toolsUsed?: string[];
  downloadFilename?: string;
  downloadContent?: string;
  // Tech Wiki fields
  symptoms?: string;
  fixMinutes?: string;
}

export interface ArticleRecord {
  id: number;
  slug: string;
  section: ArticleSection;
  category: string;
  title: string;
  summary: string;
  content_html: string;
  cover_image: string;
  author_id: number | null;
  author_name: string;
  author_contact: string;
  status: ArticleStatus;
  review_note: string;
  tags: string[];
  meta: ArticleMeta;
  featured: boolean;
  views: number;
  helpful_votes: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface ArticleCommentRecord {
  id: number;
  article_id: number;
  article_title?: string;
  article_slug?: string;
  article_section?: ArticleSection;
  user_id: number | null;
  author_name: string;
  author_role: string;
  content: string;
  status: "approved" | "hidden";
  created_at: string;
}

export interface ArticleRevisionRecord {
  id: number;
  article_id: number;
  editor_name: string;
  title: string;
  created_at: string;
}

export interface ContributorStat {
  author_name: string;
  username: string | null;
  role: string;
  article_count: number;
  total_views: number;
  total_votes: number;
}

export interface SetupItemRecord {
  id: number;
  zone: string;
  name: string;
  role_desc: string;
  specs_summary: string;
  price_label: string;
  deal_url: string;
  shop_url: string;
  note: string;
  sort_order: number;
}

export interface PartnerInquiryRecord {
  id: number;
  company_name: string;
  contact_name: string;
  email: string;
  budget_range: string;
  collaboration_type: string;
  message: string;
  status: "new" | "reviewed" | "replied";
  created_at: string;
}
