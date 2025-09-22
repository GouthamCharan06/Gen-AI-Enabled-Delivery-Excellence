import { useEffect, useState } from "react";
import { Employee } from "@prisma/client"; // Import Employee type
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type ProfileModalProps = {
  userEmail: string; // Only pass email, as Employee table uses it
  onClose: () => void;
};

const ProfileModal = ({ userEmail, onClose }: ProfileModalProps) => {
  const [employee, setEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await fetch(`/api/employee?email=${userEmail}`);
        const data = await response.json();
        if (data) setEmployee(data);
      } catch (error) {
        console.error("Error fetching employee data:", error);
      }
    };

    if (userEmail) fetchEmployee();
  }, [userEmail]);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Profile</DialogTitle>
          <DialogDescription>View your profile details</DialogDescription>
        </DialogHeader>
        {employee ? (
          <div className="space-y-4">
            <div>
              <label>Badge ID</label>
              <Input value={employee.badgeId} disabled />
            </div>
            <div>
              <label>Full Name</label>
              <Input value={employee.fullName} disabled />
            </div>
            <div>
              <label>Work Email</label>
              <Input value={employee.email} disabled />
            </div>
            <div>
              <label>Department</label>
              <Input value={employee.department} disabled />
            </div>
            <div>
              <label>Job Position</label>
              <Input value={employee.JobPosition} disabled />
            </div>
            <div>
              <label>Reporting Manager</label>
              <Input value={employee.reportingManagerName} disabled />
            </div>
          </div>
        ) : (
          <p>Loading...</p>
        )}
        <Button onClick={onClose}>Close</Button>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileModal;
