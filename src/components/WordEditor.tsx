"use client";

import React, { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyleKit } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import { Placeholder, CharacterCount } from "@tiptap/extensions";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  CheckSquare,
  Code,
  FileText,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minus,
  Palette,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Subscript as SubIcon,
  Superscript as SupIcon,
  Table as TableIcon,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
  Video as YoutubeIcon,
} from "lucide-react";

interface WordEditorProps {
  initialHtml: string;
  onChangeHtml: (html: string) => void;
  placeholder?: string;
}

const TEXT_COLORS = [
  { label: "Mặc định", value: "" },
  { label: "Đen đậm", value: "#111827" },
  { label: "Xanh kỹ thuật", value: "#0f4c81" },
  { label: "Đỏ cảnh báo", value: "#b91c1c" },
  { label: "Xanh đạt chuẩn", value: "#15803d" },
  { label: "Vàng nâu", value: "#b45309" },
  { label: "Xám ghi", value: "#4b5563" },
];

const HIGHLIGHT_COLORS = [
  { label: "Bỏ tô nền", value: "" },
  { label: "Vàng nhạt", value: "#fef08a" },
  { label: "Xanh dương nhạt", value: "#dbeafe" },
  { label: "Xanh lá nhạt", value: "#dcfce7" },
  { label: "Đỏ hồng nhạt", value: "#fee2e2" },
];

const FONT_SIZES = ["14px", "15px", "16px", "18px", "20px", "24px", "28px"];

export function WordEditor({
  initialHtml,
  onChangeHtml,
  placeholder = "Bắt đầu soạn thảo nội dung bài viết tại đây (hỗ trợ dán trực tiếp từ Word, chèn bảng, ảnh, video YouTube)...",
}: WordEditorProps) {
  const [pageMode, setPageMode] = useState<"a4" | "wide">("a4");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [youtubeDialogOpen, setYoutubeDialogOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [imageUrlDialogOpen, setImageUrlDialogOpen] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: {
            rel: "noopener noreferrer nofollow",
          },
        },
        heading: {
          levels: [1, 2, 3],
        },
      }),
      TextStyleKit,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Highlight.configure({
        multicolor: true,
      }),
      TableKit.configure({
        table: {
          resizable: true,
        },
      }),
      Image.configure({
        allowBase64: false,
      }),
      Youtube.configure({
        controls: true,
        nocookie: true,
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Subscript,
      Superscript,
      Placeholder.configure({
        placeholder,
      }),
      CharacterCount,
    ],
    content: initialHtml,
    onUpdate: ({ editor: ed }) => {
      onChangeHtml(ed.getHTML());
    },
  });

  if (!editor) {
    return (
      <div
        className="rounded-lg border p-6 text-sm"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
          color: "var(--text-muted)",
        }}
      >
        Đang khởi tạo trình soạn thảo văn bản...
      </div>
    );
  }

  const currentHeadingValue = editor.isActive("heading", { level: 1 })
    ? "h1"
    : editor.isActive("heading", { level: 2 })
      ? "h2"
      : editor.isActive("heading", { level: 3 })
        ? "h3"
        : editor.isActive("codeBlock")
          ? "code"
          : "p";

  const handleHeadingChange = (val: string) => {
    if (val === "p") editor.chain().focus().setParagraph().run();
    else if (val === "h1") editor.chain().focus().toggleHeading({ level: 1 }).run();
    else if (val === "h2") editor.chain().focus().toggleHeading({ level: 2 }).run();
    else if (val === "h3") editor.chain().focus().toggleHeading({ level: 3 }).run();
    else if (val === "code") editor.chain().focus().toggleCodeBlock().run();
  };

  const handleUploadImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error || "Không thể tải ảnh lên.");
        return;
      }
      editor.chain().focus().setImage({ src: data.url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
    } catch {
      setUploadError("Lỗi kết nối khi tải ảnh lên.");
    } finally {
      setUploadingImage(false);
    }
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = linkUrl.trim();
    if (!trimmed || trimmed === "https://") {
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
    }
    setLinkDialogOpen(false);
  };

  const applyImageUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = imageUrlInput.trim();
    if (trimmed) {
      editor.chain().focus().setImage({ src: trimmed, alt: "Ảnh minh họa" }).run();
    }
    setImageUrlInput("");
    setImageUrlDialogOpen(false);
  };

  const applyYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = youtubeUrl.trim();
    if (trimmed) {
      editor.commands.setYoutubeVideo({ src: trimmed, width: 640, height: 360 });
    }
    setYoutubeUrl("");
    setYoutubeDialogOpen(false);
  };

  const inTable = editor.isActive("table");
  const wordsCount = editor.storage.characterCount.words();
  const charsCount = editor.storage.characterCount.characters();

  const btnBase =
    "inline-flex h-8 min-w-8 items-center justify-center rounded px-2 text-xs font-medium transition-colors border border-transparent";

  const activeStyle = (active: boolean): React.CSSProperties =>
    active
      ? {
          backgroundColor: "var(--brand-tint)",
          color: "var(--brand-primary)",
          borderColor: "var(--brand-primary)",
        }
      : {
          color: "var(--text-main)",
        };

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{
        borderColor: "var(--border-strong)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      {/* Thanh Ribbon kiểu Word Office */}
      <div
        className="sticky top-14 z-20 border-b px-3 py-2 space-y-2"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-line)",
        }}
      >
        <div className="flex flex-wrap items-center gap-1">
          {/* Nhóm Hoàn tác */}
          <div className="flex items-center gap-0.5 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              title="Hoàn tác (Ctrl+Z)"
              aria-label="Hoàn tác"
              className={`${btnBase} disabled:opacity-35`}
              style={{ color: "var(--text-main)" }}
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              title="Làm lại (Ctrl+Y)"
              aria-label="Làm lại"
              className={`${btnBase} disabled:opacity-35`}
              style={{ color: "var(--text-main)" }}
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Nhóm Kiểu đoạn & Cỡ chữ */}
          <div className="flex items-center gap-1.5 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <select
              aria-label="Kiểu đoạn văn"
              value={currentHeadingValue}
              onChange={(e) => handleHeadingChange(e.target.value)}
              className="h-8 rounded border px-2 text-xs font-medium"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-line)",
                color: "var(--text-main)",
              }}
            >
              <option value="p">Văn bản thường</option>
              <option value="h1">Tiêu đề lớn (H1)</option>
              <option value="h2">Tiêu đề mục (H2)</option>
              <option value="h3">Tiêu đề phụ (H3)</option>
              <option value="code">Khối mã lệnh</option>
            </select>

            <select
              aria-label="Cỡ chữ"
              value={(editor.getAttributes("textStyle").fontSize as string) || ""}
              onChange={(e) => {
                if (!e.target.value) editor.chain().focus().unsetFontSize().run();
                else editor.chain().focus().setFontSize(e.target.value).run();
              }}
              className="h-8 rounded border px-1.5 text-xs font-mono"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-line)",
                color: "var(--text-main)",
              }}
            >
              <option value="">Cỡ mặc định</option>
              {FONT_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </div>

          {/* Nhóm Định dạng chữ */}
          <div className="flex items-center gap-0.5 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="In đậm (Ctrl+B)"
              aria-label="In đậm"
              className={btnBase}
              style={activeStyle(editor.isActive("bold"))}
            >
              <Bold className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="In nghiêng (Ctrl+I)"
              aria-label="In nghiêng"
              className={btnBase}
              style={activeStyle(editor.isActive("italic"))}
            >
              <Italic className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              title="Gạch chân (Ctrl+U)"
              aria-label="Gạch chân"
              className={btnBase}
              style={activeStyle(editor.isActive("underline"))}
            >
              <UnderlineIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              title="Gạch ngang chữ"
              aria-label="Gạch ngang chữ"
              className={btnBase}
              style={activeStyle(editor.isActive("strike"))}
            >
              <Strikethrough className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleSubscript().run()}
              title="Chỉ số dưới"
              aria-label="Chỉ số dưới"
              className={btnBase}
              style={activeStyle(editor.isActive("subscript"))}
            >
              <SubIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleSuperscript().run()}
              title="Chỉ số trên"
              aria-label="Chỉ số trên"
              className={btnBase}
              style={activeStyle(editor.isActive("superscript"))}
            >
              <SupIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              title="Đoạn mã nội dòng"
              aria-label="Đoạn mã nội dòng"
              className={btnBase}
              style={activeStyle(editor.isActive("code"))}
            >
              <Code className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Nhóm Màu chữ & Tô nền */}
          <div className="flex items-center gap-1 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <label className="inline-flex items-center gap-1 text-xs" title="Màu chữ">
              <Palette className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              <select
                aria-label="Chọn màu chữ"
                value={(editor.getAttributes("textStyle").color as string) || ""}
                onChange={(e) => {
                  if (!e.target.value) editor.chain().focus().unsetColor().run();
                  else editor.chain().focus().setColor(e.target.value).run();
                }}
                className="h-8 rounded border px-1.5 text-xs"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-line)",
                  color: "var(--text-main)",
                }}
              >
                {TEXT_COLORS.map((c) => (
                  <option key={c.label} value={c.value}>
                    Chữ: {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex items-center gap-1 text-xs" title="Tô nền chữ">
              <Highlighter className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              <select
                aria-label="Chọn màu tô nền"
                value={(editor.getAttributes("highlight").color as string) || ""}
                onChange={(e) => {
                  if (!e.target.value) editor.chain().focus().unsetHighlight().run();
                  else editor.chain().focus().setHighlight({ color: e.target.value }).run();
                }}
                className="h-8 rounded border px-1.5 text-xs"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-line)",
                  color: "var(--text-main)",
                }}
              >
                {HIGHLIGHT_COLORS.map((c) => (
                  <option key={c.label} value={c.value}>
                    Nền: {c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Nhóm Căn lề */}
          <div className="flex items-center gap-0.5 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
              title="Căn trái"
              aria-label="Căn trái"
              className={btnBase}
              style={activeStyle(editor.isActive({ textAlign: "left" }))}
            >
              <AlignLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("center").run()}
              title="Căn giữa"
              aria-label="Căn giữa"
              className={btnBase}
              style={activeStyle(editor.isActive({ textAlign: "center" }))}
            >
              <AlignCenter className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
              title="Căn phải"
              aria-label="Căn phải"
              className={btnBase}
              style={activeStyle(editor.isActive({ textAlign: "right" }))}
            >
              <AlignRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("justify").run()}
              title="Căn đều hai bên"
              aria-label="Căn đều hai bên"
              className={btnBase}
              style={activeStyle(editor.isActive({ textAlign: "justify" }))}
            >
              <AlignJustify className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Nhóm Danh sách */}
          <div className="flex items-center gap-0.5 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="Danh sách gạch đầu dòng"
              aria-label="Danh sách gạch đầu dòng"
              className={btnBase}
              style={activeStyle(editor.isActive("bulletList"))}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              title="Danh sách đánh số"
              aria-label="Danh sách đánh số"
              className={btnBase}
              style={activeStyle(editor.isActive("orderedList"))}
            >
              <ListOrdered className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleTaskList().run()}
              title="Danh sách đánh dấu (Checklist)"
              aria-label="Danh sách đánh dấu"
              className={btnBase}
              style={activeStyle(editor.isActive("taskList"))}
            >
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Nhóm Chèn đối tượng */}
          <div className="flex flex-wrap items-center gap-1 pr-2 mr-1 border-r" style={{ borderColor: "var(--border-line)" }}>
            <button
              type="button"
              onClick={() =>
                editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
              }
              title="Chèn bảng thông số"
              className={btnBase}
              style={activeStyle(inTable)}
            >
              <TableIcon className="h-4 w-4 mr-1" aria-hidden="true" />
              <span>Bảng</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleUploadImageFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              title="Tải ảnh từ máy tính"
              className={btnBase}
              style={{ color: "var(--text-main)" }}
            >
              <ImagePlus className="h-4 w-4 mr-1" aria-hidden="true" />
              <span>{uploadingImage ? "Đang tải..." : "Tải ảnh"}</span>
            </button>

            <button
              type="button"
              onClick={() => setImageUrlDialogOpen((v) => !v)}
              title="Chèn ảnh bằng đường dẫn URL"
              className={btnBase}
              style={activeStyle(imageUrlDialogOpen)}
            >
              <span>Link ảnh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLinkUrl((editor.getAttributes("link").href as string) || "https://");
                setLinkDialogOpen((v) => !v);
              }}
              title="Chèn hoặc sửa liên kết"
              className={btnBase}
              style={activeStyle(editor.isActive("link") || linkDialogOpen)}
            >
              <Link2 className="h-4 w-4 mr-1" aria-hidden="true" />
              <span>Liên kết</span>
            </button>

            <button
              type="button"
              onClick={() => setYoutubeDialogOpen((v) => !v)}
              title="Nhúng video YouTube"
              className={btnBase}
              style={activeStyle(youtubeDialogOpen)}
            >
              <YoutubeIcon className="h-4 w-4 mr-1" aria-hidden="true" />
              <span>YouTube</span>
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="Khung trích dẫn / Lưu ý"
              aria-label="Khung trích dẫn"
              className={btnBase}
              style={activeStyle(editor.isActive("blockquote"))}
            >
              <Quote className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              title="Đường kẻ ngang phân cách"
              aria-label="Đường kẻ ngang"
              className={btnBase}
              style={{ color: "var(--text-main)" }}
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
              title="Xóa định dạng"
              aria-label="Xóa định dạng"
              className={btnBase}
              style={{ color: "var(--text-muted)" }}
            >
              <RemoveFormatting className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Chế độ hiển thị trang A4 / Tràn khung */}
          <div className="flex items-center gap-1 ml-auto">
            <button
              type="button"
              onClick={() => setPageMode((m) => (m === "a4" ? "wide" : "a4"))}
              className={btnBase}
              style={{
                borderColor: "var(--border-line)",
                color: "var(--text-main)",
              }}
              title="Chuyển đổi khung trang giấy A4 và tràn màn hình"
            >
              {pageMode === "a4" ? (
                <>
                  <Maximize2 className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                  <span>Tràn khung</span>
                </>
              ) : (
                <>
                  <FileText className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                  <span>Trang A4</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Thanh công cụ ngữ cảnh khi đang chọn Bảng (Table Tools) */}
        {inTable && (
          <div
            className="flex flex-wrap items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs"
            style={{
              backgroundColor: "var(--brand-tint)",
              borderColor: "var(--border-line)",
            }}
          >
            <span className="font-semibold mr-1" style={{ color: "var(--brand-primary)" }}>
              Công cụ Bảng:
            </span>
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowBefore().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              + Hàng trên
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              + Hàng dưới
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteRow().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              Xóa hàng
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnBefore().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              + Cột trái
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              + Cột phải
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteColumn().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              Xóa cột
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().mergeOrSplit().run()}
              className="rounded border px-2 py-1 bg-white/80 dark:bg-black/20"
            >
              Gộp / Tách ô
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteTable().run()}
              className="inline-flex items-center gap-1 rounded border px-2 py-1 text-red-700 bg-white/80"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xóa bảng</span>
            </button>
          </div>
        )}

        {/* Hộp nhập phụ cho Liên kết / Ảnh URL / YouTube */}
        {linkDialogOpen && (
          <form onSubmit={applyLink} className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://binhbecay.com/san-deal"
              className="flex-1 min-w-[220px] rounded border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <button
              type="submit"
              className="rounded px-3 py-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Áp dụng liên kết
            </button>
            <button
              type="button"
              onClick={() => setLinkDialogOpen(false)}
              className="rounded border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--border-line)" }}
            >
              Đóng
            </button>
          </form>
        )}

        {imageUrlDialogOpen && (
          <form onSubmit={applyImageUrl} className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Dán đường dẫn ảnh (https://...)"
              className="flex-1 min-w-[220px] rounded border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <button
              type="submit"
              className="rounded px-3 py-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Chèn ảnh
            </button>
            <button
              type="button"
              onClick={() => setImageUrlDialogOpen(false)}
              className="rounded border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--border-line)" }}
            >
              Đóng
            </button>
          </form>
        )}

        {youtubeDialogOpen && (
          <form onSubmit={applyYoutube} className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="Dán link video YouTube (vd: https://www.youtube.com/watch?v=...)"
              className="flex-1 min-w-[220px] rounded border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            />
            <button
              type="submit"
              className="rounded px-3 py-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Nhúng video
            </button>
            <button
              type="button"
              onClick={() => setYoutubeDialogOpen(false)}
              className="rounded border px-2.5 py-1.5 text-xs"
              style={{ borderColor: "var(--border-line)" }}
            >
              Đóng
            </button>
          </form>
        )}

        {uploadError && (
          <div role="alert" className="text-xs font-medium" style={{ color: "var(--status-err)" }}>
            {uploadError}
          </div>
        )}
      </div>

      {/* Mặt bàn làm việc & Trang giấy soạn thảo kiểu Word */}
      <div
        className="p-4 sm:p-8 overflow-x-auto"
        style={{ backgroundColor: "var(--bg-word-desk)" }}
      >
        <div
          className={`word-editor-paper article-prose mx-auto rounded border shadow-sm transition-all ${
            pageMode === "a4" ? "max-w-[816px] px-6 py-8 sm:px-14 sm:py-12" : "w-full px-6 py-8"
          }`}
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-line)",
          }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Thanh trạng thái dưới đáy kiểu Microsoft Word */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-1.5 text-xs font-mono"
        style={{
          backgroundColor: "var(--bg-subtle)",
          borderColor: "var(--border-line)",
          color: "var(--text-muted)",
        }}
      >
        <span>
          Từ: <strong className="tabular-nums">{wordsCount}</strong> · Ký tự:{" "}
          <strong className="tabular-nums">{charsCount}</strong>
        </span>
        <span>Khung soạn thảo: {pageMode === "a4" ? "Trang A4 chuẩn đọc" : "Toàn chiều rộng"}</span>
      </div>
    </div>
  );
}
