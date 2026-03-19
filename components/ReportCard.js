"use client";

export default function ReportCard({ label, value }) {
  return (
    <article className="report-card card">
      <p>{label}</p>
      <h3>{value}</h3>
    </article>
  );
}
