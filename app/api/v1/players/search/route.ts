import { NextRequest, NextResponse } from "next/server";
import { searchPlayers } from "@/lib/scraper";
import type { ApiResponse, PlayerSearchHit } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

// GET /api/v1/players/search?last=Rakic&first=Ivan&fed=SRB
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const last = (searchParams.get("last") || "").trim();
  const first = (searchParams.get("first") || "").trim();
  const fed = (searchParams.get("fed") || "").trim().toUpperCase();

  if (last.length < 2) {
    return NextResponse.json<ApiResponse<never>>(
      { ok: false, error: "Unesi prezime (najmanje 2 slova)" },
      { status: 400 }
    );
  }
  if (fed && !/^[A-Z]{2,3}$/.test(fed)) {
    return NextResponse.json<ApiResponse<never>>(
      { ok: false, error: "Nevažeći kod federacije (npr. SRB, CRO, GER)" },
      { status: 400 }
    );
  }

  try {
    const data = await searchPlayers(last, first, fed);
    return NextResponse.json<ApiResponse<PlayerSearchHit[]>>({ ok: true, data });
  } catch (err) {
    return NextResponse.json<ApiResponse<never>>(
      { ok: false, error: err instanceof Error ? err.message : "Greška pri pretrazi igrača" },
      { status: 500 }
    );
  }
}
