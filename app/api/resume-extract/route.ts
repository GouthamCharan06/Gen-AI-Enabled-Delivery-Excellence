// import { NextRequest, NextResponse } from 'next/server';
// import { createClient } from '@supabase/supabase-js';
// import pdf from 'pdf-parse';

// // Set up Supabase client
// const supabase = createClient(
//   process.env.SUPABASE_PROJECT_URL!,
//   process.env.SUPABASE_SERVICE_ROLE_KEY!
// );

// // === Gemini API Call ===
// async function callGeminiLLM(resumeText: string) {
//   const prompt = `
// You are an expert resume parser. Extract the following details from the given resume text:
// - Full Name
// - Email
// - Contact Number
// - Skills (as a list)
// - Experience (each with project name, role, duration if possible)

// Respond in JSON format with these fields:
// {
//   "name": "",
//   "email": "",
//   "contact": "",
//   "skills": [],
//   "experience": [
//     {
//       "project": "",
//       "role": "",
//       "duration": ""
//     }
//   ]
// }

// Resume Text:
// ${resumeText}
//   `;

//   const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + process.env.GEMINI_API_KEY, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify({
//       contents: [{ parts: [{ text: prompt }] }]
//     })
//   });

//   const data = await res.json();

//   const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
//   if (!rawText) throw new Error("No response from Gemini");

//   // Try parsing the JSON
//   try {
//     const parsed = JSON.parse(rawText);
//     return parsed;
//   } catch (e) {
//     console.error("Gemini output was not JSON:", rawText);
//     throw new Error("Failed to parse Gemini response as JSON.");
//   }
// }

// // === API Handler ===
// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json();
//     const { userId } = body;

//     if (!userId) {
//       return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
//     }

//     // 1. List files in "resumes" bucket
//     const { data: files, error: listError } = await supabase
//       .storage
//       .from('resumes')
//       .list('', { limit: 1000 });

//     if (listError) throw new Error('Could not list resumes: ' + listError.message);

//     // 2. Find the user's latest resume file
//     const matchingFiles = files
//       .filter(file => file.name.startsWith(`${userId}_`))
//       .sort((a, b) => b.name.localeCompare(a.name)); // latest one first

//     if (matchingFiles.length === 0) {
//       return NextResponse.json({ error: 'Resume not found for user' }, { status: 404 });
//     }

//     const fileName = matchingFiles[0].name;

//     // 3. Download the resume
//     const { data: fileBlob, error: downloadError } = await supabase
//       .storage
//       .from('resumes')
//       .download(fileName);

//     if (downloadError || !fileBlob) throw new Error('Failed to download resume');

//     const arrayBuffer = await fileBlob.arrayBuffer();
//     const fileBuffer = Buffer.from(arrayBuffer);

//     // 4. Extract PDF text
//     const pdfData = await pdf(fileBuffer);
//     const resumeText = pdfData.text;

//     // 5. Extract info via Gemini
//     const extractedData = await callGeminiLLM(resumeText);

//     return NextResponse.json({ success: true, data: extractedData });
//   } catch (error: any) {
//     console.error("Resume extraction failed:", error.message);
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }

// app/api/resume-extract/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Gemini } from "@/lib/gemini";

export const runtime = "nodejs"; // Ensure it runs on Node.js environment

const supabase = createClient(
  process.env.SUPABASE_PROJECT_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    console.log("📩 Incoming request to /api/resume-extract");

    const body = await req.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    console.log(`🔍 Searching resume for user: ${userId}`);

    // List files from Supabase Storage bucket
    const { data: files, error: listError } = await supabase
      .storage
      .from("resumes")
      .list("", { limit: 1000 });

    if (listError || !files) {
      throw new Error("Could not list resumes: " + listError?.message);
    }

    // Find latest file that starts with userId_
    const matchingFiles = files
      .filter((file) => file.name.startsWith(`${userId}_`))
      .sort((a, b) => b.name.localeCompare(a.name));

    if (matchingFiles.length === 0) {
      return NextResponse.json(
        { error: "Resume not found for user" },
        { status: 404 }
      );
    }

    const fileName = matchingFiles[0].name;
    console.log(`📄 Found resume file: ${fileName}`);

    // Download the file blob
    const { data: fileBlob, error: downloadError } = await supabase
      .storage
      .from("resumes")
      .download(fileName);

    if (downloadError || !fileBlob || typeof fileBlob.arrayBuffer !== "function") {
      throw new Error("Failed to download resume");
    }

    // Convert to ArrayBuffer then to Buffer for pdf-parse (if used)
    const arrayBuffer = await fileBlob.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // Here you need your pdf parser library to extract text
    // You didn’t include pdf-parse in your lib/gemini.ts, but your earlier snippet had pdf-parse
    // Assuming you have it installed and imported, parse PDF text:
    const pdf = (await import("pdf-parse")).default;
    const pdfData = await pdf(fileBuffer);
    const resumeText = pdfData.text;

    console.log("🧠 PDF text extracted, calling Gemini extractResumeData...");

    // Use the Gemini method you created in lib/gemini.ts
    const extractedData = await Gemini.extractResumeData(resumeText);

    console.log("✅ Gemini extraction complete");

    return NextResponse.json({ success: true, data: extractedData });
  } catch (error: any) {
    console.error("❌ Resume extraction failed:", error.message);
    return NextResponse.json(
      { error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}


// app/api/resume-extract/route.ts
// import { NextResponse } from "next/server";

// export async function POST(req: Request) {
//   console.log("Received POST request at /api/resume-extract");

//   // Sample dummy response
//   const dummyExtractedData = {
//     name: "John Doe",
//     email: "john@example.com",
//     designation: "Software Engineer",
//     contact: "+91-9876543210",
//     skills: ["Next.js", "TypeScript", "React"],
//     experience: "3 years at ABC Corp",
//   };

//   return NextResponse.json({ data: dummyExtractedData });
// }



// import { NextResponse } from "next/server";

// export async function POST(req: Request) {
//   return NextResponse.json({ message: "API working!" });
// }

// export async function GET(req: Request) {
//   return NextResponse.json({ message: "GET API working!" });
// }
