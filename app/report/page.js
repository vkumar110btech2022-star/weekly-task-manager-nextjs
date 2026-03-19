"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ReportCard from "@/components/ReportCard";
import { DAYS } from "@/lib/utils";

function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
  };
}

function downloadFile(content, type, filename) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function ReportPage() {
  const router = useRouter();
  const [report, setReport] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [refreshingMetrics, setRefreshingMetrics] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const triggerRefreshAnimation = () => {
    setRefreshingMetrics(true);
    setTimeout(() => setRefreshingMetrics(false), 420);
  };

  const loadReport = useCallback(async () => {
    try {
      setError("");
      const response = await fetch("/api/report", {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "Unable to load report");
      }

      setReport(data.report);
      setTasks(data.tasks || []);
      triggerRefreshAnimation();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const generateReportNow = async () => {
    if (generating) {
      return;
    }

    const startedAt = Date.now();
    const MIN_GENERATING_MS = 900;

    try {
      setGenerating(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/report", {
        method: "POST",
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate report");
      }

      setReport(data.report);
      setTasks(data.tasks || []);
      setMessage("Report updated");
      triggerRefreshAnimation();
    } catch (err) {
      setError(err.message);
    } finally {
      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_GENERATING_MS) {
        await wait(MIN_GENERATING_MS - elapsed);
      }
      setGenerating(false);
    }
  };

  const downloadJSON = () => {
    if (!report) {
      return;
    }
    const payload = JSON.stringify({ report, tasks }, null, 2);
    downloadFile(payload, "application/json", "weekly-report.json");
  };

  const downloadCSV = () => {
    if (!report) {
      return;
    }

    const header = "day,hour,title,status\n";
    const rows = tasks
      .map((task) => `${task.day},${task.hour},\"${(task.title || "").replaceAll('"', '""')}\",${task.status}`)
      .join("\n");

    downloadFile(header + rows, "text/csv;charset=utf-8", "weekly-report.csv");
  };

  return (
    <>
      <Navbar authenticated={true} />
      <main className="report-page">
        <section className="dashboard-top">
          <h1>Weekly Productivity Report</h1>
          <div className="row-actions">
            <button type="button" className="btn btn-ghost" onClick={generateReportNow} disabled={generating}>
              {generating ? "Generating report..." : "Generate Now"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={downloadJSON}>
              Download JSON
            </button>
            <button type="button" className="btn btn-primary" onClick={downloadCSV}>
              Download CSV
            </button>
          </div>
        </section>

        {loading && <p>Loading report...</p>}
        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-success">{message}</p>}

        {!loading && !error && report && (
          <>
            <section className={`report-grid ${refreshingMetrics ? "is-refreshing" : ""}`}>
              <ReportCard label="Total Tasks" value={report.totalTasks} />
              <ReportCard label="Completed Tasks" value={report.completedTasks} />
              <ReportCard label="Missed Tasks" value={report.missedTasks} />
              <ReportCard label="Productivity Score" value={`${report.productivityScore}%`} />
              <ReportCard label="Most Productive Day" value={report.mostProductiveDay || "N/A"} />
              <ReportCard label="Least Productive Day" value={report.leastProductiveDay || "N/A"} />
            </section>

            <section className={`card bar-chart-wrap ${refreshingMetrics ? "is-refreshing" : ""}`}>
              <h3>Completed vs Total Tasks by Day</h3>
              <div className="bar-chart">
                {DAYS.map((day) => {
                  const completed = report.completedByDay?.[day] || 0;
                  const total = report.totalByDay?.[day] || 0;
                  const width = total === 0 ? 0 : Math.round((completed / total) * 100);

                  return (
                    <div key={day} className="bar-row">
                      <span className="bar-label">{day.slice(0, 3)}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${width}%` }} />
                      </div>
                      <span className="bar-value">{`${completed}/${total}`}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
