import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, hashPassword, verifyPassword } from "./db";
import type { UserRecord, UserRole } from "./types";

export const SESSION_COOKIE_NAME = "binhbe_session";
const SESSION_DAYS = 14;

export async function createUserSession(userId: number): Promise<string> {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();

  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expiresAt
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DAYS * 86400,
  });

  return token;
}

export async function clearUserSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const db = getDb();
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<UserRecord | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = getDb();
    const row = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, u.email, u.role, u.bio, u.created_at, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ?`
      )
      .get(token) as (UserRecord & { expires_at: string }) | undefined;

    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
      return null;
    }

    return {
      id: row.id,
      username: row.username,
      display_name: row.display_name,
      email: row.email,
      role: row.role,
      bio: row.bio,
      created_at: row.created_at,
    };
  } catch {
    return null;
  }
}

export function isStaffRole(role: UserRole | undefined | null): boolean {
  return role === "admin" || role === "moderator";
}

export function authenticateUser(username: string, password: string): UserRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, username, display_name, email, password_hash, role, bio, created_at FROM users WHERE username = ?"
    )
    .get(username.trim().toLowerCase()) as
    | (UserRecord & { password_hash: string })
    | undefined;

  if (!row) return null;
  if (!verifyPassword(password, row.password_hash)) return null;

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    email: row.email,
    role: row.role,
    bio: row.bio,
    created_at: row.created_at,
  };
}

export function registerContributor(input: {
  username: string;
  display_name: string;
  email?: string;
  password: string;
}): { user?: UserRecord; error?: string } {
  const cleanUsername = input.username.trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,30}$/.test(cleanUsername)) {
    return {
      error: "Tên đăng nhập chỉ dùng chữ thường, số, dấu chấm hoặc gạch dưới (3–30 ký tự).",
    };
  }
  if (input.password.length < 6) {
    return { error: "Mật khẩu cần tối thiểu 6 ký tự." };
  }
  if (input.display_name.trim().length < 2) {
    return { error: "Tên hiển thị cần tối thiểu 2 ký tự." };
  }

  const db = getDb();
  const exists = db.prepare("SELECT id FROM users WHERE username = ?").get(cleanUsername);
  if (exists) {
    return { error: "Tên đăng nhập này đã có người sử dụng." };
  }

  const info = db
    .prepare(
      `INSERT INTO users (username, display_name, email, password_hash, role)
       VALUES (?, ?, ?, ?, 'contributor')`
    )
    .run(
      cleanUsername,
      input.display_name.trim(),
      (input.email || "").trim(),
      hashPassword(input.password)
    );

  const user = db
    .prepare("SELECT id, username, display_name, email, role, bio, created_at FROM users WHERE id = ?")
    .get(Number(info.lastInsertRowid)) as UserRecord;

  return { user };
}
