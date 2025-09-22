"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";

interface Balance {
  WFH_Available: number;
  Leave_Available: number;
}

interface LeaveRequest {
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

interface ApiResponse {
  message: string;
  balance?: Balance;
  requests?: LeaveRequest[];
  error?: string;
  intent?: string;
}

export default function LLMChat() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResponse("");
    try {
      const res = await fetch("/api/llm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data: ApiResponse = await res.json();

      if (data.error) {
        toast.error(data.error);
        setResponse(`Error: ${data.error}`);
      } else {
        setResponse(formatResponse(data));
      }
    } catch (error) {
      console.error("Error fetching response:", error);
      toast.error("Failed to fetch response.");
      setResponse("Failed to fetch response.");
    }
    setLoading(false);
  };

  const formatResponse = (data: ApiResponse): string => {
    let responseText = `\nRequest has been processed successfully!\n`;

    if (data.balance) {
      responseText +=
        `\n${data.message}\n\n` +
        `🔹 WFH Available: ${data.balance.WFH_Available}\n` +
        `🔹 Leave Available: ${data.balance.Leave_Available}`;
    }

    if (data.requests) {
      responseText +=
        `\n${data.message}\n\n` +
        data.requests
          .map(
            (req: LeaveRequest, index: number) =>
              `📝 Request ${index + 1}\n` +
              `👤 Employee: ${req.employeeName}\n` +
              `📅 Leave Type: ${req.leaveType}\n` +
              `🗓 Start Date: ${new Date(req.startDate).toDateString()}\n` +
              `📆 End Date: ${new Date(req.endDate).toDateString()}\n` +
              `✏️ Reason: ${req.reason}\n` +
              `📌 Status: ${req.status}\n\n`
          )
          .join("\n");
    }

    return responseText || data.message || "No relevant data found.";
  };

  return (
    <div className="max-w-2xl mx-auto p-6  rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">AI Chat</h2>
      <textarea
        className="w-full p-2 border rounded-md"
        rows={4}
        placeholder="Enter your query..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      ></textarea>
      <button
        className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md"
        onClick={handleSend}
        disabled={loading}
      >
        {loading ? "Processing..." : "Send"}
      </button>
      {response && (
        <div className="mt-4 p-3 border rounded-md ">
          <strong>Response:</strong>
          <pre className="whitespace-pre-wrap overflow-y-auto max-h-screen">
            {response}
          </pre>
        </div>
      )}
    </div>
  );
}
