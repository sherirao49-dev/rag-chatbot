import { NextResponse } from "next/server";
import { CLOUD_DEPLOYMENT } from "@/config";

export const runtime = "nodejs";

export async function POST() {
  if (CLOUD_DEPLOYMENT) {
    return NextResponse.json({
      success: false,
      message: "PDF upload disabled in cloud mode",
    });
  }

  return NextResponse.json({ error: "PDF upload only works locally" });
}
