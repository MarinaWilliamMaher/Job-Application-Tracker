import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { X } from "lucide-react";
import { db } from "../../firebase/config";

export default function AddJobForm({ isOpen, onClose, onJobAdded }) {
  const { user } = useSelector((state) => state.auth);
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [link, setLink] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [status, setStatus] = useState("Applied");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    setError("");

    try {
      const newJob = {
        userId: user.uid,
        company: company.trim(),
        position: position.trim(),
        link: link.trim(),
        date,
        status,
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, "jobs"), newJob);

      if (onJobAdded) {
        onJobAdded({ id: docRef.id, ...newJob });
      }

      setCompany("");
      setPosition("");
      setLink("");
      setStatus("Applied");
      onClose();
    } catch (err) {
      console.error("Error adding job:", err);
      setError("Failed to save job. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3>Add New Application</h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="modal-form-grid">
            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Vodafone, Valeo"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Frontend Developer"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Job Link</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://linkedin.com/jobs/..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Application Date</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                className="form-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel-sm" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-save-sm"
              disabled={submitting}
              style={{ padding: "8px 16px", fontSize: "13px" }}
            >
              {submitting ? "Saving..." : "+ Save Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}