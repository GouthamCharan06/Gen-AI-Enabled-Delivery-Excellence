// Inside api/sendMail
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    console.log("Incoming request to send email...");

    const { userEmail, leaveDetails, leaveStatus } = await req.json(); // Include leaveStatus
    console.log("Request data parsed:", { userEmail, leaveDetails, leaveStatus });

    // Fetch admin email from the User table where role is "ADMIN"
    const admin = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      select: { name:true,email: true }
    });
    console.log("Admin data fetched:", admin);

    if (!admin) {
      throw new Error('Admin not found');
    }

    // Fetch the user's data including name and assignedManagerId
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: { name: true, assignedManagerId: true }
    });
    console.log("User data fetched:", user);

    if (!user) {
      throw new Error('User not found');
    }

    let managerEmail: string | null = null;

    // If the user has an assigned manager, fetch their email
    if (user.assignedManagerId) {
      const manager = await prisma.user.findUnique({
        where: { id: user.assignedManagerId },
        select: { email: true }
      });
      console.log("Manager data fetched:", manager);

      if (manager) {
        managerEmail = manager.email;
      } else {
        console.error('Manager not found');
      }
    }

    // Gmail SMTP setup
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail address
        pass: process.env.EMAIL_PASS, // App Password (not your Gmail password)
      },
    });
    console.log("SMTP transporter created");

    // Get the base URL from the environment variable (e.g., NEXTAUTH_URL)
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"; // Fallback to localhost if not set
    console.log("Base URL for the email:", baseUrl);
    const numberOfDays = !isNaN(new Date(leaveDetails.startDate).getTime()) && !isNaN(new Date(leaveDetails.endDate).getTime()) 
    ? Math.ceil((new Date(leaveDetails.endDate).getTime() - new Date(leaveDetails.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1 
    : "Invalid date values";
    // Email content for Admin and Manager (Leave request)
    const subject = `Leave Request Submitted by ${user.name}`;
    const text = `A leave request has been submitted by ${user.name} (${userEmail}). Please review the details below:\n\nLeave Type: ${leaveDetails.type}\nStart Date: ${leaveDetails.startDate}\nEnd Date: ${leaveDetails.endDate}\nReason: ${leaveDetails.reason}`;
    const html = ` 
  
<pre>
You have received a new leave request from ${user.name}. Please find the details below:

Employee Name: ${user.name}
Leave Type: ${leaveDetails.type}
Start Date: ${leaveDetails.startDate}
End Date: ${leaveDetails.endDate}
Number of Days: ${numberOfDays}
Reason: ${leaveDetails.reason}

Kindly review the request and take the necessary action. You can approve or reject the request through the HRMS management system.

If you have any queries, Contact Admin.

Best Regards,
DataFactZ Solutions Pvt.Ltd
[HRMS Management System]
noreply@datafactz.com
</pre>

    `;
    console.log("Email content for Admin/Manager prepared");

    // Prepare mail options for Admin and Manager
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: managerEmail ? `${admin.email}, ${managerEmail}` : `${admin.email}`, // Send to both if manager exists, otherwise only admin
      subject,
      text,
      html,
    };

    // Send leave request submission email
    const info = await transporter.sendMail(mailOptions);
    console.log("Leave request email sent to Admin and Manager:", info.response);

    // If leave status is changed, send a validation email to the user
    if (leaveStatus) {
      const userStatusSubject = `Your Leave Request Status: ${leaveStatus}`;
      const userStatusText = `Your leave request has been ${leaveStatus}. Please review the details below:\n\nLeave Type: ${leaveDetails.type}\nStart Date: ${leaveDetails.startDate}\nEnd Date: ${leaveDetails.endDate}\nReason: ${leaveDetails.reason}`;
      const userStatusHtml = `
  <pre>     
We would like to inform you that there has been an update regarding your leave request. Below are the details of your request:

  Leave Type: ${leaveDetails.type}
  Start Date: ${leaveDetails.startDate}
  End Date: ${leaveDetails.endDate}
  Status: ${leaveStatus}
  Remarks: ${leaveDetails.ManagerNote}

  If you have any questions or need further clarification, please feel free to reach out to the HR team.

Thank you for your time and cooperation.

Best Regards,
DataFactZ Solutions Pvt.Ltd
[HRMS Management System]
noreply@datafactz.com
</pre>
      `;
      console.log("Email content for user prepared");

      // Prepare mail options for User
      const userMailOptions = {
        from: process.env.EMAIL_USER,
        to: userEmail, // Send to the user
        subject: userStatusSubject,
        text: userStatusText,
        html: userStatusHtml,
      };

      // Send leave status change email to the user
      const userMailInfo = await transporter.sendMail(userMailOptions);
      console.log("Leave status email sent to User:", userMailInfo.response);
    }

    return NextResponse.json({ message: "Email sent successfully" }, { status: 200 });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
