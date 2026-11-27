import { useState } from "react";
import {
  ArrowUpRight,
  Pencil,
  Trash2,
  Check,
  X,
  FileText,
} from "lucide-react";
import JobNotesModal from "./JobNotesModal";

const STATUS_DOT_COLOR = {
  Applied: "#2563eb",
  Interview: "#d97706",
  Offer: "#16a34a",
  Rejected: "#dc2626",
};

function getDaysSince(dateStr) {
  if (!dateStr) return 0;
  const appliedDate = new Date(dateStr);
  if (Number.isNaN(appliedDate.getTime())) return 0;
  const now = new Date();
  const diffMs = now.setHours(0, 0, 0, 0) - appliedDate.setHours(0, 0, 0, 0);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export default function JobCard({ job, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  const [company, setCompany] = useState(job.company);
  const [position, setPosition] = useState(job.position);
  const [link, setLink] = useState(job.link || "");
  const [date, setDate] = useState(job.date || "");
  const [status, setStatus] = useState(job.status || "Applied");
  const [cvVersion, setCvVersion] = useState(job.cvVersion || "");
  const [saving, setSaving] = useState(false);

  const hasNotes = Boolean((job.notes || "").trim());
  const daysSince = getDaysSince(job.date);
  const showFollowUp = job.status === "Applied" && daysSince >= 14;

  const handleSaveRow = async () => {
    if (!company.trim() || !position.trim()) return;
    setSaving(true);
    try {
      await onUpdate(job.id, {
        company: company.trim(),
        position: position.trim(),
        link: link.trim(),
        date,
        status,
        cvVersion: cvVersion.trim(),
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelRow = () => {
    setCompany(job.company);
    setPosition(job.position);
    setLink(job.link || "");
    setDate(job.date || "");
    setStatus(job.status || "Applied");
    setCvVersion(job.cvVersion || "");
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <tr>
        <td>
          <input
            type="text"
            className="inline-input"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
          />
        </td>
        <td>
          <input
            type="text"
            className="inline-input"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </td>
        <td>
          <input
            type="text"
            className="inline-input"
            placeholder="CV version"
            value={cvVersion}
            onChange={(e) => setCvVersion(e.target.value)}
          />
        </td>
        <td>
          <select
            className="inline-input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </td>
        <td>
          <input
            type="date"
            className="inline-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </td>
        <td>
          <input
            type="url"
            className="inline-input"
            placeholder="https://..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
        </td>
        <td>
          <div className="row-actions">
            <button
              type="button"
              className="icon-action-btn"
              onClick={handleSaveRow}
              disabled={saving}
              title="Save"
            >
              <Check size={15} color="#16a34a" />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              onClick={handleCancelRow}
              title="Cancel"
            >
              <X size={15} />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <>
      <tr>
        <td className="cell-role">{job.position}</td>
        <td className="cell-company">{job.company}</td>
        <td>
          {job.cvVersion ? (
            <span
              style={{
                display: "inline-block",
                fontSize: "12px",
                fontWeight: 500,
                color: "#3f3f46",
                backgroundColor: "#f4f4f5",
                border: "1px solid #e4e4e7",
                padding: "2px 8px",
                borderRadius: "4px",
              }}
            >
              {job.cvVersion}
            </span>
          ) : (
            <span style={{ color: "#a1a1aa", fontSize: "12.5px" }}>—</span>
          )}
        </td>
        <td>
          <span className="status-pill">
            <span
              className="status-dot"
              style={{
                backgroundColor: STATUS_DOT_COLOR[job.status] || "#71717a",
              }}
            />
            <span>{job.status}</span>
          </span>
        </td>
        <td
          style={{
            color: "#71717a",
            fontSize: "13px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <span>{job.date || "—"}</span>
            {showFollowUp && (
              <span
                title={`Applied ${daysSince} days ago — consider sending a follow-up`}
                style={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: "#b45309",
                  backgroundColor: "#fffbeb",
                  border: "1px solid #fde68a",
                  padding: "1px 6px",
                  borderRadius: "4px",
                }}
              >
                Follow up
              </span>
            )}
          </div>
        </td>
        <td>
          {job.link ? (
            <a
              href={job.link}
              target="_blank"
              rel="noreferrer"
              className="table-link"
            >
              <span>Open</span>
              <ArrowUpRight size={13} />
            </a>
          ) : (
            <span style={{ color: "#a1a1aa", fontSize: "12.5px" }}>—</span>
          )}
        </td>
        <td>
          <div className="row-actions">
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => setIsNotesOpen(true)}
              title={hasNotes ? "Has notes — click to view/edit" : "Add Notes"}
              style={{
                position: "relative",
                color: hasNotes ? "#09090b" : "#71717a",
                backgroundColor: hasNotes ? "#f4f4f5" : "transparent",
              }}
            >
              <FileText size={14} />
              {hasNotes && (
                <span
                  style={{
                    position: "absolute",
                    top: "4px",
                    right: "4px",
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: "#2563eb",
                  }}
                />
              )}
            </button>
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => setIsEditing(true)}
              title="Edit Row"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              className="icon-action-btn danger"
              onClick={() => onDelete(job.id)}
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </td>
      </tr>

      <JobNotesModal
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
        job={job}
        onSave={onUpdate}
      />
    </>
  );
}