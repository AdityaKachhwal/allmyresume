import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET, type Format } from "@/lib/types";

type Row = {
  expires_at: string | null;
  revoked_at: string | null;
  allow_download: boolean;
  resumes: { name: string; format: Format; file_name: string; storage_path: string };
};

// Returns the one resume behind a valid link, otherwise null.
export async function findShare(token: string) {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) return null;
  const { data, error } = await createAdminClient()
    .from("share_links")
    .select("expires_at,revoked_at,allow_download,resumes(name,format,file_name,storage_path)")
    .eq("token", token)
    .maybeSingle();
  if (error) throw error;
  const link = data as unknown as Row | null;
  if (!link || link.revoked_at || (link.expires_at && new Date(link.expires_at) <= new Date())) return null;
  return { ...link.resumes, allowDownload: link.allow_download };
}

export async function signFile(path: string, download?: string) {
  const { data, error } = await createAdminClient()
    .storage.from(BUCKET)
    .createSignedUrl(path, 300, download ? { download } : undefined);
  if (error) throw error;
  return data.signedUrl;
}
