// import { getJobPositionData } from "@/lib/data/getJobPositionData";
// import { getCurrentUser } from "@/lib/session";
// import JobTitlesChart from "./JobTitlesChart";

// const ServerWrapper = async () => {
//   const user = await getCurrentUser();

//   if (!user) {
//     return <p className="text-red-500">Error: User not found</p>;
//   }

//   const jobData = await getJobPositionData(user?.role);

//   return <JobTitlesChart data={jobData} />;
// };

// export default ServerWrapper;
