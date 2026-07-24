import { useEffect, useState } from "react";
import { diagnoseApi } from "../api/client";

function StatCard({ label, value, sub, accent }) {
  const accentClasses = {
    moss: "border-moss-500/30 bg-moss-50 text-moss-900",
    wheat: "border-wheat-500/30 bg-wheat-100/60 text-soil-900",
    clay: "border-clay-500/30 bg-clay-100/60 text-clay-700",
    soil: "border-soil-300/40 bg-white/60 text-soil-900",
  };
  return (
    <div className={`rounded-card border p-4 ${accentClasses[accent]}`}>
      <p className="text-xs uppercase tracking-wide text-soil-500 mb-1">{label}</p>
      <p className="font-data text-2xl font-medium leading-tight">{value}</p>
      {sub && <p className="text-xs text-soil-500 mt-1">{sub}</p>}
    </div>
  );
}

// A quick "at a glance" strip built from the farmer's own scan history.
// Fills the top of the dashboard with something more useful than blank
// space, and gives them a reason to keep scanning (their healthy rate).
export default function StatsOverview() {
  const [records, setRecords] = useState(null);

  useEffect(() => {
    diagnoseApi
      .history()
      .then(setRecords)
      .catch(() => setRecords([]));
  }, []);

  if (records === null) return null;

  if (records.length === 0) {
    return (
      <div className="rounded-card border border-soil-300/40 bg-white/40 px-5 py-4 mb-8 text-sm text-soil-500">
        Your field overview will appear here once you scan your first leaf.
      </div>
    );
  }

  const total = records.length;
  const healthy = records.filter((r) => r.disease?.toLowerCase() === "healthy").length;
  const healthyRate = Math.round((healthy / total) * 100);

  const issueCounts = {};
  records
    .filter((r) => r.disease?.toLowerCase() !== "healthy")
    .forEach((r) => {
      issueCounts[r.disease] = (issueCounts[r.disease] || 0) + 1;
    });
  const topIssueEntry = Object.entries(issueCounts).sort((a, b) => b[1] - a[1])[0];

  const latest = records[0];

  return (
    <div className="grid sm:grid-cols-4 gap-3 mb-8">
      <StatCard label="Total scans" value={total} accent="soil" />
      <StatCard
        label="Healthy rate"
        value={`${healthyRate}%`}
        sub={`${healthy} of ${total} healthy`}
        accent="moss"
      />
      <StatCard
        label="Most common issue"
        value={topIssueEntry ? topIssueEntry[0] : "None yet"}
        sub={topIssueEntry ? `${topIssueEntry[1]} occurrence${topIssueEntry[1] > 1 ? "s" : ""}` : "Keep it up"}
        accent={topIssueEntry ? "clay" : "moss"}
      />
      <StatCard
        label="Last scan"
        value={latest.crop}
        sub={new Date(latest.createdAt).toLocaleDateString()}
        accent="wheat"
      />
    </div>
  );
}