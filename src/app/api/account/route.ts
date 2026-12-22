import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUCKET } from "@/lib/types";

export async function DELETE() {
  const { data: { user } } = await createClient().auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  const admin = createAdminClient();
  const files = admin.storage.from(BUCKET);
  const failed = () => NextResponse.json({ error: "Could not delete." }, { status: 500 });
  for (;;) {
    const { data, error } = await files.list(user.id, { limit: 100 });
    if (error) return failed();
    if (!data.length) break;
    const gone = await files.remove(data.map((f) => `${user.id}/${f.name}`));
    if (gone.error || !gone.data.length) return failed();
  }
  // Database rows are removed by "on delete cascade".
  const { error } = await admin.auth.admin.deleteUser(user.id);
  return error ? failed() : NextResponse.json({ ok: true });
}
