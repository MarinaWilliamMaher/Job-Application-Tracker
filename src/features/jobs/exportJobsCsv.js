function escapeCsvField(value) {
  const str = String(value ?? "");
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportJobsToCsv(jobs, filename = "job-applications.csv") {
  if (!Array.isArray(jobs) || jobs.length === 0) return;

  const headers = [
    "Role",
    "Company",
    "CV Version",
    "Status",
    "Date",
    "Posting Link",
    "Notes",
  ];

  const rows = jobs.map((job) => [
    escapeCsvField(job.position),
    escapeCsvField(job.company),
    escapeCsvField(job.cvVersion || ""),
    escapeCsvField(job.status || "Applied"),
    escapeCsvField(job.date || ""),
    escapeCsvField(job.link || ""),
    escapeCsvField(job.notes || ""),
  ]);

  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCsvField).join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}