import { useEffect, useState } from "react";

const TIPS = [
  {
    title: "Water at the base",
    body: "Overhead watering keeps leaves wet longer, which is exactly what fungal diseases like early blight and leaf mold need to spread. Aim your hose or drip line at the soil instead.",
  },
  {
    title: "Rotate crop families",
    body: "Planting the same crop family in the same spot year after year lets soil-borne pathogens build up. Rotate nightshades (tomato, potato) with legumes or grains every season.",
  },
  {
    title: "Morning is best",
    body: "Watering in the early morning lets any splash on the leaves dry out quickly in the sun, instead of sitting damp overnight where fungus thrives.",
  },
  {
    title: "Airflow beats crowding",
    body: "Cramped plants trap humid air around the canopy. Proper spacing and occasional pruning of lower leaves keeps air moving and disease pressure down.",
  },
  {
    title: "Scout weekly",
    body: "Most leaf diseases are far easier to manage if caught in the first week. A quick weekly walk through the field catches problems while they're still small.",
  },
  {
    title: "Clean tools, clean field",
    body: "Pruning shears and other tools can carry disease from plant to plant. A quick wipe with rubbing alcohol between plants goes a long way.",
  },
];

// Fills otherwise-empty space in the right rail before a diagnosis exists,
// and keeps offering value even after one does. Auto-rotates, but the
// farmer can also click through manually.
export default function TipsCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * TIPS.length));

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % TIPS.length);
    }, 10000);
    return () => clearInterval(id);
  }, []);

  const tip = TIPS[index];

  return (
    <div className="bg-white/60 border border-soil-300/40 rounded-card p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display font-semibold text-moss-900">Field tip</h3>
        <div className="flex gap-1">
          {TIPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Show tip ${i + 1}`}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === index ? "bg-moss-700" : "bg-soil-300"
              }`}
            />
          ))}
        </div>
      </div>
      <p className="text-sm font-medium text-soil-900 mb-1">{tip.title}</p>
      <p className="text-sm text-soil-700 leading-relaxed">{tip.body}</p>
      <button
        onClick={() => setIndex((i) => (i + 1) % TIPS.length)}
        className="text-xs text-moss-700 font-medium hover:underline mt-3"
      >
        Next tip →
      </button>
    </div>
  );
}