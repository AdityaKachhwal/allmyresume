export const BUCKET = "resumes";
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_RESUMES = 50;
export const TAGS = ["Tech", "Management", "Banking", "AI", "General"] as const;
export type Tag = (typeof TAGS)[number];
export type Format = "PDF" | "DOCX";

export const MIME: Record<Format, string> = {
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export type Resume = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  tag: Tag;
  format: Format;
  file_name: string;
  file_size: number;
  storage_path: string;
  pinned: boolean;
  downloads: number;
  shares: number;
  created_at: string;
  updated_at: string;
};

export type ShareLink = {
  id: string;
  resume_id: string;
  user_id: string;
  token: string;
  expires_at: string | null;
  revoked_at: string | null;
  views: number;
  created_at: string;
};
