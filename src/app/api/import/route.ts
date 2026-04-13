import { NextResponse } from "next/server";
import { parseImportFile, importData } from "@/lib/import-export";
import { importDataSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { content, format } = body;

    if (!content || !format) {
      return NextResponse.json(
        { success: false, errors: ["Missing content or format"], imported: { skills: 0, courses: 0, certifications: 0, projects: 0 } },
        { status: 400 }
      );
    }

    const parsed = parseImportFile(content, format);
    const validation = importDataSchema.safeParse(parsed);

    if (!validation.success) {
      const errors = validation.error.issues.map((e) => `${e.path.join(".")}: ${e.message}`);
      return NextResponse.json(
        { success: false, errors, imported: { skills: 0, courses: 0, certifications: 0, projects: 0 } },
        { status: 400 }
      );
    }

    const result = await importData(validation.data);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json(
      { success: false, errors: ["Failed to process import"], imported: { skills: 0, courses: 0, certifications: 0, projects: 0 } },
      { status: 500 }
    );
  }
}
