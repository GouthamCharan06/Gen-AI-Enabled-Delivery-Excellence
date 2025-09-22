import React from "react";

type ResumeData = {
  name: string;
  designation: string;
  email: string;
  contact: string;
  skills: string[];
  experience: {
    project: string;
    description: string;
  }[];
};

interface ResumeTemplateProps {
  data: ResumeData;
}

const ResumeTemplate: React.FC<ResumeTemplateProps> = ({ data }) => {
  const { name, designation, email, contact, skills, experience } = data;

  return (
    <div className="max-w-3xl mx-auto bg-white text-black p-8 border border-gray-300 rounded-xl shadow-md">
      {/* Top bar with Company name & (logo placeholder) */}
      <div className="flex items-center justify-between mb-8">
        {/* Left: Company name/logo */}
        <div className="flex items-center space-x-2">
          {/* Logo image logic */}
          {/* <img
            src="/path-to-logo.png"
            alt="DatafactZ Logo"
            className="h-10 w-auto mr-2"
          /> */}

          <span className="text-2xl font-extrabold text-orange-400 select-none">
            DatafactZ
          </span>
        </div>
        {/* Empty right space to balance flex */}
        <div></div>
      </div>

      {/* Header - Employee Name and Designation centered */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold">{name}</h1>
        <p className="text-lg text-gray-700">{designation}</p>
      </div>

      {/* Contact */}
      <div className="mb-6 text-center">
        <p>
          <strong>Email:</strong> {email}
        </p>
        <p>
          <strong>Contact:</strong> {contact}
        </p>
      </div>

      {/* Skills */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={index}
              className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Experience / Projects</h2>
        <ul className="space-y-4">
          {experience.map((item, index) => (
            <li key={index}>
              <h3 className="text-md font-medium">{item.project}</h3>
              <p className="text-sm text-gray-700">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ResumeTemplate;
