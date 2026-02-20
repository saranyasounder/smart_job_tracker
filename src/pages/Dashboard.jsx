import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("APPLIED");
  const [stats, setStats] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch Jobs
  const fetchJobs = async () => {
    try {
      const res = await axios.get("http://localhost:4000/jobs", {
        headers,
      });
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    }
  };

  // Fetch Stats
  const fetchStats = async () => {
    try {
      const res = await axios.get("http://localhost:4000/jobs/stats", {
        headers,
      });
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  // Create Job
  const createJob = async () => {
    if (!company || !role) return;

    try {
      await axios.post(
        "http://localhost:4000/jobs",
        { company, role, status },
        { headers }
      );

      setCompany("");
      setRole("");
      setStatus("APPLIED");

      fetchJobs();
      fetchStats();
    } catch (err) {
      console.error("Error creating job:", err);
    }
  };

  // Update Job
  const updateJob = async (id, newStatus) => {
    try {
      await axios.put(
        `http://localhost:4000/jobs/${id}`,
        { status: newStatus },
        { headers }
      );

      fetchJobs();
      fetchStats();
    } catch (err) {
      console.error("Error updating job:", err);
    }
  };

  // Delete Job
  const deleteJob = async (id) => {
    try {
      await axios.delete(`http://localhost:4000/jobs/${id}`, {
        headers,
      });

      fetchJobs();
      fetchStats();
    } catch (err) {
      console.error("Error deleting job:", err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800">
            Smart Job Tracker
          </h1>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.reload();
            }}
            className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {stats.map((item) => (
            <div
              key={item.status}
              className="bg-white shadow-md rounded-xl p-6 text-center"
            >
              <h2 className="text-gray-500 text-sm uppercase">
                {item.status}
              </h2>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {item._count.status}
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
<div className="bg-white shadow-md rounded-xl p-6 mb-10">
  <h2 className="text-2xl font-semibold mb-6">
    Application Overview
  </h2>

  <div style={{ width: "100%", height: 300 }}>
    <ResponsiveContainer>
      <BarChart data={stats}>
        <XAxis dataKey="status" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="_count.status" fill="#3b82f6" />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>
  <select
    value={filter}
    onChange={(e) => setFilter(e.target.value)}
    className="border rounded-lg px-4 py-2"
  >
    <option value="ALL">All</option>
    <option value="APPLIED">Applied</option>
    <option value="INTERVIEW">Interview</option>
    <option value="OFFER">Offer</option>
    <option value="REJECTED">Rejected</option>
  </select>

  <input
    type="text"
    placeholder="Search company..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="border rounded-lg px-4 py-2 w-full md:w-64"
  />

</div>

        {/* Add Job Card */}
        <div className="bg-white shadow-md rounded-xl p-6 mb-10">
          <h2 className="text-2xl font-semibold mb-6">Add New Job</h2>

          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <input
              type="text"
              placeholder="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border rounded-lg px-4 py-2"
            >
              <option value="APPLIED">APPLIED</option>
              <option value="INTERVIEW">INTERVIEW</option>
              <option value="OFFER">OFFER</option>
              <option value="REJECTED">REJECTED</option>
            </select>

            <button
              onClick={createJob}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Add
            </button>
          </div>
        </div>

        {/* Jobs List */}
        <div className="bg-white shadow-md rounded-xl p-6">
          <h2 className="text-2xl font-semibold mb-6">Your Jobs</h2>

          <div className="space-y-4">
            {jobs
  .filter((job) =>
    filter === "ALL" ? true : job.status === filter
  )
  .filter((job) =>
    job.company.toLowerCase().includes(search.toLowerCase())
  )
  .map((job) => (
              <div
                key={job.id}
                className="flex justify-between items-center border-b pb-4"
              >
                <div>
                  <p className="text-lg font-semibold text-gray-800">
                    {job.company}
                  </p>
                  <p className="text-gray-500">{job.role}</p>
                </div>

                <div className="flex items-center gap-4">
                  <select
                    value={job.status}
                    onChange={(e) =>
                      updateJob(job.id, e.target.value)
                    }
                    className="border rounded-lg px-3 py-1"
                  >
                    <option value="APPLIED">APPLIED</option>
                    <option value="INTERVIEW">INTERVIEW</option>
                    <option value="OFFER">OFFER</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>

                  <button
                    onClick={() => deleteJob(job.id)}
                    className="bg-red-500 text-white px-4 py-1 rounded-lg hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;