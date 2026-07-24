// Signature visual element: a field-gauge dial that reads like the analog
// moisture/pressure gauges farmers already use, rather than a generic
// progress bar. The needle sweeps from "uncertain" to "confident".
export default function ConfidenceGauge({ confidence, healthy }) {
  const pct = Math.round(confidence * 100);
  const angle = -90 + pct * 1.8; // -90deg (0%) to +90deg (100%)
  const color = healthy ? "#4C7A45" : pct > 70 ? "#BC5A38" : "#DDA92C";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 120" className="w-40 h-24">
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#E3D9C4"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * 251} 251`}
        />
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="35"
          stroke="#2E2015"
          strokeWidth="3"
          strokeLinecap="round"
          transform={`rotate(${angle} 100 100)`}
        />
        <circle cx="100" cy="100" r="6" fill="#2E2015" />
      </svg>
      <div className="font-data text-2xl font-medium -mt-1" style={{ color }}>
        {pct}%
      </div>
      <div className="text-xs text-soil-500 uppercase tracking-wide">model confidence</div>
    </div>
  );
}
