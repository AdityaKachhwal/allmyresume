// Proves that one user can never read or change another user's data or files.
// Usage: npm run verify:privacy   (needs .env.local with all three Supabase keys)
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL, ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !ANON || !SERVICE) { console.error("Missing Supabase keys in .env.local"); process.exit(1); }

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL, SERVICE, opts);
let passed = 0, failed = 0;
const check = (name, ok) => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); };
const blocked = (r) => !!r.error || (Array.isArray(r.data) && r.data.length === 0);

async function makeUser(label) {
  const email = `privacy-test-${label}-${Date.now()}@example.com`, password = randomUUID() + "Aa1!";
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw new Error("Could not create test user: " + error.message);
  const client = createClient(URL, ANON, opts);
  const s = await client.auth.signInWithPassword({ email, password });
  if (s.error) throw new Error("Could not sign in test user: " + s.error.message);
  return { id: data.user.id, client };
}
const pdf = () => new Blob(["%PDF-1.4 test"], { type: "application/pdf" });
const rowFor = (u, path) => ({ name: "Test resume", format: "PDF", file_name: "t.pdf", file_size: 13, storage_path: path });

const created = [], files = [];
try {
  const A = await makeUser("a"), B = await makeUser("b");
  created.push(A.id, B.id);
  const pathA = `${A.id}/${randomUUID()}.pdf`, pathB = `${B.id}/${randomUUID()}.pdf`;
  files.push(pathA, pathB);

  // --- database ---
  const insA = await A.client.from("resumes").insert(rowFor(A, pathA)).select().single();
  check("A can create own resume", !insA.error && insA.data?.user_id === A.id);
  const insB = await B.client.from("resumes").insert(rowFor(B, pathB)).select().single();
  check("B can create own resume", !insB.error);
  const idA = insA.data.id, idB = insB.data.id;

  check("A cannot create a resume pointing at B's folder", !!(await A.client.from("resumes").insert(rowFor(A, pathB))).error);
  check("A cannot create a resume as someone else", !!(await A.client.from("resumes").insert({ ...rowFor(A, `${B.id}/x.pdf`), user_id: B.id })).error);
  check("B cannot read A's resume by id", blocked(await B.client.from("resumes").select().eq("id", idA)));
  const allB = await B.client.from("resumes").select();
  check("B sees only B's resumes", !allB.error && allB.data.every((r) => r.user_id === B.id) && allB.data.length === 1);
  check("B cannot edit A's resume", blocked(await B.client.from("resumes").update({ name: "hacked" }).eq("id", idA).select()));
  check("B cannot delete A's resume", blocked(await B.client.from("resumes").delete().eq("id", idA).select()));
  const still = await admin.from("resumes").select("name").eq("id", idA).single();
  check("A's resume is untouched after B's attempts", still.data?.name === "Test resume");
  check("A cannot fake the download counter", !!(await A.client.from("resumes").update({ downloads: 999 }).eq("id", idA)).error);
  check("A cannot move a resume to another owner", !!(await A.client.from("resumes").update({ user_id: B.id }).eq("id", idA)).error);
  check("A can rename and pin own resume", !(await A.client.from("resumes").update({ name: "Renamed", pinned: true }).eq("id", idA)).error);
  check("Signed-out visitor sees nothing", blocked(await createClient(URL, ANON, opts).from("resumes").select()));

  // --- share links ---
  const tok = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  check("A can create a share link for own resume", !(await A.client.from("share_links").insert({ resume_id: idA, token: tok })).error);
  check("A cannot create a share link for B's resume", !!(await A.client.from("share_links").insert({ resume_id: idB, token: tok + "x" })).error);
  check("B cannot see A's share links", blocked(await B.client.from("share_links").select()));

  // --- files ---
  const up = await admin.storage.from("resumes").createSignedUploadUrl(pathA);
  const put = up.error ? up : await admin.storage.from("resumes").uploadToSignedUrl(pathA, up.data.token, pdf(), { contentType: "application/pdf" });
  check("Server-issued upload link works for A's folder", !put.error);
  check("A cannot upload directly (uploads must go through the server)", !!(await A.client.storage.from("resumes").upload(`${A.id}/direct.pdf`, pdf(), { contentType: "application/pdf" })).error);
  check("B cannot upload into A's folder", !!(await B.client.storage.from("resumes").upload(`${A.id}/evil.pdf`, pdf(), { contentType: "application/pdf" })).error);
  const signed = await A.client.storage.from("resumes").createSignedUrl(pathA, 60);
  const res = signed.data ? await fetch(signed.data.signedUrl) : null;
  check("A can open own file through a short-lived link", !!res && res.ok);
  check("B cannot make a link to A's file", !!(await B.client.storage.from("resumes").createSignedUrl(pathA, 60)).error);
  check("B cannot download A's file", !!(await B.client.storage.from("resumes").download(pathA)).error);
  check("B cannot list A's folder", blocked(await B.client.storage.from("resumes").list(A.id)));
  const pub = await fetch(`${URL}/storage/v1/object/public/resumes/${pathA}`);
  check("File is not reachable through a public URL", !pub.ok);
} catch (e) {
  failed++; console.log("FAIL  script error: " + e.message);
} finally {
  if (files.length) await admin.storage.from("resumes").remove(files);
  for (const id of created) await admin.auth.admin.deleteUser(id); // cascades to rows
  console.log(`\n${passed} passed, ${failed} failed. Test users and files were removed.`);
  process.exit(failed ? 1 : 0);
}
