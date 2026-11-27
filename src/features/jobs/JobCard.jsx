import { useState } from "react";
import { ArrowUpRight, Pencil, Trash2, Check, X } from "lucide-react";

const STATUS_DOT_COLOR = {
  Applied: "#2563eb",
  Interview: "#d97706",
  Offer: "#16a34a",
  Rejected: "#dc2626",
};

export default function JobCard({ job, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [company, setCompany] = useState(job.company);
  const [position, setPosition] = useState(job.position);
  const [link, setLink] = useState(job.link || "");
  const [date, setDate] = useState(job.date || "");
  const [status, setStatus] = useState(job.status || "Applied");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!company.trim() || !position.trim()) return;
    setSaving(true);
    try {
      await onUpdate(job.id, {
        company: company.trim(),
        position: position.trim(),
        link: link.trim(),
        date,
        status,
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setCompany(job.company);
    setPosition(job.position);
    setLink(job.link || "");
    setDate(job.date || "");
    setStatus(job.status || "Applied");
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
              onClick={handleSave}
              disabled={saving}
              title="Save"
            >
              <Check size={15} color="#16a34a" />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              onClick={handleCancel}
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
    <tr>
      <td className="cell-role">{job.position}</td>
      <td className="cell-company">{job.company}</td>
      <td>
        <span className="status-pill">
          <span
            className="status-dot"
            style={{ backgroundColor: STATUS_DOT_COLOR[job.status] || "#71717a" }}
          />
          <span>{job.status}</span>
        </span>
      </td>
      <td style={{ color: "#71717a", fontSize: "13px", fontVariantNumeric: "tabular-nums" }}>
        {job.date || "—"}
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
            onClick={() => setIsEditing(true)}
            title="Edit"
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
  );
}