import Database from "better-sqlite3";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SEED_ARTICLES, SEED_SETUP_ITEMS } from "./seed-data";
import { sanitizeRichHtml, slugifyVietnamese } from "./sanitize";
import type {
  ArticleCommentRecord,
  ArticleMeta,
  ArticleRecord,
  ArticleRevisionRecord,
  ArticleSection,
  ArticleStatus,
  ContributorStat,
  PartnerInquiryRecord,
  SetupItemRecord,
  UserRecord,
  UserRole,
} from "./types";

declare global {
  var __binhbeDb: Database.Database | undefined;
}

export function getDataDir(): string {
  const dir = process.env.BINHBE_DATA_DIR?.trim() || path.join(process.cwd(), "data");
  return path.resolve(/*turbopackIgnore: true*/ dir);
}

export function getUploadsDir(): string {
  const dir = path.join(getDataDir(), "uploads");
  if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
    fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
  }
  return dir;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hexHash] = stored.split(":");
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'contributor',
      bio TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      section TEXT NOT NULL CHECK(section IN ('lab', 'ai', 'wiki')),
      category TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      content_html TEXT NOT NULL,
      cover_image TEXT NOT NULL DEFAULT '',
      author_id INTEGER,
      author_name TEXT NOT NULL DEFAULT 'Bình Be',
      author_contact TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('draft', 'pending', 'published', 'rejected')),
      review_note TEXT NOT NULL DEFAULT '',
      tags_json TEXT NOT NULL DEFAULT '[]',
      meta_json TEXT NOT NULL DEFAULT '{}',
      featured INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      helpful_votes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      published_at TEXT,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_articles_section_status ON articles(section, status);
    CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);

    CREATE TABLE IF NOT EXISTS article_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      editor_name TEXT NOT NULL,
      title TEXT NOT NULL,
      content_html TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS article_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL DEFAULT 'guest',
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('approved', 'hidden')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_comments_article_status ON article_comments(article_id, status, created_at DESC);

    CREATE TABLE IF NOT EXISTS setup_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      zone TEXT NOT NULL,
      name TEXT NOT NULL,
      role_desc TEXT NOT NULL DEFAULT '',
      specs_summary TEXT NOT NULL DEFAULT '',
      price_label TEXT NOT NULL DEFAULT '',
      deal_url TEXT NOT NULL DEFAULT '',
      shop_url TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS partner_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      budget_range TEXT NOT NULL DEFAULT '',
      collaboration_type TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'reviewed', 'replied')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Migration an toàn cho DB production đã tồn tại từ bản v1
  const cols = db.prepare("PRAGMA table_info(articles)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "helpful_votes")) {
    db.exec("ALTER TABLE articles ADD COLUMN helpful_votes INTEGER NOT NULL DEFAULT 0");
  }
}

function ensureSeedData(db: Database.Database): void {
  const userCount = (db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c;
  let adminId: number | null = null;

  if (userCount === 0) {
    const adminUsername = process.env.ADMIN_USERNAME?.trim() || "binhbe";
    const adminPassword = process.env.ADMIN_PASSWORD?.trim() || "BinhBeTech@2026!Local";
    const adminDisplay = process.env.ADMIN_DISPLAY_NAME?.trim() || "Bình Be";

    const info = db
      .prepare(
        `INSERT INTO users (username, display_name, email, password_hash, role, bio)
         VALUES (?, ?, ?, ?, 'admin', ?)`
      )
      .run(
        adminUsername,
        adminDisplay,
        "contact@binhbe.tech",
        hashPassword(adminPassword),
        "Sáng lập binhbe.tech & HND Gaming Center. Chia sẻ công cụ miễn phí, đánh giá gear thực tế và quy trình AI/VPS."
      );
    adminId = Number(info.lastInsertRowid);
  } else {
    const adminRow = db
      .prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1")
      .get() as { id: number } | undefined;
    adminId = adminRow?.id ?? null;
  }

  // Bổ sung an toàn bất kỳ bài chuẩn nào chưa tồn tại theo slug (không đè bài đã sửa)
  const insertMissingArticle = db.prepare(`
    INSERT OR IGNORE INTO articles (
      slug, section, category, title, summary, content_html, cover_image,
      author_id, author_name, status, tags_json, meta_json, featured, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, '', ?, 'Bình Be', 'published', ?, ?, ?, datetime('now'))
  `);

  const txArticles = db.transaction(() => {
    for (const item of SEED_ARTICLES) {
      insertMissingArticle.run(
        item.slug,
        item.section,
        item.category,
        item.title,
        item.summary,
        sanitizeRichHtml(item.content_html),
        adminId,
        JSON.stringify(item.tags),
        JSON.stringify(item.meta),
        item.featured ? 1 : 0
      );
    }
  });
  txArticles();

  const setupCount = (db.prepare("SELECT COUNT(*) AS c FROM setup_items").get() as { c: number }).c;
  if (setupCount === 0) {
    const insertSetup = db.prepare(`
      INSERT INTO setup_items (
        zone, name, role_desc, specs_summary, price_label, deal_url, shop_url, note, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction(() => {
      for (const item of SEED_SETUP_ITEMS) {
        insertSetup.run(
          item.zone,
          item.name,
          item.role_desc,
          item.specs_summary,
          item.price_label,
          item.deal_url,
          item.shop_url,
          item.note,
          item.sort_order
        );
      }
    });
    tx();
  }
}

export function getDb(): Database.Database {
  if (globalThis.__binhbeDb) return globalThis.__binhbeDb;

  const dataDir = getDataDir();
  if (!fs.existsSync(/*turbopackIgnore: true*/ dataDir)) {
    fs.mkdirSync(/*turbopackIgnore: true*/ dataDir, { recursive: true });
  }
  getUploadsDir();

  const dbPath = path.join(dataDir, "binhbe.db");
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  initSchema(db);
  ensureSeedData(db);

  globalThis.__binhbeDb = db;
  return db;
}

interface RawArticleRow {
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
  tags_json: string;
  meta_json: string;
  featured: number;
  views: number;
  helpful_votes: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

function parseArticleRow(row: RawArticleRow): ArticleRecord {
  let tags: string[] = [];
  let meta: ArticleMeta = {};
  try {
    const parsedTags = JSON.parse(row.tags_json);
    if (Array.isArray(parsedTags)) tags = parsedTags.map(String);
  } catch {
    tags = [];
  }
  try {
    const parsedMeta = JSON.parse(row.meta_json);
    if (parsedMeta && typeof parsedMeta === "object") meta = parsedMeta as ArticleMeta;
  } catch {
    meta = {};
  }

  return {
    id: row.id,
    slug: row.slug,
    section: row.section,
    category: row.category,
    title: row.title,
    summary: row.summary,
    content_html: row.content_html,
    cover_image: row.cover_image,
    author_id: row.author_id,
    author_name: row.author_name,
    author_contact: row.author_contact,
    status: row.status,
    review_note: row.review_note,
    tags,
    meta,
    featured: row.featured === 1,
    views: row.views,
    helpful_votes: row.helpful_votes ?? 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
    published_at: row.published_at,
  };
}

export function listArticles(options?: {
  section?: ArticleSection;
  status?: ArticleStatus | "all";
  category?: string;
  search?: string;
  authorId?: number;
  featuredOnly?: boolean;
  limit?: number;
}): ArticleRecord[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options?.section) {
    conditions.push("section = ?");
    params.push(options.section);
  }
  if (options?.status && options.status !== "all") {
    conditions.push("status = ?");
    params.push(options.status);
  } else if (!options?.status) {
    conditions.push("status = 'published'");
  }
  if (options?.category && options.category !== "tat-ca") {
    conditions.push("category = ?");
    params.push(options.category);
  }
  if (options?.authorId !== undefined) {
    conditions.push("author_id = ?");
    params.push(options.authorId);
  }
  if (options?.featuredOnly) {
    conditions.push("featured = 1");
  }
  if (options?.search?.trim()) {
    const q = `%${options.search.trim()}%`;
    conditions.push("(title LIKE ? OR summary LIKE ? OR tags_json LIKE ? OR category LIKE ?)");
    params.push(q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const limitClause = options?.limit ? `LIMIT ${Math.max(1, Math.min(200, options.limit))}` : "";

  const rows = db
    .prepare(
      `SELECT * FROM articles ${whereClause}
       ORDER BY featured DESC, COALESCE(published_at, updated_at) DESC, id DESC ${limitClause}`
    )
    .all(...params) as RawArticleRow[];

  return rows.map(parseArticleRow);
}

export function getRelatedArticles(
  excludeId: number,
  section: ArticleSection,
  limit = 3
): ArticleRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM articles
       WHERE status = 'published' AND id != ?
       ORDER BY CASE WHEN section = ? THEN 0 ELSE 1 END, featured DESC, views DESC, id DESC
       LIMIT ?`
    )
    .all(excludeId, section, limit) as RawArticleRow[];
  return rows.map(parseArticleRow);
}

export function getArticleBySlug(slug: string): ArticleRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as
    | RawArticleRow
    | undefined;
  return row ? parseArticleRow(row) : null;
}

export function getArticleById(id: number): ArticleRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM articles WHERE id = ?").get(id) as
    | RawArticleRow
    | undefined;
  return row ? parseArticleRow(row) : null;
}

export function ensureUniqueSlug(baseTitle: string, excludeId?: number): string {
  const db = getDb();
  const base = slugifyVietnamese(baseTitle);
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = excludeId
      ? (db
          .prepare("SELECT id FROM articles WHERE slug = ? AND id != ?")
          .get(candidate, excludeId) as { id: number } | undefined)
      : (db.prepare("SELECT id FROM articles WHERE slug = ?").get(candidate) as
          | { id: number }
          | undefined);
    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export function createArticle(input: {
  section: ArticleSection;
  category: string;
  title: string;
  summary: string;
  content_html: string;
  cover_image?: string;
  author_id: number | null;
  author_name: string;
  author_contact?: string;
  status: ArticleStatus;
  tags: string[];
  meta: ArticleMeta;
  featured?: boolean;
}): ArticleRecord {
  const db = getDb();
  const slug = ensureUniqueSlug(input.title);
  const cleanHtml = sanitizeRichHtml(input.content_html);
  const publishedAt = input.status === "published" ? new Date().toISOString() : null;

  const result = db
    .prepare(
      `INSERT INTO articles (
        slug, section, category, title, summary, content_html, cover_image,
        author_id, author_name, author_contact, status, tags_json, meta_json,
        featured, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      input.section,
      input.category.trim(),
      input.title.trim(),
      input.summary.trim(),
      cleanHtml,
      (input.cover_image || "").trim(),
      input.author_id,
      input.author_name.trim(),
      (input.author_contact || "").trim(),
      input.status,
      JSON.stringify(input.tags),
      JSON.stringify(input.meta || {}),
      input.featured ? 1 : 0,
      publishedAt
    );

  const createdId = Number(result.lastInsertRowid);
  db.prepare(
    `INSERT INTO article_revisions (article_id, editor_name, title, content_html)
     VALUES (?, ?, ?, ?)`
  ).run(createdId, input.author_name.trim(), input.title.trim(), cleanHtml);

  return getArticleById(createdId)!;
}

export function updateArticle(
  id: number,
  input: {
    section?: ArticleSection;
    category?: string;
    title?: string;
    summary?: string;
    content_html?: string;
    cover_image?: string;
    author_name?: string;
    status?: ArticleStatus;
    review_note?: string;
    tags?: string[];
    meta?: ArticleMeta;
    featured?: boolean;
    editor_name?: string;
  }
): ArticleRecord | null {
  const existing = getArticleById(id);
  if (!existing) return null;

  const db = getDb();
  const nextTitle = input.title !== undefined ? input.title.trim() : existing.title;
  const nextHtml =
    input.content_html !== undefined ? sanitizeRichHtml(input.content_html) : existing.content_html;
  const nextStatus = input.status ?? existing.status;
  const nextPublishedAt =
    nextStatus === "published" && !existing.published_at
      ? new Date().toISOString()
      : existing.published_at;

  db.prepare(
    `UPDATE articles SET
      section = ?,
      category = ?,
      title = ?,
      summary = ?,
      content_html = ?,
      cover_image = ?,
      author_name = ?,
      status = ?,
      review_note = ?,
      tags_json = ?,
      meta_json = ?,
      featured = ?,
      published_at = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    input.section ?? existing.section,
    input.category !== undefined ? input.category.trim() : existing.category,
    nextTitle,
    input.summary !== undefined ? input.summary.trim() : existing.summary,
    nextHtml,
    input.cover_image !== undefined ? input.cover_image.trim() : existing.cover_image,
    input.author_name !== undefined ? input.author_name.trim() : existing.author_name,
    nextStatus,
    input.review_note !== undefined ? input.review_note.trim() : existing.review_note,
    JSON.stringify(input.tags ?? existing.tags),
    JSON.stringify(input.meta ?? existing.meta),
    input.featured !== undefined ? (input.featured ? 1 : 0) : existing.featured ? 1 : 0,
    nextPublishedAt,
    id
  );

  if (input.content_html !== undefined || input.title !== undefined) {
    db.prepare(
      `INSERT INTO article_revisions (article_id, editor_name, title, content_html)
       VALUES (?, ?, ?, ?)`
    ).run(id, input.editor_name || existing.author_name, nextTitle, nextHtml);
  }

  return getArticleById(id);
}

export function deleteArticle(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM articles WHERE id = ?").run(id);
  return res.changes > 0;
}

export function incrementArticleViews(id: number): void {
  const db = getDb();
  db.prepare("UPDATE articles SET views = views + 1 WHERE id = ?").run(id);
}

export function voteArticleHelpful(id: number): number | null {
  const db = getDb();
  const res = db
    .prepare("UPDATE articles SET helpful_votes = helpful_votes + 1 WHERE id = ? AND status = 'published'")
    .run(id);
  if (res.changes === 0) return null;
  const row = db.prepare("SELECT helpful_votes FROM articles WHERE id = ?").get(id) as
    | { helpful_votes: number }
    | undefined;
  return row?.helpful_votes ?? null;
}

export function listArticleRevisions(articleId: number): ArticleRevisionRecord[] {
  const db = getDb();
  return db
    .prepare(
      "SELECT id, article_id, editor_name, title, created_at FROM article_revisions WHERE article_id = ? ORDER BY id DESC LIMIT 15"
    )
    .all(articleId) as ArticleRevisionRecord[];
}

export function listArticleComments(
  articleId: number,
  includeHidden = false
): ArticleCommentRecord[] {
  const db = getDb();
  const where = includeHidden ? "WHERE article_id = ?" : "WHERE article_id = ? AND status = 'approved'";
  return db
    .prepare(
      `SELECT id, article_id, user_id, author_name, author_role, content, status, created_at
       FROM article_comments ${where}
       ORDER BY created_at DESC, id DESC
       LIMIT 100`
    )
    .all(articleId) as ArticleCommentRecord[];
}

export function listAllComments(limit = 100): ArticleCommentRecord[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT c.id, c.article_id, a.title AS article_title, a.slug AS article_slug, a.section AS article_section,
              c.user_id, c.author_name, c.author_role, c.content, c.status, c.created_at
       FROM article_comments c
       LEFT JOIN articles a ON a.id = c.article_id
       ORDER BY c.created_at DESC, c.id DESC
       LIMIT ?`
    )
    .all(limit) as ArticleCommentRecord[];
}

export function createArticleComment(input: {
  article_id: number;
  user_id: number | null;
  author_name: string;
  author_role: string;
  content: string;
}): ArticleCommentRecord {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO article_comments (article_id, user_id, author_name, author_role, content, status)
       VALUES (?, ?, ?, ?, ?, 'approved')`
    )
    .run(
      input.article_id,
      input.user_id,
      input.author_name.trim(),
      input.author_role,
      input.content.trim()
    );
  return db
    .prepare(
      "SELECT id, article_id, user_id, author_name, author_role, content, status, created_at FROM article_comments WHERE id = ?"
    )
    .get(Number(res.lastInsertRowid)) as ArticleCommentRecord;
}

export function updateCommentStatus(id: number, status: "approved" | "hidden"): boolean {
  const db = getDb();
  return db.prepare("UPDATE article_comments SET status = ? WHERE id = ?").run(status, id).changes > 0;
}

export function deleteArticleComment(id: number): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM article_comments WHERE id = ?").run(id).changes > 0;
}

export function listTopContributors(limit = 6): ContributorStat[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT
        a.author_name,
        u.username,
        COALESCE(u.role, 'contributor') AS role,
        COUNT(a.id) AS article_count,
        COALESCE(SUM(a.views), 0) AS total_views,
        COALESCE(SUM(a.helpful_votes), 0) AS total_votes
       FROM articles a
       LEFT JOIN users u ON u.id = a.author_id
       WHERE a.status = 'published'
       GROUP BY a.author_name, u.username, u.role
       ORDER BY article_count DESC, total_views DESC
       LIMIT ?`
    )
    .all(limit) as ContributorStat[];
}

export function searchAllContent(query: string): {
  articles: Pick<ArticleRecord, "id" | "slug" | "section" | "category" | "title" | "summary">[];
  setup: SetupItemRecord[];
} {
  const q = query.trim();
  const db = getDb();
  if (!q) {
    const recent = db
      .prepare(
        "SELECT id, slug, section, category, title, summary FROM articles WHERE status = 'published' ORDER BY featured DESC, views DESC LIMIT 8"
      )
      .all() as Pick<ArticleRecord, "id" | "slug" | "section" | "category" | "title" | "summary">[];
    return { articles: recent, setup: [] };
  }

  const like = `%${q}%`;
  const articles = db
    .prepare(
      `SELECT id, slug, section, category, title, summary
       FROM articles
       WHERE status = 'published'
         AND (title LIKE ? OR summary LIKE ? OR category LIKE ? OR tags_json LIKE ? OR content_html LIKE ?)
       ORDER BY CASE WHEN title LIKE ? THEN 0 ELSE 1 END, featured DESC, views DESC
       LIMIT 12`
    )
    .all(like, like, like, like, like, like) as Pick<
    ArticleRecord,
    "id" | "slug" | "section" | "category" | "title" | "summary"
  >[];

  const setup = db
    .prepare(
      `SELECT * FROM setup_items
       WHERE name LIKE ? OR role_desc LIKE ? OR specs_summary LIKE ? OR zone LIKE ?
       ORDER BY sort_order ASC
       LIMIT 6`
    )
    .all(like, like, like, like) as SetupItemRecord[];

  return { articles, setup };
}

export function changeUserPassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): { ok: boolean; error?: string } {
  if (newPassword.length < 6) {
    return { ok: false, error: "Mật khẩu mới cần tối thiểu 6 ký tự." };
  }
  const db = getDb();
  const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(userId) as
    | { password_hash: string }
    | undefined;
  if (!row) return { ok: false, error: "Không tìm thấy tài khoản." };
  if (!verifyPassword(currentPassword, row.password_hash)) {
    return { ok: false, error: "Mật khẩu hiện tại chưa chính xác." };
  }
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(newPassword), userId);
  return { ok: true };
}

export function listSetupItems(): SetupItemRecord[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM setup_items ORDER BY sort_order ASC, id ASC")
    .all() as SetupItemRecord[];
}

export function createSetupItem(item: Omit<SetupItemRecord, "id">): SetupItemRecord {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO setup_items (zone, name, role_desc, specs_summary, price_label, deal_url, shop_url, note, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      item.zone,
      item.name,
      item.role_desc,
      item.specs_summary,
      item.price_label,
      item.deal_url,
      item.shop_url,
      item.note,
      item.sort_order
    );
  return db
    .prepare("SELECT * FROM setup_items WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as SetupItemRecord;
}

export function deleteSetupItem(id: number): boolean {
  const db = getDb();
  return db.prepare("DELETE FROM setup_items WHERE id = ?").run(id).changes > 0;
}

export function createPartnerInquiry(input: {
  company_name: string;
  contact_name: string;
  email: string;
  budget_range: string;
  collaboration_type: string;
  message: string;
}): PartnerInquiryRecord {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO partner_inquiries (company_name, contact_name, email, budget_range, collaboration_type, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.company_name.trim(),
      input.contact_name.trim(),
      input.email.trim(),
      input.budget_range.trim(),
      input.collaboration_type.trim(),
      input.message.trim()
    );
  return db
    .prepare("SELECT * FROM partner_inquiries WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as PartnerInquiryRecord;
}

export function listPartnerInquiries(): PartnerInquiryRecord[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM partner_inquiries ORDER BY created_at DESC, id DESC")
    .all() as PartnerInquiryRecord[];
}

export function updatePartnerInquiryStatus(
  id: number,
  status: PartnerInquiryRecord["status"]
): boolean {
  const db = getDb();
  return db
    .prepare("UPDATE partner_inquiries SET status = ? WHERE id = ?")
    .run(status, id).changes > 0;
}

export function listUsers(): UserRecord[] {
  const db = getDb();
  return db
    .prepare("SELECT id, username, display_name, email, role, bio, created_at FROM users ORDER BY id ASC")
    .all() as UserRecord[];
}

export function updateUserRole(userId: number, role: UserRole): boolean {
  const db = getDb();
  return db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, userId).changes > 0;
}

export function getSiteStats(): {
  publishedTotal: number;
  pendingCount: number;
  labCount: number;
  aiCount: number;
  wikiCount: number;
  inquiryCount: number;
  totalViews: number;
  commentsCount: number;
  contributorsCount: number;
} {
  const db = getDb();
  const publishedTotal = (
    db.prepare("SELECT COUNT(*) AS c FROM articles WHERE status = 'published'").get() as { c: number }
  ).c;
  const pendingCount = (
    db.prepare("SELECT COUNT(*) AS c FROM articles WHERE status = 'pending'").get() as { c: number }
  ).c;
  const labCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM articles WHERE status = 'published' AND section = 'lab'")
      .get() as { c: number }
  ).c;
  const aiCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM articles WHERE status = 'published' AND section = 'ai'")
      .get() as { c: number }
  ).c;
  const wikiCount = (
    db
      .prepare("SELECT COUNT(*) AS c FROM articles WHERE status = 'published' AND section = 'wiki'")
      .get() as { c: number }
  ).c;
  const inquiryCount = (
    db.prepare("SELECT COUNT(*) AS c FROM partner_inquiries WHERE status = 'new'").get() as {
      c: number;
    }
  ).c;
  const totalViews = (
    db.prepare("SELECT COALESCE(SUM(views), 0) AS s FROM articles WHERE status = 'published'").get() as {
      s: number;
    }
  ).s;
  const commentsCount = (
    db.prepare("SELECT COUNT(*) AS c FROM article_comments WHERE status = 'approved'").get() as {
      c: number;
    }
  ).c;
  const contributorsCount = (
    db
      .prepare("SELECT COUNT(DISTINCT author_name) AS c FROM articles WHERE status = 'published'")
      .get() as { c: number }
  ).c;

  return {
    publishedTotal,
    pendingCount,
    labCount,
    aiCount,
    wikiCount,
    inquiryCount,
    totalViews,
    commentsCount,
    contributorsCount,
  };
}
