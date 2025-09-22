"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Check, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

const projectStatuses = ["Initiated", "In-progress", "Completed"];
const criticalityLevels = ["Low", "Medium", "High"];

interface Manager {
  id: string;
  name: string;
}

export default function AddProjectPage() {
  const router = useRouter();
  const [managers, setManagers] = useState<Manager[]>([]);
  const [formData, setformData] = useState({
    projectId: "",
    projectTitle: "",
    description: "",
    projectStatus: "",
    businessUnit: "",
    startDate: "",
    endDate: "",
    customerId: "",
    customerName: "",
    projectManagerId: "",
    projectCriticality: "",
    peakTeamSize: "",
  });

  useEffect(() => {
    async function fetchManagers() {
      try {
        const response = await fetch("/api/managers");
        const data: Manager[] = await response.json();
        setManagers(data);
      } catch (error) {
        console.error("Error fetching managers:", error);
      }
    }
    fetchManagers();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setformData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setformData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to add project");
      }
      toast.success("Project added successfully!");
      router.push("/dashboard/projects");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 dark:bg-black">
      <Card className="w-full max-w-2xl p-6 shadow-lg rounded-lg bg-white dark:bg-black">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100 text-center">
            Add New Project
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Project ID"
            name="projectId"
            value={formData.projectId}
            onChange={handleChange}
            required
          />
          <Input
            placeholder="Project Title"
            name="projectTitle"
            value={formData.projectTitle}
            onChange={handleChange}
            required
          />
          <Textarea
            placeholder="Project Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between dark:bg-black dark:text-white"
              >
                {formData.projectStatus || "Select Project Status"}{" "}
                <ChevronDown size={16} />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full dark:bg-black">
              {projectStatuses.map((status) => (
                <Button
                  key={status}
                  variant="ghost"
                  className="w-full flex justify-start"
                  onClick={() => handleSelectChange("projectStatus", status)}
                >
                  {formData.projectStatus === status && (
                    <Check size={16} className="mr-2 text-green-500" />
                  )}
                  {status}
                </Button>
              ))}
            </PopoverContent>
          </Popover>

          <Input
            placeholder="Business Unit"
            name="businessUnit"
            value={formData.businessUnit}
            onChange={handleChange}
          />

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between dark:bg-black dark:text-white"
              >
                {formData.projectCriticality || "Select Project Criticality"}{" "}
                <ChevronDown size={16} />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full dark:bg-black">
              {criticalityLevels.map((level) => (
                <Button
                  key={level}
                  variant="ghost"
                  className="w-full flex justify-start"
                  onClick={() =>
                    handleSelectChange("projectCriticality", level)
                  }
                >
                  {formData.projectCriticality === level && (
                    <Check size={16} className="mr-2 text-green-500" />
                  )}
                  {level}
                </Button>
              ))}
            </PopoverContent>
          </Popover>

          <Input
            type="number"
            placeholder="Peak Team Size"
            name="peakTeamSize"
            value={formData.peakTeamSize}
            onChange={handleChange}
          />
          <Input
            type="number"
            placeholder="Customer ID"
            name="customerId"
            value={formData.customerId}
            onChange={handleChange}
            required
          />
          <Input
            placeholder="Customer Name"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            required
          />

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between dark:bg-black dark:text-white"
              >
                {formData.endDate
                  ? format(new Date(formData.endDate), "yyyy-MM-dd")
                  : "Select End Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full">
              <Calendar
                mode="single"
                selected={
                  formData.endDate ? new Date(formData.endDate) : undefined
                }
                onSelect={(date) =>
                  handleSelectChange("endDate", date?.toISOString() || "")
                }
              />
            </PopoverContent>
          </Popover>

          <select
            className="w-full p-2 border rounded"
            value={formData.projectManagerId}
            onChange={(e) =>
              handleSelectChange("projectManagerId", e.target.value)
            }
          >
            <option value="">Select Project Manager</option>
            {managers.map((manager) => (
              <option key={manager.id} value={manager.id}>
                {manager.name}
              </option>
            ))}
          </select>

          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button variant="default" onClick={handleSubmit}>
              Submit
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
