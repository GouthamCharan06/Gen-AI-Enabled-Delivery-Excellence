import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_PROJECT_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// POST /api/resume - Upload resume
export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("resume") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are allowed" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `${currentUser.id}_${Date.now()}.pdf`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(fileName, buffer, {
        contentType: "application/pdf",
        upsert: false, // You can keep false here because Prisma upsert handles DB record
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from("resumes")
      .getPublicUrl(fileName);

    const fileUrl = publicUrlData?.publicUrl;

    if (!fileUrl) {
      return NextResponse.json({ error: "Failed to retrieve file URL" }, { status: 500 });
    }

    // Upsert resume metadata in Prisma DB
    const resume = await prisma.resume.upsert({
      where: { userId: currentUser.id },
      update: {
        fileUrl,
        extractedData: {}, // Update with LLM data as needed
        updatedAt: new Date(),
      },
      create: {
        userId: currentUser.id,
        fileUrl,
        extractedData: {},
        createdAt: new Date(),
      },
    });

    return NextResponse.json({ message: "Resume uploaded successfully", resume });
  } catch (error) {
    console.error("Unexpected error in POST:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// GET /api/resume - Fetch all resumes (admin/manager), or own (user)
export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isElevated = currentUser.role === "MANAGER" || currentUser.role === "ADMIN";

    const resumes = await prisma.resume.findMany({
      where: isElevated
        ? {} // Managers/Admins see all
        : { userId: currentUser.id }, // Regular users see only their own
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(resumes);
  } catch (error) {
    console.error("Unexpected error in GET:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
