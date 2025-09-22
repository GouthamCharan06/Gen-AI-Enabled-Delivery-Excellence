// "use client";

// import { useEffect, useState, useRef } from "react";
// import { Button } from "@/components/ui/button";
// import { toast } from "react-hot-toast";
// import { useRouter } from "next/navigation";
// import ResumeTemplate from "@/components/ResumeTemplate";
// import html2pdf from "html2pdf.js";
// import { createClient } from "@supabase/supabase-js";

// type Resume = {
//   id: string;
//   userName: string;
//   fileUrl: string;
//   uploadedAt: string;
// };

// type ResumeData = {
//   name: string;
//   designation: string;
//   email: string;
//   contact: string;
//   skills: string[];
//   experience: { project: string; description: string }[];
// };

// const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
// const supabase = createClient(supabaseUrl, supabaseAnonKey);

// export default function ResumePage() {
//   const router = useRouter();

//   // States
//   const [file, setFile] = useState<File | null>(null);
//   const [preview, setPreview] = useState<string | null>(null);
//   const [resumes, setResumes] = useState<Resume[]>([]);
//   const [role, setRole] = useState<string>("USER");

//   // Resume extraction & preview state
//   const [resumeData, setResumeData] = useState<ResumeData | null>(null);
//   const [loading, setLoading] = useState(false);

//   // For PDF generation ref
//   const resumeRef = useRef<HTMLDivElement>(null);

//   // User info state (id, name, etc)
//   const [userId, setUserId] = useState<string | null>(null);
//   const [userName, setUserName] = useState<string | null>(null);

//   // Fetch current user and role
//   useEffect(() => {
//     const fetchUser = async () => {
//       const res = await fetch("/api/user");
//       const user = await res.json();
//       setRole(user?.role || "USER");
//       setUserId(user?.id || null);
//       setUserName(user?.name || null);
//     };
//     fetchUser();
//   }, []);

//   // Fetch resumes for manager/admin
//   useEffect(() => {
//     const fetchResumes = async () => {
//       if (role === "MANAGER" || role === "ADMIN") {
//         const response = await fetch("/api/resume");
//         const data = await response.json();
//         setResumes(data || []);
//       }
//     };
//     fetchResumes();
//   }, [role]);

//   // Handle file input change
//   const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const uploadedFile = event.target.files?.[0];
//     if (uploadedFile) {
//       setFile(uploadedFile);
//       setPreview(URL.createObjectURL(uploadedFile));
//       // Clear any previous extracted data
//       setResumeData(null);
//     }
//   };

//   // Upload original resume PDF to Supabase resumes bucket
//   const uploadOriginalResume = async () => {
//     if (!file || !userId) return false;

//     const fileExt = file.name.split(".").pop();
//     const fileName = `${userId}_${Date.now()}.${fileExt}`;
//     const filePath = `${fileName}`;

//     const { error } = await supabase.storage
//       .from("resumes")
//       .upload(filePath, file, { upsert: true });

//     if (error) {
//       toast.error("Failed to upload original resume: " + error.message);
//       return false;
//     }

//     return filePath;
//   };

//   // Submit handler - uploads the selected resume file first
//   const handleSubmitUpload = async () => {
//     if (!file) {
//       toast.error("Please upload a resume first");
//       return;
//     }

//     setLoading(true);

//     const filePath = await uploadOriginalResume();
//     if (!filePath) {
//       setLoading(false);
//       return;
//     }

//     try {
//       // Optionally: Call your backend to register the upload in DB
//       const response = await fetch("/api/resume", {
//         method: "POST",
//         body: JSON.stringify({ filePath, userId, userName }),
//         headers: { "Content-Type": "application/json" },
//       });

//       const data = await response.json();
//       if (response.ok) {
//         toast.success(data.message || "Resume uploaded successfully");
//         router.refresh();
//         setFile(null);
//         setPreview(null);
//       } else {
//         toast.error(data.message || "Failed to upload resume");
//       }
//     } catch (err) {
//       toast.error("Failed to upload resume");
//       console.error(err);
//     }

//     setLoading(false);
//   };

//   // Generate Resume using Gemini LLM
//   const handleGenerateResume = async () => {
//     if (!userId) {
//       toast.error("User not found");
//       return;
//     }

//     setLoading(true);
//     setResumeData(null);

//     try {
//       // Compose the expected file path from userId and timestamp or fetch latest
//       // For demo, assume file naming convention: userId_timestamp.pdf
//       // We'll fetch latest file from bucket for this user

//       const { data: listFiles, error } = await supabase.storage
//         .from("resumes")
//         .list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });

//       if (error) {
//         throw error;
//       }

//       // Find the latest file uploaded by userId (starts with userId_)
//       const userFile = listFiles
//         ?.filter((file) => file.name.startsWith(userId + "_") && file.name.endsWith(".pdf"))
//         .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

//       if (!userFile) {
//         toast.error("No uploaded resume found for user");
//         setLoading(false);
//         return;
//       }

//       // Get public URL or signed URL for that file
//       const { data: urlData, error: urlError } = await supabase.storage
//         .from("resumes")
//         .createSignedUrl(userFile.name, 60); // valid 60 seconds

//       if (urlError || !urlData) {
//         throw urlError || new Error("Failed to get file URL");
//       }

//       // Call backend Gemini extraction API with the file URL
//       const res = await fetch("/api/resume/extract", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ fileUrl: urlData.signedUrl }),
//       });

//       const json = await res.json();

//       if (!res.ok) {
//         throw new Error(json.error || "Failed to extract resume data");
//       }

//       setResumeData(json.data);
//     } catch (error: any) {
//       toast.error("Error extracting resume: " + error.message);
//       console.error(error);
//     }

//     setLoading(false);
//   };

//   // Cancel preview and extraction state
//   const handleCancel = () => {
//     setResumeData(null);
//   };

//   // Submit auto-filled company resume PDF to Supabase bucket
//   const handleSubmitCompanyResume = async () => {
//     if (!resumeData || !userId) {
//       toast.error("No resume data to submit");
//       return;
//     }

//     setLoading(true);

//     try {
//       if (!resumeRef.current) {
//         throw new Error("Resume preview not found");
//       }

//       // Generate PDF from ResumeTemplate component
//       const element = resumeRef.current;

//       const pdfBlob = await html2pdf()
//         .from(element)
//         .set({
//           margin: 0.5,
//           filename: `${userId}_company_resume.pdf`,
//           image: { type: "jpeg", quality: 0.98 },
//           html2canvas: { scale: 2 },
//           jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
//         })
//         .outputPdf("blob");

//       // Upload generated PDF blob to Supabase resumes bucket
//       const uploadFileName = `${userId}_company_resume_${Date.now()}.pdf`;
//       const { error } = await supabase.storage
//         .from("resumes")
//         .upload(uploadFileName, pdfBlob, { contentType: "application/pdf" });

//       if (error) {
//         throw error;
//       }

//       toast.success("Company resume submitted successfully!");
//       setResumeData(null);
//       router.refresh();
//     } catch (error: any) {
//       toast.error("Failed to submit company resume: " + error.message);
//       console.error(error);
//     }

//     setLoading(false);
//   };

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
//       <div className="bg-card p-6 rounded-2xl shadow-lg w-full max-w-2xl">
//         <h1 className="text-2xl font-bold mb-4">Upload Your Resume</h1>

//         <input
//           type="file"
//           accept="application/pdf"
//           className="mb-4 w-full border p-2 rounded-lg"
//           onChange={handleFileChange}
//           disabled={loading}
//         />

//         {preview && (
//           <iframe
//             src={preview}
//             className="w-full h-[500px] border rounded-lg mb-4"
//             title="Resume Preview"
//           ></iframe>
//         )}

//         {/* Buttons when no resumeData (no extraction) */}
//         {!resumeData && (
//           <div className="flex justify-between mb-4">
//             <Button variant="outline" onClick={() => router.push("/portal")} disabled={loading}>
//               Cancel
//             </Button>
//             <div className="flex gap-2">
//               <Button onClick={handleSubmitUpload} disabled={loading || !file}>
//                 Submit
//               </Button>
//               <Button onClick={handleGenerateResume} disabled={loading || !file}>
//                 Generate Resume
//               </Button>
//             </div>
//           </div>
//         )}

//         {/* Preview auto-filled company resume */}
//         {resumeData && (
//           <>
//             <div ref={resumeRef} className="mb-4 border p-4 rounded-lg bg-white">
//               <ResumeTemplate data={resumeData} />
//             </div>

//             <div className="flex justify-between">
//               <Button variant="outline" onClick={handleCancel} disabled={loading}>
//                 Cancel
//               </Button>
//               <Button onClick={handleSubmitCompanyResume} disabled={loading}>
//                 Submit Company Resume
//               </Button>
//             </div>
//           </>
//         )}
//       </div>

//       {/* Resume table for MANAGER/ADMIN */}
//       {(role === "MANAGER" || role === "ADMIN") && (
//         <div className="mt-10 w-full max-w-4xl">
//           <h2 className="text-xl font-bold mb-4">Uploaded Resumes</h2>
//           {resumes.length === 0 ? (
//             <p>No resumes uploaded yet.</p>
//           ) : (
//             <table className="min-w-full bg-white border rounded-lg overflow-hidden">
//               <thead className="bg-gray-100">
//                 <tr>
//                   <th className="py-2 px-4 border">Employee Name</th>
//                   <th className="py-2 px-4 border">Resume</th>
//                   <th className="py-2 px-4 border">Uploaded At</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {resumes.map((resume) => (
//                   <tr key={resume.id}>
//                     <td className="py-2 px-4 border">{resume.userName}</td>
//                     <td className="py-2 px-4 border">
//                       <a
//                         href={resume.fileUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 underline"
//                       >
//                         Download
//                       </a>
//                     </td>
//                     <td className="py-2 px-4 border">
//                       {new Date(resume.uploadedAt).toLocaleString()}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { getCurrentUser } from "@/lib/session";
import { useRouter } from "next/navigation";

type Resume = {
  id: string;
  userName: string;
  fileUrl: string;
  uploadedAt: string;
};

type ExtractedData = {
  name: string;
  designation?: string;
  email: string;
  contact?: string;
  skills?: string[];
  experience?: string;
};

export default function ResumePage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [extractedData, setExtractedData] = useState<ExtractedData | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const [role, setRole] = useState<string>("USER");
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  //Fetch user and role
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/user");
        const user = await res.json();
        console.log("Fetched user:", user); // <--- Add this log
        if (res.ok) {
          setRole(user.role);
          setUserId(user.id);
        } else {
          console.error("User fetch error:", user.error);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    fetchUser();
  }, []);

  // Fetch resumes for manager/admin
  useEffect(() => {
    const fetchResumes = async () => {
      if (role === "MANAGER" || role === "ADMIN") {
        const response = await fetch("/api/resume");
        const data = await response.json();
        console.log("Fetched resumes:", data); // <--- Add this log
        setResumes(data || []);
      }
    };

    fetchResumes();
  }, [role]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    console.log("File selected:", uploadedFile); // <--- Add this log
    if (uploadedFile) {
      if (uploadedFile.type !== "application/pdf") {
        toast.error("Only PDF files are allowed");
        return;
      }
      setFile(uploadedFile);
      setPreview(URL.createObjectURL(uploadedFile));
      setExtractedData(null); // reset extracted data if new file uploaded
    }
  };

  // Call API to extract structured data from uploaded PDF using LLM
  const generateResume = async () => {
    if (!file) {
      toast.error("Please upload your resume PDF first");
      return;
    }

    if (!userId) {
      toast.error("User not loaded yet");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/resume-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      console.log("generateResume response status:", res.status); // <--- Add this log

      if (!res.ok) {
        const err = await res.json();
        console.error("generateResume error:", err); // <--- Add this log
        toast.error(err.error || "Failed to extract resume data");
        setLoading(false);
        return;
      }

      const data = await res.json();
      console.log("Extracted resume data:", data); // <--- Add this log
      setExtractedData(data.data);
      toast.success("Resume data extracted successfully");
    } catch (error) {
      toast.error("Error extracting resume data");
      console.error(error);
    }
    setLoading(false);
  };

  // Submit the company resume based on extracted data
  const submitCompanyResume = async () => {
    if (!extractedData) {
      toast.error("Please generate resume first");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/resume/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extractedData }),
      });

      console.log("submitCompanyResume response status:", res.status); // <--- Add this log

      if (res.ok) {
        toast.success("Company resume uploaded successfully!");
        setExtractedData(null);
        setFile(null);
        setPreview(null);
        router.refresh();
      } else {
        const err = await res.json();
        console.error("submitCompanyResume error:", err); // <--- Add this log
        toast.error(err.error || "Failed to upload company resume");
      }
    } catch (error) {
      toast.error("Error uploading company resume");
      console.error(error);
    }
    setLoading(false);
  };

  const cancel = () => {
    setExtractedData(null);
    setFile(null);
    setPreview(null);
    router.push("/portal");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
      <div className="bg-card p-6 rounded-2xl shadow-lg w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-4">Upload Your Resume</h1>

        <input
          type="file"
          accept="application/pdf"
          className="mb-4 w-full border p-2 rounded-lg"
          onChange={handleFileChange}
          disabled={loading}
        />

        {preview && !extractedData && (
          <iframe
            src={preview}
            className="w-full h-[600px] border rounded-lg mb-4"
            title="Resume Preview"
          ></iframe>
        )}

        {/* Company resume preview after extraction */}
        {extractedData && (
          <div className="company-resume-preview p-6 border rounded-lg bg-white mb-4 shadow">
            <h2 className="text-xl font-bold mb-2">{extractedData.name}</h2>
            {extractedData.designation && (
              <p>
                <strong>Designation:</strong> {extractedData.designation}
              </p>
            )}
            <p>
              <strong>Email:</strong> {extractedData.email}
            </p>
            {extractedData.contact && (
              <p>
                <strong>Contact:</strong> {extractedData.contact}
              </p>
            )}
            {extractedData.skills && extractedData.skills.length > 0 && (
              <p>
                <strong>Skills:</strong> {extractedData.skills.join(", ")}
              </p>
            )}
            {extractedData.experience && (
              <p>
                <strong>Experience:</strong> {extractedData.experience}
              </p>
            )}
          </div>
        )}

        <div className="flex justify-between">
          {!extractedData ? (
            <>
              <Button variant="outline" onClick={cancel} disabled={loading}>
                Cancel
              </Button>
              <Button onClick={generateResume} disabled={loading}>
                {loading ? "Generating..." : "Generate Resume"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={cancel} disabled={loading}>
                Cancel
              </Button>
              <Button onClick={submitCompanyResume} disabled={loading}>
                {loading ? "Submitting..." : "Submit Company Resume"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Resume table for MANAGER/ADMIN */}
      {(role === "MANAGER" || role === "ADMIN") && (
        <div className="mt-10 w-full max-w-4xl">
          <h2 className="text-xl font-bold mb-4">Uploaded Resumes</h2>
          {resumes.length === 0 ? (
            <p>No resumes uploaded yet.</p>
          ) : (
            <table className="min-w-full border rounded-lg overflow-hidden bg-card text-foreground">
              <thead className="bg-muted">
                <tr>
                  <th className="py-2 px-4 border text-left">Employee Name</th>
                  <th className="py-2 px-4 border text-left">Resume</th>
                  <th className="py-2 px-4 border text-left">Uploaded At</th>
                </tr>
              </thead>
              <tbody>
                {resumes.map((resume) => (
                  <tr key={resume.id} className="hover:bg-muted/50">
                    <td className="py-2 px-4 border">{resume.userName}</td>
                    <td className="py-2 px-4 border">
                      <a
                        href={resume.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        Download
                      </a>
                    </td>
                    <td className="py-2 px-4 border">
                      {new Date(resume.uploadedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
