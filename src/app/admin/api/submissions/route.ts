import { NextResponse, type NextRequest } from "next/server";

import { SUBMISSIONS_PAGE_SIZE } from "@/lib/pagination";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Submission } from "@/lib/types";

// Lives under /admin, so the same middleware cookie gate that protects the page
// protects this endpoint — an unauthenticated request is redirected to /login
// before it ever reaches here. The service-role read therefore only happens for
// a valid admin session.
export const dynamic = "force-dynamic";

/**
 * Paginated, newest-first reads of the submissions feed.
 *
 * - No `before`: returns the newest page plus the exact total `count` (used for
 *   the first load and for the realtime refresh that merges new arrivals).
 * - `before=<ISO timestamp>`: returns the next page of rows strictly older than
 *   that cursor (used by "Load more"). Cursor-based so live inserts at the top
 *   never shift the window and cause skips/duplicates.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const limitParam = Number(searchParams.get("limit"));
  const limit =
    Number.isFinite(limitParam) && limitParam > 0
      ? Math.min(Math.floor(limitParam), 100)
      : SUBMISSIONS_PAGE_SIZE;

  const before = searchParams.get("before");
  if (before !== null && Number.isNaN(Date.parse(before))) {
    return NextResponse.json({ error: "Invalid `before` cursor." }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (before) {
    const { data, error } = await supabase
      .from("submissions")
      .select("id, name, email, message, created_at")
      .order("created_at", { ascending: false })
      .lt("created_at", before)
      .range(0, limit - 1);

    if (error) {
      return NextResponse.json({ error: "Failed to load submissions." }, { status: 500 });
    }
    return NextResponse.json({ submissions: (data ?? []) as Submission[] });
  }

  const { data, count, error } = await supabase
    .from("submissions")
    .select("id, name, email, message, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, limit - 1);

  if (error) {
    return NextResponse.json({ error: "Failed to load submissions." }, { status: 500 });
  }

  return NextResponse.json({ submissions: (data ?? []) as Submission[], count: count ?? 0 });
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: "A valid submission id is required." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("submissions")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Failed to delete the submission." }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  return NextResponse.json({ deletedId: data.id });
}
