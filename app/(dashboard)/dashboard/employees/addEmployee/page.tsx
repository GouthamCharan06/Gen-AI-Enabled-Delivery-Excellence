"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import prisma from "@/lib/prisma"; // Assuming prisma instance is available for DB operations
import { toast } from "react-hot-toast";
const AddEmployeeForm = () => {
  const [managers, setManagers] = useState<string[]>([]);

  // Fetching manager names dynamically
  useEffect(() => {
    const fetchManagers = async () => {
      try {
        const response = await prisma.employee.findMany({
          where: {
            jobRole: "Manager",
          },
          select: {
            fullName: true,
          },
        });
        setManagers(response.map((manager) => manager.fullName));
      } catch (error) {
        console.error("Error fetching managers:", error);
      }
    };

    fetchManagers();
  }, []);
};
const AddEmployee = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    badgeId: "",
    fullName: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    qualification: "",
    address: "",
    skill: "NIL",
    experience: "",
    country: "India",
    state: "Telangana",
    city: "",
    zipCode: "",
    WorkLocation: "",
    department: "",
    employeeType: "",
    WorkType: "Full-time",
    Shift: "Day-shift",
    Company: "DataFactZ",
    jobRole: "",
    JobPosition: "",
    reportingManagerName: "",
    qualificationOther: "",
    otherreportingManagerName: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleQualificationChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = e.target.value;
    setFormData((prevData) => ({
      ...prevData,
      qualification: value,
      qualificationOther: value === "Other" ? prevData.qualificationOther : "",
    }));
  };

  const handleReportingManagerNameChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = e.target.value;
    setFormData((prevData) => ({
      ...prevData,
      reportingManagerName: value,
      otherreportingManagerName:
        value === "Other" ? prevData.otherreportingManagerName : "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Debugging: log the form data
    console.log("Submitting data:", formData); // Log the data before sending

    const formattedDOB = new Date(formData.dob).toISOString().split("T")[0]; // yyyy-mm-dd format

    // Ensure required fields are filled
    if (
      !formData.WorkLocation ||
      !formData.department ||
      !formData.WorkType ||
      !formData.Shift ||
      !formData.Company ||
      !formData.JobPosition
    ) {
      toast.error("Please fill out all required fields.");
      return;
    }

    try {
      const response = await fetch("/api/employee", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          badgeId: parseInt(formData.badgeId),
          fullName: formData.fullName,
          email: `${formData.fullName
            .toLowerCase()
            .replace(" ", ".")}@datafactz.com`,
          phone: formData.phone || "", // Handle empty phone number
          dob: formattedDOB,
          gender: formData.gender,
          qualification:
            formData.qualification === "Other"
              ? formData.qualificationOther
              : formData.qualification,
          skill: formData.skill,
          experience: parseFloat(formData.experience),
          address: formData.address,
          country: formData.country,
          state: formData.state,
          city: formData.city,
          zipCode: parseInt(formData.zipCode),
          WorkLocation: formData.WorkLocation,
          department: formData.department,
          employeeType: formData.employeeType,
          WorkType: formData.WorkType,
          Shift: formData.Shift,
          Company: formData.Company,
          jobRole: formData.jobRole,
          JobPosition: formData.JobPosition,
          reportingManagerName:
            formData.reportingManagerName === "Other"
              ? formData.otherreportingManagerName
              : formData.reportingManagerName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Display toast error for the validation messages
        if (data.error === "Badge ID already exists") {
          toast.error("🚨 Badge ID already exists!");
        } else if (data.error === "Email already exists") {
          toast.error("🚨 Email already exists!");
        } else if (data.error === "All fields are required") {
          toast.error("🚨 All fields are required!");
        } else {
          toast.error(" Failed to add employee.");
        }
      } else {
        toast.success("Employee added successfully!");
      }
    } catch (error) {
      console.error("Error adding employee:", error);
      toast.error(" An unexpected error occurred.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6  rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Add Employee</h2>
      <form onSubmit={handleSubmit}>
        {/* Badge ID */}
        <div className="mb-4">
          <label
            htmlFor="badgeId"
            className="block text-sm font-medium text-gray-700"
          >
            Badge ID
          </label>
          <input
            type="number"
            id="badgeId"
            name="badgeId"
            value={formData.badgeId}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          />
        </div>

        {/* Full Name */}
        <div className="mb-4">
          <label
            htmlFor="fullName"
            className="block text-sm font-medium text-gray-700"
          >
            Full Name
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
            placeholder="Enter full name"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-gray-700"
          >
            Phone number
          </label>
          <input
            type="text"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
            placeholder="Enter Phone Number"
          />
        </div>

        <div className="mb-4">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            Email (must end with @datafactz.com)
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="input mt-1 p-2 w-full border border-gray-300 rounded-md"
            placeholder="Enter employee email"
            required
            pattern="^[a-zA-Z0-9._%+-]+@datafactz\.com$"
            title="Email must end with @datafactz.com"
          />
        </div>

        {/* Date of Birth */}
        <div className="mb-4">
          <label
            htmlFor="dob"
            className="block text-sm font-medium text-gray-700"
          >
            Date of Birth
          </label>
          <input
            type="date"
            id="dob"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          />
        </div>

        {/* Gender */}
        <div className="mb-4">
          <label
            htmlFor="gender"
            className="block text-sm font-medium text-gray-700"
          >
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
        {/* Address */}
        <div className="mb-4">
          <label
            htmlFor="address"
            className="block text-sm font-medium text-gray-700"
          >
            Address
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
            placeholder="Enter address"
          />
        </div>

        {/* Qualification */}
        <div className="mb-4">
          <label
            htmlFor="qualification"
            className="block text-sm font-medium text-gray-700"
          >
            Qualification
          </label>
          <select
            id="qualification"
            name="qualification"
            value={formData.qualification}
            onChange={handleQualificationChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="NIL">Select Qualification</option>
            <option value="B.Tech">B.Tech</option>
            <option value="BBA">BBA</option>
            <option value="HSC/Diploma">HSC/Diploma</option>
            <option value="B.E">B.E</option>
            <option value="M.E">M.E</option>
            <option value="CA">CA</option>
            <option value="B.Com">B.Com</option>
            <option value="M.Com">M.Com</option>
            <option value="BCA">BCA</option>
            <option value="MCA">MCA</option>
            <option value="M.Tech">M.Tech</option>
            <option value="MBA">MBA</option>
            <option value="PG">PG</option>
            <option value="Ph.D">Ph.D</option>
            <option value="B.Sc">B.Sc</option>
            <option value="M.Sc">M.Sc</option>
            <option value="Other">Other</option>
          </select>
          {formData.qualification === "Other" && (
            <input
              type="text"
              id="qualificationOther"
              name="qualificationOther"
              value={formData.qualificationOther}
              onChange={handleChange}
              placeholder="Enter details"
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
            />
          )}
        </div>

        {/* Skill */}
        <div className="mb-4">
          <label
            htmlFor="skill"
            className="block text-sm font-medium text-gray-700"
          >
            Skill
          </label>
          <select
            id="skill"
            name="skill"
            value={formData.skill}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="NIL">Select Skill</option>
            {/* Future options will go here */}
          </select>
        </div>

        {/* Experience */}
        <div className="mb-4">
          <label
            htmlFor="experience"
            className="block text-sm font-medium text-gray-700"
          >
            Experience (in years)
          </label>
          <input
            type="number"
            id="experience"
            name="experience"
            value={formData.experience}
            onChange={handleChange}
            step="0.1"
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          />
        </div>

        {/* Country */}
        <div className="mb-4">
          <label
            htmlFor="country"
            className="block text-sm font-medium text-gray-700"
          >
            Country
          </label>
          <select
            id="country"
            name="country"
            value={formData.country}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="India">India</option>
          </select>
        </div>

        {/* State */}
        <div className="mb-4">
          <label
            htmlFor="state"
            className="block text-sm font-medium text-gray-700"
          >
            State
          </label>
          <select
            id="state"
            name="state"
            value={formData.state}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="Telangana">Telangana</option>
          </select>
        </div>

        {/* City */}
        <div className="mb-4">
          <label
            htmlFor="city"
            className="block text-sm font-medium text-gray-700"
          >
            City
          </label>
          <select
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="">Select City</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Chennai">Chennai</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Bhubaneshwar">Bhubaneshwar</option>
            <option value="Delhi">Delhi</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Chandigarh">Chandigarh</option>
            <option value="Pune">Pune</option>
          </select>
        </div>

        {/* Zipcode */}
        <div className="mb-4">
          <label
            htmlFor="zipCode"
            className="block text-sm font-medium text-gray-700"
          >
            Zipcode
          </label>
          <input
            type="text"
            id="zipCode"
            name="zipCode"
            value={formData.zipCode}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          />
        </div>
        {/* Employee Type */}
        <div className="mb-4">
          <label
            htmlFor="employeeType"
            className="block text-sm font-medium text-gray-700"
          >
            Employee Type
          </label>
          <select
            id="employeeType"
            name="employeeType"
            value={formData.employeeType}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="NIL">Select Employee Type</option>
            <option value="Permanent">Permanent</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
            {/* Future options will go here */}
          </select>
        </div>

        {/*Department*/}
        <div className="mb-4">
          <label
            htmlFor="department"
            className="block text-sm font-medium text-gray-700"
          >
            Department
          </label>
          <select
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="">Select Department</option>
            <option value="IT">IT</option>
            <option value="Network">Network</option>
            <option value="Recruitment">Recruitment</option>
            <option value="Finance">Finance</option>
            <option value="Support">Support</option>
          </select>
        </div>

        {/* Work Location */}
        <div className="mb-4">
          <label
            htmlFor="WorkLocation"
            className="block text-sm font-medium text-gray-700"
          >
            Work Location
          </label>
          <select
            id="WorkLocation"
            name="WorkLocation"
            value={formData.WorkLocation}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="">Select Location</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Chennai">Chennai</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Bhubaneshwar">Bhubaneshwar</option>
            <option value="Delhi">Delhi</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Chandigarh">Chandigarh</option>
            <option value="Pune">Pune</option>
          </select>
        </div>

        {/* Shift */}
        <div className="mb-4">
          <label
            htmlFor="shift"
            className="block text-sm font-medium text-gray-700"
          >
            Shift
          </label>
          <select
            id="shift"
            name="shift"
            value={formData.Shift}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="Day-shift">Day-shift</option>
            <option value="Night-shift">Night-shift</option>
          </select>
        </div>

        {/* Company */}
        <div className="mb-4">
          <label
            htmlFor="company"
            className="block text-sm font-medium text-gray-700"
          >
            Company
          </label>
          <select
            id="company"
            name="company"
            value={formData.Company}
            onChange={handleChange}
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="DataFactZ">DataFactZ</option>
          </select>
        </div>

        {/* Job Role */}
        <div className="mb-4">
          <label
            htmlFor="jobRole"
            className="block text-sm font-medium text-gray-700"
          >
            Job Role
          </label>
          <select
            id="jobRole"
            name="jobRole"
            value={formData.jobRole}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="">Select Job Role</option>
            <option value="Developer">Developer</option>
            <option value="Admin (HR)">Admin (HR)</option>
            <option value="Manager">Manager</option>
          </select>
        </div>

        {/* Job Position */}
        <div className="mb-4">
          <label
            htmlFor="JobPosition"
            className="block text-sm font-medium text-gray-700"
          >
            Job Position
          </label>
          <input
            type="text"
            id="JobPosition"
            name="JobPosition"
            value={formData.JobPosition}
            onChange={handleChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
            placeholder="Enter job position"
          />
        </div>

        {/* Reporting Manager */}
        <div className="mb-4">
          <label
            htmlFor="reportingManagerName"
            className="block text-sm font-medium text-gray-700"
          >
            Reporting Manager
          </label>
          <select
            id="reportingManagerName"
            name="reportingManagerName"
            value={formData.reportingManagerName}
            onChange={handleReportingManagerNameChange}
            required
            className="mt-1 p-2 w-full border border-gray-300 rounded-md"
          >
            <option value="">Select Reporting Manager</option>
            <option value="US Management">US Management</option>
            <option value="Shashi Parvathaneni">Shashi Parvathaneni</option>
            <option value="Ramakrishna Gurunanadham">
              Ramakrishna Gurunanadham
            </option>
            <option value="Varaprasad Acharya">Varaprasad Acharya</option>
            <option value="Other">Other</option>
          </select>
          {formData.reportingManagerName === "Other" && (
            <input
              type="text"
              id="otherreportingManagerName"
              name="otherreportingManagerName"
              value={formData.otherreportingManagerName}
              onChange={handleChange}
              placeholder="Enter details"
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
            />
          )}
        </div>

        {/* Submit and Cancel Buttons */}
        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => router.push("/dashboard/employees")}
            className="bg-gray-500 text-white px-4 py-2 rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded-md"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEmployee;
