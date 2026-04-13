import { NextRequest, NextResponse } from "next/server";
import { exportData } from "@/lib/import-export";

export async function GET(req: NextRequest) {
  try {
    const format = req.nextUrl.searchParams.get("format") as "json" | "yaml";
    if (format !== "json" && format !== "yaml") {
      return NextResponse.json({ error: "Invalid format. Use 'json' or 'yaml'" }, { status: 400 });
    }

    const data = await exportData(format);
    const contentType = format === "json" ? "application/json" : "text/yaml";
    const ext = format === "json" ? "json" : "yaml";

    return new NextResponse(data, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename=learnops-export.${ext}`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
