"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";
import Select from "react-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "date-fns";

interface Employee {
  id: string;
  name: string;
}

interface Project {
  id: string;
  projectTitle: string;
  endDate: string;
  projectManagerId: string;
  employees: Employee[];
}

export default function EditProjectPage() {
  const router = useRouter();
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/projects/${id}`);
        if (!res.ok) throw new Error("Failed to fetch project details");
        const data = await res.json();
        setProject(data);

        // Safely map over employees only if it's an array
        if (Array.isArray(data.employees)) {
          setSelectedEmployees(data.employees.map((emp: Employee) => emp.id));
        } else {
          console.warn("No employees found in project data");
          setSelectedEmployees([]); // Default to empty array if no employees
        }
      } catch (error) {
        console.error("Error fetching project:", error);
        toast.error("Failed to load project details");
      }
    }

    async function fetchEmployees() {
      try {
        const res = await fetch(`/api/employees`);
        if (!res.ok) throw new Error("Failed to fetch employees");
        const data = await res.json();
        setEmployees(data);
      } catch (error) {
        console.error("Error fetching employees:", error);
        toast.error("Failed to load employees");
      }
    }

    Promise.all([fetchData(), fetchEmployees()]).finally(() =>
      setLoading(false)
    );
  }, [id]);

  async function handleSave() {
    if (!project) return;
    if (new Date(project.endDate) < new Date()) {
      toast.error("End date cannot be in the past");
      return;
    }

    try {
      const formattedDate = new Date(project.endDate).toISOString();
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle: project.projectTitle,
          endDate: formattedDate,
          employees: selectedEmployees,
        }),
      });
      if (!res.ok) throw new Error("Failed to update project");
      toast.success("Project updated successfully");
      router.push("/dashboard/projects");
    } catch (error) {
      console.error("Error saving project:", error);
      toast.error("An error occurred while saving");
    }
  }

  return (
    <div className="p-6 mt-10 max-w-4xl mx-auto bg-white dark:bg-black rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
        Edit Project
      </h1>
      {loading ? (
        <p className="text-center text-gray-500 dark:text-gray-400">
          Loading...
        </p>
      ) : project ? (
        <div className="space-y-4">
          <div>
            <Label>Project Title</Label>
            <Input
              value={project.projectTitle}
              onChange={(e) =>
                setProject({ ...project, projectTitle: e.target.value })
              }
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="date"
              value={project.endDate}
              onChange={(e) =>
                setProject({ ...project, endDate: e.target.value })
              }
            />
          </div>
          <div>
            <Label>Assign Employees</Label>
            <Select
              isMulti
              options={employees.map((emp) => ({
                value: emp.id,
                label: emp.name,
              }))}
              value={employees
                .filter((emp) => selectedEmployees.includes(emp.id))
                .map((emp) => ({ value: emp.id, label: emp.name }))}
              onChange={(selectedOptions) =>
                setSelectedEmployees(
                  selectedOptions.map((option) => option.value)
                )
              }
              className="dark:text-black dark:bg-gray-800 dark:border-gray-700 text-gray-900 bg-white border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:ring-opacity-50"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/projects")}
            >
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      ) : (
        <p className="text-center text-red-500">Project not found</p>
      )}
    </div>
  );
}
