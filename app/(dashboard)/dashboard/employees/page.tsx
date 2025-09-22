import dynamic from "next/dynamic";
import Container from "@/components/Common/Container";
import TableWrapper from "@/components/Common/TableWrapper";
import { getAllEmployees } from "@/lib/data/getEmployeeData";
import Link from "next/link"; // Import Link for client-side navigation

// Dynamically import Client Components
const EmployeesTable = dynamic(() => import("./EmployeesTable"), {
  ssr: false,
});

export default async function AdminUsersPage() {
  const employees = await getAllEmployees();

  return (
    <Container>
      <div className="flex justify-between items-center mb-4 mt-2">
        <h1 className="text-xl font-bold">Employee Details</h1>
        {/* Enhanced Add Employee button */}
        <Link href="/dashboard/employees/addEmployee">
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all">
            Add Employee
          </button>
        </Link>
      </div>
      <TableWrapper title="Employee details">
        <EmployeesTable employees={employees} />
      </TableWrapper>
    </Container>
  );
}
