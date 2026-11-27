import { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function JobNotesModal({ isOpen, onClose, job, onSave }) {
  const [notesText, setNotesText] = useState(job?.notes || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNotesText(job?.notes || "");
  }, [job]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(job.id, { notes: notesText.trim() });
      onClose();
    } finally {
      setSaving(false);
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
          <div>
            <h3>Notes — {job.position}</h3>
            <p style={{ fontSize: "12.5px", color: "#71717a", marginTop: "2px" }}>
              {job.company}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close notes modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Interview & Application Notes</label>
            <textarea
              rows={5}
              className="form-input"
              placeholder="Write interview dates, contact details, questions asked, or expectations..."
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              autoFocus
              style={{ resize: "vertical" }}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-dark-sm" disabled={saving}>
              {saving ? "Saving..." : "Save Notes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}