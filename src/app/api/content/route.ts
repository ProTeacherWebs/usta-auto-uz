import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getPublicContent } from "@/lib/content-service";

export async function GET() {
  await connection();
  const payload = await getPublicContent();
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
