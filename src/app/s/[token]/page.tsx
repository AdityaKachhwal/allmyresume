import type { Metadata } from "next";
import { findShare, signFile } from "@/lib/share";
import { createAdminClient } from "@/lib/supabase/admin";
import "@/app/module5.css";
import "@/components/share.css";


export const dynamic = "force-dynamic";

export const fetchCache = "force-no-store";
export const metadata: Metadata = {
  title: "Shared resume | AllMyResume",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SharedPage({ params }: { params: { token: string } }) {
  const s = await findShare(params.token);
  if (s) await createAdminClient().rpc("count_share_view", { p_token: params.token });
  const preview = s?.format === "PDF" ? await signFile(s.storage_path) : null;

  return (
    <main className="shared">
      {!s ? (
        <section>
          <h1>This link isn’t available</h1>
          <p>It may have expired or been turned off. Ask the sender for a new link.</p>
        </section>
      ) : (
        <section>
          <h1>{s.name}</h1>
          <div className="row">
            {preview && <a className="btn" href={preview} target="_blank" rel="noreferrer">Open in a new tab</a>}
            {s.allowDownload && <a className="btn primary" href={`/api/s/${params.token}?download=1`}>Download {s.format}</a>}
          </div>
          {preview ? (
            <iframe className="preview" src={preview} title={`Preview of ${s.name}`} />
          ) : (
            <p>{s.allowDownload ? "Word files can’t be previewed. Download the file to open it." : "Word files can’t be previewed, and the sender turned off downloads."}</p>
          )}
        </section>
      )}
      <footer>Made with AllMyResume. <a href="/login">Create your free account</a></footer>
    </main>
  );
}
