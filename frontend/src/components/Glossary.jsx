import { useState } from "react";

// Short, plain-language definitions for jargon that shows up in diagnosis
// text. Not everyone knows what "chlorothalonil" or "NPK" means, so these
// get a dotted underline in the UI - click one to see a definition and a
// link to learn more.
export const GLOSSARY = {
  fungicide: {
    def: "A spray or powder that kills or stops the growth of fungi on plants.",
    link: "https://en.wikipedia.org/wiki/Fungicide",
  },
  bactericide: {
    def: "A product that kills disease-causing bacteria on plants. Different from a fungicide - bacteria and fungi need different treatments.",
    link: "https://en.wikipedia.org/wiki/Bactericide",
  },
  npk: {
    def: "Nitrogen, Phosphorus, Potassium - the three main nutrients in fertilizer, shown as a ratio like 10-10-10.",
    link: "https://en.wikipedia.org/wiki/Fertilizer",
  },
  oomycete: {
    def: "A water-mold organism that behaves like a fungus and causes diseases like late blight, but needs slightly different treatment than true fungi.",
    link: "https://en.wikipedia.org/wiki/Oomycete",
  },
  chlorothalonil: {
    def: "A common broad-spectrum fungicide used on vegetables and fruit trees, applied before or right as symptoms appear.",
    link: "https://en.wikipedia.org/wiki/Chlorothalonil",
  },
  "copper oxychloride": {
    def: "A copper-based fungicide/bactericide, one of the oldest and most widely available plant disease treatments.",
    link: "https://en.wikipedia.org/wiki/Copper_fungicide",
  },
  "copper hydroxide": {
    def: "A copper-based bactericide, effective against bacterial leaf diseases where antibiotics don't work.",
    link: "https://en.wikipedia.org/wiki/Copper_fungicide",
  },
  "copper-based": {
    def: "Referring to copper fungicides/bactericides - an old, widely available class of plant disease treatment.",
    link: "https://en.wikipedia.org/wiki/Copper_fungicide",
  },
  captan: {
    def: "A contact fungicide (stays on the leaf surface) commonly used on apples and other fruit.",
    link: "https://en.wikipedia.org/wiki/Captan",
  },
  myclobutanil: {
    def: "A systemic fungicide (absorbed into the plant, not just sitting on the surface) used against scab and mildew.",
    link: "https://en.wikipedia.org/wiki/Myclobutanil",
  },
  "thiophanate-methyl": {
    def: "A systemic fungicide absorbed by the plant, used against a range of fungal diseases.",
    link: "https://en.wikipedia.org/wiki/Thiophanate-methyl",
  },
  triazole: {
    def: "A class of systemic fungicides (absorbed into the plant) effective against rust, blight, and mildew.",
    link: "https://en.wikipedia.org/wiki/Triazole",
  },
  strobilurin: {
    def: "A class of fungicides derived from a natural fungus compound, often used preventively before disease shows up.",
    link: "https://en.wikipedia.org/wiki/Strobilurin",
  },
  propiconazole: {
    def: "A triazole-class systemic fungicide used against rust and other fungal leaf diseases.",
    link: "https://en.wikipedia.org/wiki/Propiconazole",
  },
  azoxystrobin: {
    def: "A strobilurin-class fungicide, often applied preventively before disease pressure builds up.",
    link: "https://en.wikipedia.org/wiki/Azoxystrobin",
  },
  tebuconazole: {
    def: "A triazole-class systemic fungicide used against a wide range of fungal crop diseases.",
    link: "https://en.wikipedia.org/wiki/Tebuconazole",
  },
  mancozeb: {
    def: "A widely used contact fungicide that protects the leaf surface it's sprayed on.",
    link: "https://en.wikipedia.org/wiki/Mancozeb",
  },
  metalaxyl: {
    def: "A systemic fungicide specifically effective against oomycetes like late blight, often paired with mancozeb.",
    link: "https://en.wikipedia.org/wiki/Metalaxyl",
  },
  mulch: {
    def: "A layer of material (straw, plastic, wood chips) spread on soil around plants to block weeds, retain moisture, and stop soil from splashing onto leaves.",
    link: "https://en.wikipedia.org/wiki/Mulch",
  },
  canopy: {
    def: "The overall leafy top growth of a plant or group of plants - a 'dense canopy' traps humid air, which many fungal diseases like.",
    link: "https://en.wikipedia.org/wiki/Canopy_(biology)",
  },
  systemic: {
    def: "Describes a treatment that gets absorbed into the plant's tissue, rather than just sitting on the surface like a contact treatment does.",
    link: "https://en.wikipedia.org/wiki/Systemic_pesticide",
  },
};

function Term({ word, def, link }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="underline decoration-dotted decoration-soil-400 underline-offset-2 text-inherit font-inherit"
      >
        {word}
      </button>
      {open && (
        <span className="absolute z-30 left-0 top-full mt-1 w-60 bg-white border border-soil-300 rounded-card shadow-lg p-3 text-xs text-soil-700 normal-case leading-relaxed">
          {def}{" "}
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="text-moss-700 font-medium hover:underline whitespace-nowrap"
          >
            Learn more
          </a>
        </span>
      )}
    </span>
  );
}

// Splits text on any recognized glossary term (case-insensitive, longest
// match first) and wraps each match in a clickable <Term>. Everything else
// renders as plain text, unchanged.
export default function Glossify({ text }) {
  if (!text) return null;

  const keys = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
  const escaped = keys.map((k) => k.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&"));
  const regex = new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");

  const parts = [];
  let lastIndex = 0;
  let match;
  let i = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const matched = match[0];
    const entry = GLOSSARY[matched.toLowerCase()];
    parts.push(<Term key={`term-${i++}`} word={matched} def={entry.def} link={entry.link} />);
    lastIndex = match.index + matched.length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}