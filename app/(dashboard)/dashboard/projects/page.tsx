// "use client";

// import { useState, useEffect } from "react";
// import toast from "react-hot-toast";
// import { useRouter } from "next/navigation";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";

// interface Project {
//   id: string;
//   projectId: string;
//   projectTitle: string;
//   description: string;
//   projectStatus: string;
//   businessUnit: string;
//   projectCriticality: string;
//   peakTeamSize: number;
//   customerId: number;
//   customerName: string;
//   startDate: string;
//   endDate: string;
//   projectManager: { name: string; image?: string } | null;
// }

// export default function ProjectsPage() {
//   const [projects, setProjects] = useState<Project[]>([]);
//   const [userRole, setUserRole] = useState<string | null>(null);
//   const router = useRouter();

//   // Fetch user and projects
//   useEffect(() => {
//     async function fetchUserAndProjects() {
//       try {
//         const userResponse = await fetch("/api/getUser");
//         const user = await userResponse.json();
//         if (user?.role) {
//           setUserRole(user.role);
//         }

//         const response = await fetch("/api/projects");
//         const data = await response.json();
//         console.log("Projects data: ", data);
//         if (Array.isArray(data)) {
//           setProjects(data);
//         } else {
//           console.error("Unexpected response:", data);
//           toast.error("Failed to fetch projects");
//         }
//       } catch (error) {
//         console.error("Fetch error:", error);
//         toast.error("Failed to fetch projects");
//       }
//     }

//     fetchUserAndProjects();
//   }, [router]); // 🔥 Ensures projects re-fetch when navigating back

//   return (
//     <div className="p-6 max-w-6xl mx-auto">
//       <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-4">
//         Projects
//       </h1>

//       {userRole === "MANAGER" && (
//         <div className="text-right mb-4">
//           <Button
//             variant="default"
//             onClick={() => router.push("/dashboard/projects/add")}
//           >
//             Add Project
//           </Button>
//         </div>
//       )}

//       <div className="relative bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md overflow-x-auto">
//         <Table className="min-w-full">
//           <TableHeader className="whitespace-nowrap">
//             <TableRow>
//               <TableHead>Project ID</TableHead>
//               <TableHead>Title</TableHead>
//               <TableHead>Description</TableHead>
//               <TableHead>Manager</TableHead>
//               <TableHead>Start Date</TableHead>
//               <TableHead>End Date</TableHead>
//               <TableHead>Status</TableHead>
//               <TableHead>Business Unit</TableHead>
//               <TableHead>Criticality</TableHead>
//               <TableHead>Peak Team Size</TableHead>
//               <TableHead>Customer ID</TableHead>
//               <TableHead>Customer Name</TableHead>
//               <TableHead>Actions</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {projects.length === 0 ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={13}
//                   className="text-center text-gray-500 dark:text-gray-400"
//                 >
//                   No active projects
//                 </TableCell>
//               </TableRow>
//             ) : (
//               projects.map((project) => (
//                 <TableRow key={project.id}>
//                   <TableCell>{project.projectId}</TableCell>
//                   <TableCell>{project.projectTitle}</TableCell>
//                   <TableCell>{project.description}</TableCell>
//                   <TableCell>
//                     {typeof project.projectManager === "string"
//                       ? project.projectManager // If it's already a string (e.g., "Unknown")
//                       : project.projectManager?.name || "No Manager Assigned"}
//                   </TableCell>

//                   <TableCell>
//                     {new Date(project.startDate).toLocaleDateString("en-GB")}
//                   </TableCell>
//                   <TableCell>
//                     {new Date(project.endDate).toLocaleDateString("en-GB")}
//                   </TableCell>

//                   <TableCell>
//                     <Badge>{project.projectStatus}</Badge>
//                   </TableCell>
//                   <TableCell>{project.businessUnit}</TableCell>
//                   <TableCell>{project.projectCriticality}</TableCell>
//                   <TableCell>{project.peakTeamSize}</TableCell>
//                   <TableCell>{project.customerId}</TableCell>
//                   <TableCell>{project.customerName}</TableCell>
//                   <TableCell>
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={() =>
//                         router.push(`/dashboard/projects/edit/${project.id}`)
//                       }
//                     >
//                       Edit
//                     </Button>
//                   </TableCell>
//                 </TableRow>
//               ))
//             )}
//           </TableBody>
//         </Table>
//       </div>
//     </div>
//   );
// }

"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Project {
  id: string;
  projectId: string;
  projectTitle: string;
  description: string;
  projectStatus: string;
  businessUnit: string;
  projectCriticality: string;
  peakTeamSize: number;
  customerId: number;
  customerName: string;
  startDate: string;
  endDate: string;
  projectManager: { name: string; image?: string } | null;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();

  // Fetch user and projects
  useEffect(() => {
    async function fetchUserAndProjects() {
      try {
        const userResponse = await fetch("/api/getUser");
        const user = await userResponse.json();
        if (user?.role) {
          setUserRole(user.role);
        }

        const response = await fetch("/api/projects");
        const data = await response.json();
        console.log("Projects data: ", data);
        if (Array.isArray(data)) {
          setProjects(data);
        } else {
          console.error("Unexpected response:", data);
          toast.error("Failed to fetch projects");
        }
      } catch (error) {
        console.error("Fetch error:", error);
        toast.error("Failed to fetch projects");
      }
    }

    fetchUserAndProjects();
  }, [router]); // 🔥 Ensures projects re-fetch when navigating back

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-4">
        Projects
      </h1>

      {userRole === "MANAGER" && (
        <div className="text-right mb-4">
          <Button
            variant="default"
            onClick={() => router.push("/dashboard/projects/add")}
          >
            Add Project
          </Button>
        </div>
      )}

      <div className="relative bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md overflow-x-auto">
        <Table className="min-w-full">
          <TableHeader className="whitespace-nowrap">
            <TableRow>
              <TableHead>Project ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Business Unit</TableHead>
              <TableHead>Criticality</TableHead>
              <TableHead>Peak Team Size</TableHead>
              <TableHead>Customer ID</TableHead>
              <TableHead>Customer Name</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={13}
                  className="text-center text-gray-500 dark:text-gray-400"
                >
                  No active projects
                </TableCell>
              </TableRow>
            ) : (
              projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>{project.projectId}</TableCell>
                  <TableCell>{project.projectTitle}</TableCell>
                  <TableCell>{project.description}</TableCell>
                  <TableCell>
                    {project.projectManager?.name || "No Manager Assigned"}
                  </TableCell>

                  <TableCell>
                    {new Date(project.startDate).toLocaleDateString("en-GB")}
                  </TableCell>
                  <TableCell>
                    {new Date(project.endDate).toLocaleDateString("en-GB")}
                  </TableCell>

                  <TableCell>
                    <Badge>{project.projectStatus}</Badge>
                  </TableCell>
                  <TableCell>{project.businessUnit}</TableCell>
                  <TableCell>{project.projectCriticality}</TableCell>
                  <TableCell>{project.peakTeamSize}</TableCell>
                  <TableCell>{project.customerId}</TableCell>
                  <TableCell>{project.customerName}</TableCell>
                  <TableCell>
                    {/* Only show edit button for managers */}
                    {userRole === "MANAGER" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          router.push(`/dashboard/projects/edit/${project.id}`)
                        }
                      >
                        Edit
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
