import React from "react";
import ResumeTemplate from "@/components/ResumeTemplate";

const mockResumeData = {
  name: "Jane Doe",
  designation: "Senior Developer",
  email: "jane.doe@example.com",
  contact: "+91 9876543210",
  skills: ["React", "Next.js", "PostgreSQL", "LLMs"],
  experience: [
    {
      project: "AI Insurance Chatbot",
      description: "Built a multilingual bot to streamline insurance claims.",
    },
    {
      project: "HRMS Portal",
      description: "Developed a full-stack portal with resume builder feature.",
    },
  ],
};

const ResumePreviewPage = () => {
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Resume Preview</h1>
      <ResumeTemplate data={mockResumeData} />
    </main>
  );
};

export default ResumePreviewPage;
