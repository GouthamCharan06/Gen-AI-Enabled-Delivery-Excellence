// import { NextResponse } from "next/server";
// import { getCurrentUser } from "@/lib/session";
// import { Gemini } from "@/lib/gemini";
// import prisma from "@/lib/prisma";

// export async function POST(req: Request) {
//   try {
//     const user = await getCurrentUser();
//     if (!user || !user.email) {
//       return NextResponse.json({ error: "Unauthorized or missing email" }, { status: 401 });
//     }

//     const { prompt } = await req.json();
//     if (!prompt || prompt.trim() === "") {
//       return NextResponse.json({ error: "Invalid request." }, { status: 400 });
//     }

//     // Identify user intent
//     if (/leave balance|balances|remaining leaves/i.test(prompt)) {
//       const userBalance = await prisma.balances.findUnique({
//         where: {
//           email_year: { email: user.email, year: new Date().getFullYear().toString() }
//         }
//       });

//       if (!userBalance) {
//         return NextResponse.json({ error: "No leave balance found. Contact Admin." }, { status: 400 });
//       }

//       return NextResponse.json({
//         message: "Leave balance fetched successfully.",
//         balance: {
//           WFH_Available: userBalance.WFH_Available,
//           Leave_Available: userBalance.Leave_Available
//         }
//       });
//     }

//     if (/leave history|past leaves/i.test(prompt)) {
//       const leaveHistory = await prisma.leave.findMany({
//         where: { userEmail: user.email },
//         select: { type: true, startDate: true, endDate: true, userNote: true, status: true }
//       });

//       if (!leaveHistory.length) {
//         return NextResponse.json({ message: "No leave history found." });
//       }

//       return NextResponse.json({
//         message: "Leave history fetched successfully.",
//         history: leaveHistory.map(leave => ({
//           leaveType: leave.type,
//           startDate: leave.startDate,
//           endDate: leave.endDate,
//           reason: leave.userNote,
//           status: leave.status
//         }))
//       });
//     }

//     if (/pending|approved|rejected leave requests/i.test(prompt)) {
//       if (user.role !== "ADMIN" && user.role !== "MANAGER") {
//         return NextResponse.json({ error: "Unauthorized access." }, { status: 403 });
//       }

//       const statusMatch = prompt.match(/(pending|approved|rejected)/i);
//       const statusFilter = statusMatch ? statusMatch[0].toUpperCase() : null;

//       if (!statusFilter) {
//         return NextResponse.json({ error: "Invalid status provided." }, { status: 400 });
//       }

//       const leaveRequests = await prisma.leave.findMany({
//         where: { status: statusFilter },
//         select: { userName: true, type: true, startDate: true, endDate: true, userNote: true, status: true }
//       });

//       if (!leaveRequests.length) {
//         return NextResponse.json({ message: `No ${statusFilter} leave requests found.` });
//       }

//       return NextResponse.json({
//         message: `${statusFilter} leave requests fetched successfully.`,
//         requests: leaveRequests.map(leave => ({
//           employeeName: leave.userName,
//           leaveType: leave.type,
//           startDate: leave.startDate,
//           endDate: leave.endDate,
//           reason: leave.userNote,
//           status: leave.status
//         }))
//       });
//     }

//     // Extract leave details from LLM
//     // Extract leave details from LLM
// let leaveDetails = await Gemini.extractLeaveRequest(prompt);
// let { leaveType: type, startDate, endDate, reason } = leaveDetails;

// // Normalize the leave type to match the database values (WFH or Leave)
// if (type) {
//   type = type.toLowerCase() === 'wfh' ? 'WFH' : type.toLowerCase() === 'leave' ? 'Leave' : type;
// }

// if (!type || !startDate || !reason) {
//   return NextResponse.json({ error: "Failed to extract leave details." }, { status: 400 });
// }

// if (!endDate) {
//   return NextResponse.json({ message: "Please specify an end date for your leave." }, { status: 400 });
// }

// if (Array.isArray(startDate) || Array.isArray(endDate)) {
//   return NextResponse.json({ message: "Multiple dates detected. Please confirm which is the start date and which is the end date." }, { status: 400 });
// }

// const userBalance = await prisma.balances.findUnique({
//   where: {
//     email_year: { email: user.email, year: new Date().getFullYear().toString() }
//   }
// });

// if (!userBalance) {
//   return NextResponse.json({ error: "No leave balance found. Contact Admin." }, { status: 400 });
// }

// const availableBalance = type === "WFH" ? userBalance.WFH_Available : userBalance.Leave_Available;
// if (availableBalance === null || availableBalance <= 0) {
//   return NextResponse.json({ error: "Insufficient leave credits. Contact Admin!" }, { status: 400 });
// }

// const leaveRequest = await prisma.leave.create({
//   data: {
//     type,
//     startDate: new Date(startDate),
//     endDate: new Date(endDate),
//     days: Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1,
//     userName: user.name || "Unknown",
//     userEmail: user.email,
//     userNote: reason,
//     status: "PENDING",
//     year: new Date(startDate).getFullYear().toString(),
//   }
// });
// const baseUrl=process.env.NEXTAUTH_URL
// console.log("Sending request to: ", "api/sendMail");
// await fetch(`${baseUrl}/api/sendMail`, {
//   method: "POST",
//   headers: {
//     "Content-Type": "application/json",
//   },
//   body: JSON.stringify({
//     userEmail: user.email,
//     leaveDetails: {
//       type,
//       startDate,
//       endDate,
//       reason,
//       id: leaveRequest.id, // Include the leave request ID just in case
//     },
//   }),
// });

// return NextResponse.json({ message: "Leave request submitted successfully.", leaveDetails });

//   } catch (error) {
//     console.error("Error processing request:", error);
//     return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
//   }
// }



import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { Gemini } from "@/lib/gemini";
import prisma from "@/lib/prisma";
import { preprocessLeaveRequest } from "@/lib/inputPreprocessor";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized or missing email" }, { status: 401 });
    }

    const { prompt } = await req.json();
    if (!prompt || prompt.trim() === "") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    // Identify user intent
    if (/leave balance|balances|remaining leaves/i.test(prompt)) {
      const userBalance = await prisma.balances.findUnique({
        where: {
          email_year: { email: user.email, year: new Date().getFullYear().toString() }
        }
      });

      if (!userBalance) {
        return NextResponse.json({ error: "No leave balance found. Contact Admin." }, { status: 400 });
      }

      return NextResponse.json({
        message: "Leave balance fetched successfully.",
        balance: {
          WFH_Available: userBalance.WFH_Available,
          Leave_Available: userBalance.Leave_Available
        }
      });
    }

    if (/leave history|past leaves/i.test(prompt)) {
      const leaveHistory = await prisma.leave.findMany({
        where: { userEmail: user.email },
        select: { type: true, startDate: true, endDate: true, userNote: true, status: true }
      });

      if (!leaveHistory.length) {
        return NextResponse.json({ message: "No leave history found." });
      }

      return NextResponse.json({
        message: "Leave history fetched successfully.",
        history: leaveHistory.map(leave => ({
          leaveType: leave.type,
          startDate: leave.startDate,
          endDate: leave.endDate,
          reason: leave.userNote,
          status: leave.status
        }))
      });
    }

    if (/pending|approved|rejected leave requests/i.test(prompt)) {
      if (user.role !== "ADMIN" && user.role !== "MANAGER") {
        return NextResponse.json({ error: "Unauthorized access." }, { status: 403 });
      }

      const statusMatch = prompt.match(/(pending|approved|rejected)/i);
      const statusFilter = statusMatch ? statusMatch[0].toUpperCase() : null;

      if (!statusFilter) {
        return NextResponse.json({ error: "Invalid status provided." }, { status: 400 });
      }

      const leaveRequests = await prisma.leave.findMany({
        where: { status: statusFilter },
        select: { userName: true, type: true, startDate: true, endDate: true, userNote: true, status: true }
      });

      if (!leaveRequests.length) {
        return NextResponse.json({ message: `No ${statusFilter} leave requests found.` });
      }

      return NextResponse.json({
        message: `${statusFilter} leave requests fetched successfully.`,
        requests: leaveRequests.map(leave => ({
          employeeName: leave.userName,
          leaveType: leave.type,
          startDate: leave.startDate,
          endDate: leave.endDate,
          reason: leave.userNote,
          status: leave.status
        }))
      });
    }

    // Preprocess user input before extracting leave details
    const standardizedInput = preprocessLeaveRequest(prompt);
    let leaveDetails = await Gemini.extractLeaveRequest(standardizedInput);
    let { leaveType: type, startDate, endDate, reason } = leaveDetails;

    // Normalize the leave type to match the database values (WFH or Leave)
    if (type) {
      type = type.toLowerCase() === 'wfh' ? 'WFH' : type.toLowerCase() === 'leave' ? 'Leave' : type;
    }

    if (!type || !startDate || !reason) {
      return NextResponse.json({ error: "Failed to extract leave details." }, { status: 400 });
    }

    if (!endDate) {
      return NextResponse.json({ message: "Please specify an end date for your leave." }, { status: 400 });
    }

    if (Array.isArray(startDate) || Array.isArray(endDate)) {
      return NextResponse.json({ message: "Multiple dates detected. Please confirm which is the start date and which is the end date." }, { status: 400 });
    }

    const userBalance = await prisma.balances.findUnique({
      where: {
        email_year: { email: user.email, year: new Date().getFullYear().toString() }
      }
    });

    if (!userBalance) {
      return NextResponse.json({ error: "No leave balance found. Contact Admin." }, { status: 400 });
    }

    const availableBalance = type === "WFH" ? userBalance.WFH_Available : userBalance.Leave_Available;
    if (availableBalance === null || availableBalance <= 0) {
      return NextResponse.json({ error: "Insufficient leave credits. Contact Admin!" }, { status: 400 });
    }

    const leaveRequest = await prisma.leave.create({
      data: {
        type,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        days: Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1,
        userName: user.name || "Unknown",
        userEmail: user.email,
        userNote: reason,
        status: "PENDING",
        year: new Date(startDate).getFullYear().toString(),
      }
    });

    const baseUrl = process.env.NEXTAUTH_URL;
    console.log("Sending request to: ", "api/sendMail");
    await fetch(`${baseUrl}/api/sendMail`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userEmail: user.email,
        leaveDetails: {
          type,
          startDate,
          endDate,
          reason,
          id: leaveRequest.id,
        },
      }),
    });

    return NextResponse.json({ message: "Leave request submitted successfully.", leaveDetails });

  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}