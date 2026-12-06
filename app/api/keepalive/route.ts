import { NextResponse } from "next/server";
import { hasServerSupabaseConfig, pingSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const checkedAt = new Date().toISOString();

  if (!hasServerSupabaseConfig()) {
    return NextResponse.json(
      { ok: true, supabase: "unconfigured", checkedAt },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const { rowsChecked } = await pingSupabase();
    return NextResponse.json(
      { ok: true, supabase: "active", rowsChecked, checkedAt },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        supabase: "unavailable",
        message: error instanceof Error ? error.message : "Keepalive ping failed.",
        checkedAt,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
