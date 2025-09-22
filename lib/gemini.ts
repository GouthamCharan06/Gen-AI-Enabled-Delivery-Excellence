// import { GoogleGenerativeAI } from "@google/generative-ai";
// import prisma from "@/lib/prisma";
// import { Prisma, $Enums } from "@prisma/client";

// const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
// const currentYear = new Date().getFullYear();

// export const Gemini = {
//   async extractLeaveRequest(prompt: string) {
//     try {
//       const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
      
//       const formattedPrompt = `
//         Extract leave request details from the following text and return a JSON object with these keys:
//         {
//           "leaveType": "string",
//           "startDate": "YYYY-MM-DD",
//           "endDate": "YYYY-MM-DD",
//           "reason": "string"
//         }

//         Important rule: If year is not specified in input, assume it as ${currentYear}. Also, if no reason is provided, pass reason as "Not given"

//         Now process the following request:
//         "${prompt}"
//       `;
  
//       const response = await model.generateContent(formattedPrompt);
//       const text = await response.response.text();
//       console.log("Gemini API Raw Response:", text);
  
//       const jsonMatch = text.match(/\{[\s\S]*\}/);
//       if (!jsonMatch) throw new Error("No valid JSON found in API response.");
  
//       return JSON.parse(jsonMatch[0]);
//     } catch (error) {
//       console.error("Error extracting leave request:", (error as Error).message);
//       return { error: "Failed to extract leave request." };
//     }
//   },

//   async getLeaveBalance(email: string) {
//     try {
//       const userBalance = await prisma.balances.findUnique({
//         where: {
//           email_year: { email, year: new Date().getFullYear().toString() },
//         },
//       });

//       if (!userBalance) {
//         return { error: "No leave balance found. Contact Admin." };
//       }
      
//       return {
//         WFH_Available: (userBalance.WFH_Total || 0) - (userBalance.WFH_Used || 0),
//         Leave_Available: (userBalance.Leave_Total || 0) - (userBalance.Leave_Used || 0),
//       };
//     } catch (error) {
//       console.error("Error fetching leave balance:", (error as Error).message);
//       return { error: "Failed to fetch leave balance." };
//     }
//   },

//   async getLeaveHistory(email: string) {
//     try {
//       const leaveHistory = await prisma.leave.findMany({
//         where: { userEmail: email },
//         select: {
//           type: true,
//           startDate: true,
//           endDate: true,
//           userNote: true,
//           status: true,
//         },
//       });

//       if (!leaveHistory.length) {
//         return { message: "No leave history found." };
//       }
      
//       return leaveHistory.map(({ type, startDate, endDate, userNote, status }) => ({
//         leaveType: type,
//         startDate: startDate.toISOString().split("T")[0],
//         endDate: endDate.toISOString().split("T")[0],
//         reason: userNote,
//         status,
//       }));
//     } catch (error) {
//       console.error("Error fetching leave history:", (error as Error).message);
//       return { error: "Failed to fetch leave history." };
//     }
//   },

//   async getLeaveRequestsByStatus(status: string) {
//     try {
//       const leaveRequests = await prisma.leave.findMany({
//         where: { status: status.toUpperCase() as $Enums.LeaveStatus },
//         select: { userName: true, type: true, startDate: true, endDate: true, userNote: true, status: true }
//       });

//       if (!leaveRequests.length) {
//         return { message: `No ${status.toUpperCase()} leave requests found.` };
//       }

//       return leaveRequests.map(leave => ({
//         employeeName: leave.userName,
//         leaveType: leave.type,
//         startDate: leave.startDate.toISOString().split("T")[0],
//         endDate: leave.endDate.toISOString().split("T")[0],
//         reason: leave.userNote,
//         status: leave.status
//       }));
//     } catch (error) {
//       console.error("Error fetching leave requests by status:", (error as Error).message);
//       return { error: "Failed to fetch leave requests." };
//     }
//   }
// };

import { GoogleGenerativeAI } from "@google/generative-ai";
import prisma from "@/lib/prisma";
import { Prisma, $Enums } from "@prisma/client";

const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const currentYear = new Date().getFullYear();

export const Gemini = {
  // Existing leave request extraction method
  async extractLeaveRequest(prompt: string) {
    try {
      const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });

      const formattedPrompt = `
        Extract leave request details from the following text and return a JSON object with these keys:
        {
          "leaveType": "string",
          "startDate": "YYYY-MM-DD",
          "endDate": "YYYY-MM-DD",
          "reason": "string"
        }

        Important rule: If year is not specified in input, assume it as ${currentYear}. Also, if no reason is provided, pass reason as "Not given"

        Now process the following request:
        "${prompt}"
      `;

      const response = await model.generateContent(formattedPrompt);
      const text = await response.response.text();
      console.log("Gemini API Raw Response (Leave Request):", text);

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No valid JSON found in API response.");

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("Error extracting leave request:", (error as Error).message);
      return { error: "Failed to extract leave request." };
    }
  },

  // New resume extraction method
  async extractResumeData(resumeText: string) {
    try {
      const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `
You are an expert resume parser. Extract the following details from the given resume text:
- Full Name
- Email
- Contact Number
- Skills (as a list)
- Experience (each with project name, role, duration if possible)

Respond in JSON format with these fields:
{
  "name": "",
  "email": "",
  "contact": "",
  "skills": [],
  "experience": [
    {
      "project": "",
      "role": "",
      "duration": ""
    }
  ]
}

Respond with ONLY valid JSON. Do not add any explanation or formatting.

Resume Text:
${resumeText}
      `;

      // Debugging log to check resume input length
      console.log("📄 Resume text length passed to Gemini:", resumeText.length);

      if (!resumeText || resumeText.trim().length === 0) {
        throw new Error("Resume text is empty. Cannot extract.");
      }

      const response = await model.generateContent(prompt);
      const text = await response.response.text();

      console.log("Gemini API Raw Response (Resume):", text);

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No valid JSON found in Gemini response.");

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error("Error extracting resume data:", (error as Error).message);
      return {
        name: '',
        email: '',
        contact: '',
        skills: [],
        experience: [],
        error: "Failed to extract resume data."
      };
    }
  },

  // Existing method to get leave balance
  async getLeaveBalance(email: string) {
    try {
      const userBalance = await prisma.balances.findUnique({
        where: {
          email_year: { email, year: new Date().getFullYear().toString() },
        },
      });

      if (!userBalance) {
        return { error: "No leave balance found. Contact Admin." };
      }

      return {
        WFH_Available: (userBalance.WFH_Total || 0) - (userBalance.WFH_Used || 0),
        Leave_Available: (userBalance.Leave_Total || 0) - (userBalance.Leave_Used || 0),
      };
    } catch (error) {
      console.error("Error fetching leave balance:", (error as Error).message);
      return { error: "Failed to fetch leave balance." };
    }
  },

  // Existing method to get leave history
  async getLeaveHistory(email: string) {
    try {
      const leaveHistory = await prisma.leave.findMany({
        where: { userEmail: email },
        select: {
          type: true,
          startDate: true,
          endDate: true,
          userNote: true,
          status: true,
        },
      });

      if (!leaveHistory.length) {
        return { message: "No leave history found." };
      }

      return leaveHistory.map(({ type, startDate, endDate, userNote, status }) => ({
        leaveType: type,
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
        reason: userNote,
        status,
      }));
    } catch (error) {
      console.error("Error fetching leave history:", (error as Error).message);
      return { error: "Failed to fetch leave history." };
    }
  },

  // Existing method to get leave requests by status
  async getLeaveRequestsByStatus(status: string) {
    try {
      const leaveRequests = await prisma.leave.findMany({
        where: { status: status.toUpperCase() as $Enums.LeaveStatus },
        select: { userName: true, type: true, startDate: true, endDate: true, userNote: true, status: true }
      });

      if (!leaveRequests.length) {
        return { message: `No ${status.toUpperCase()} leave requests found.` };
      }

      return leaveRequests.map(leave => ({
        employeeName: leave.userName,
        leaveType: leave.type,
        startDate: leave.startDate.toISOString().split("T")[0],
        endDate: leave.endDate.toISOString().split("T")[0],
        reason: leave.userNote,
        status: leave.status
      }));
    } catch (error) {
      console.error("Error fetching leave requests by status:", (error as Error).message);
      return { error: "Failed to fetch leave requests." };
    }
  }
};
