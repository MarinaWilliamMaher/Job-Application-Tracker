import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { Search, Plus, Download } from "lucide-react";
import { db } from "../firebase/config";
import { exportJobsToCsv } from "../features/jobs/exportJobsCsv";
import Navbar from "../components/Navbar";
import AddJobForm from "../features/jobs/AddJobForm";
import JobCard from "../features/jobs/JobCard";

function needsFollowUp(job) {
  if (job.status !== "Applied" || !job.date) return false;
  const appliedDate = new Date(job.date);
  if (Number.isNaN(appliedDate.getTime())) return false;
  const now = new Date();
  const diffDays = Math.floor(
    (now.setHours(0, 0, 0, 0) - appliedDate.setHours(0, 0, 0, 0)) /
      (1000 * 60 * 60 * 24)
  );
  return diffDays >= 14;
}

export default function Home() {
  const { user } = useSelector((state) => state.auth);
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [toast, setToast] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchJobs = useCallback(async () => {
    if (!user?.uid) return;
    setLoadingJobs(true);
    try {
      const q = query(collection(db, "jobs"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      list.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      setJobs(list);
    } catch (err) {
      console.error("Error loading jobs:", err);
    } finally {
      setLoadingJobs(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleJobAdded = (job) => {
    setJobs((prev) => [job, ...prev]);
    showToast(`Added ${job.position} at ${job.company}`);
  };

  const handleUpdateJob = async (jobId, updatedData) => {
    const jobRef = doc(db, "jobs", jobId);
    await updateDoc(jobRef, updatedData);
    setJobs((prev) =>
      prev.map((item) => (item.id === jobId ? { ...item, ...updatedData } : item))
    );
    showToast("Changes saved");
  };

  const handleDeleteJob = async (jobId) => {
    await deleteDoc(doc(db, "jobs", jobId));
    setJobs((prev) => prev.filter((item) => item.id !== jobId));
    showToast("Application deleted");
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Follow-up"
        ? needsFollowUp(job)
        : job.status === statusFilter);
    const queryText = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !queryText ||
      (job.company || "").toLowerCase().includes(queryText) ||
      (job.position || "").toLowerCase().includes(queryText) ||
      (job.cvVersion || "").toLowerCase().includes(queryText);
    return matchesStatus && matchesSearch;
  });

  const totalCount = jobs.length;
  const appliedCount = jobs.filter((j) => j.status === "Applied").length;
  const interviewCount = jobs.filter((j) => j.status === "Interview").length;
  const offerCount = jobs.filter((j) => j.status === "Offer").length;
  const respondedCount = jobs.filter(
    (j) => j.status === "Interview" || j.status === "Offer"
  ).length;
  const responseRate =
    totalCount > 0 ? Math.round((respondedCount / totalCount) * 100) : 0;

  return (
    <div>
      <Navbar />

      <main className="dashboard-container">
        <div className="page-header">
          <div>
            <h1>Job Applications</h1>
            <p>Pipeline overview and submitted roles</p>
          </div>

          <button
            type="button"
            className="btn-dark-sm"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={14} />
            <span>New Application</span>
          </button>
        </div>

        <section className="metrics-strip">
          <div className="metric-cell">
            <div className="metric-label">Total</div>
            <div className="metric-value">{totalCount}</div>
          </div>
          <div className="metric-cell">
            <div className="metric-label">Applied</div>
            <div className="metric-value">{appliedCount}</div>
          </div>
          <div className="metric-cell">
            <div className="metric-label">Interview</div>
            <div className="metric-value">{interviewCount}</div>
          </div>
          <div className="metric-cell">
            <div className="metric-label">Offer</div>
            <div className="metric-value">{offerCount}</div>
          </div>
          <div className="metric-cell">
            <div className="metric-label">Response Rate</div>
            <div className="metric-value">{responseRate}%</div>
          </div>
        </section>

        {toast && <div className="success-alert">{toast}</div>}

        <section className="table-panel">
          <div className="panel-toolbar">
            <div className="segmented-tabs">
              {["All", "Applied", "Interview", "Offer", "Rejected", "Follow-up"].map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`seg-tab ${statusFilter === tab ? "active" : ""}`}
                    onClick={() => setStatusFilter(tab)}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap",
              }}
            >
              <div className="search-box">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Role, company, or CV..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="btn-secondary-sm"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  height: "31px",
                }}
                onClick={() => exportJobsToCsv(filteredJobs)}
                disabled={filteredJobs.length === 0}
                title="Download visible applications as CSV"
              >
                <Download size={13} />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {loadingJobs ? (
            <div className="empty-state">Loading records...</div>
          ) : filteredJobs.length === 0 ? (
            <div className="empty-state">
              {jobs.length === 0
                ? "No applications recorded yet. Click 'New Application' to add one."
                : "No records match your current filter."}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="jobs-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Company</th>
                    <th>CV</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Posting</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      onUpdate={handleUpdateJob}
                      onDelete={handleDeleteJob}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <AddJobForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onJobAdded={handleJobAdded}
      />
    </div>
  );
}