export interface GeneratedQuote {
  text: string;
  hashtags: string[];
  category: 'Vibe & Boundaries' | 'Real Over Image' | 'Independence' | 'Rock & Hustle';
}

export const QUOTE_BANKS = {
  triggers: [
    "people don't match your vibe",
    "the room feels too small",
    "they only listen to noise",
    "the energy turns fake",
    "the door won't open",
    "respect leaves the table",
    "they try to put you in a box",
    "the rules stop making sense",
    "someone asks you to shrink",
    "loyalty stops showing up in action"
  ],
  pivots: [
    "change the people, not the vibe",
    "build your own stage",
    "walk away without explaining",
    "protect your frequency",
    "build your own system",
    "raise the standard and move on",
    "turn up the volume and keep moving",
    "leave the table immediately",
    "choose freedom over approval",
    "stay raw and keep building"
  ],
  contrastsA: [
    "Fake energy gets loud",
    "Everyone polishes the surface",
    "Most people wait for permission",
    "Noise demands attention",
    "Trends fade overnight",
    "Masks look good from a distance",
    "Talk is cheap",
    "Small minds chase approval"
  ],
  contrastsB: [
    "real energy just moves",
    "I prefer the scratch in the paint",
    "I build my own way",
    "momentum speaks for itself",
    "authenticity stays undefeated",
    "the truth hits harder up close",
    "action settles everything",
    "builders chase freedom"
  ],
  punchlines: [
    "Respect is non-negotiable.",
    "Freedom isn't given — it's built.",
    "No boxes. No permission.",
    "Less noise. More action.",
    "Keep the circle small and the standards high.",
    "Code by day. Rock in the notebook by night.",
    "I'm not here to fit in. I'm here to be real.",
    "Not everyone deserves a front-row seat in your life.",
    "Stop explaining your frequency.",
    "Either it's real, or I'm gone."
  ],
  signoffs: [
    "Real over image.",
    "My way — or the highway.",
    "Hello, My Name is Human.",
    "Own your frequency.",
    "Built, not bought.",
    "Zero compromises.",
    "No masks.",
    "Every single day."
  ]
};

// Deterministisk tilfældighed (så du kan lave "Dagens Quote" ud fra dato)
function createRng(seed?: string) {
  if (!seed) return Math.random;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += h << 13;
    h ^= h >>> 7;
    h += h << 3;
    h ^= h >>> 17;
    h += h << 5;
    return (h >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  const value = arr[Math.floor(rng() * arr.length)];
  if (value === undefined) throw new Error("Quote bank is empty");
  return value;
}

export function generateInfiniteQuote(seed?: string): GeneratedQuote {
  const rng = createRng(seed);
  const pattern = Math.floor(rng() * 5);

  let text = '';
  let category: GeneratedQuote['category'] = 'Real Over Image';

  switch (pattern) {
    case 0:
      // "If X, Y." + Punchline + Signoff
      text = `If ${pick(QUOTE_BANKS.triggers, rng)}, ${pick(QUOTE_BANKS.pivots, rng)}.\n\n${pick(QUOTE_BANKS.punchlines, rng)}\n\n${pick(QUOTE_BANKS.signoffs, rng)}`;
      category = 'Vibe & Boundaries';
      break;

    case 1:
      // Kontrast-struktur (A. B.) + Signoff
      text = `${pick(QUOTE_BANKS.contrastsA, rng)}.\n\n${capitalize(pick(QUOTE_BANKS.contrastsB, rng))}.\n\n${pick(QUOTE_BANKS.signoffs, rng)}`;
      category = 'Real Over Image';
      break;

    case 2:
      // Kort og brutal 2-linjer
      text = `${pick(QUOTE_BANKS.punchlines, rng)}\n\n${pick(QUOTE_BANKS.signoffs, rng)}`;
      category = 'Independence';
      break;

    case 3:
      // "When X, Y." + Kontrast
      text = `When ${pick(QUOTE_BANKS.triggers, rng)}, ${pick(QUOTE_BANKS.pivots, rng)}.\n\n${pick(QUOTE_BANKS.contrastsA, rng)} — ${pick(QUOTE_BANKS.contrastsB, rng)}.`;
      category = 'Rock & Hustle';
      break;

    default:
      // 3-delt manifest
      text = `${pick(QUOTE_BANKS.punchlines, rng)}\n\nIf ${pick(QUOTE_BANKS.triggers, rng)}, ${pick(QUOTE_BANKS.pivots, rng)}.\n\n${pick(QUOTE_BANKS.signoffs, rng)}`;
      category = 'Vibe & Boundaries';
      break;
  }

  return {
    text,
    category,
    hashtags: ['#JesperJacobi', '#RealOverImage']
  };
}

// Hent dagens faste quote (samme hele dagen, ny ved midnat)
export function getDailyQuote(date = new Date()): GeneratedQuote {
  const today = date.toISOString().slice(0, 10);
  return generateInfiniteQuote(`jesper-daily-${today}`);
}

// Generér X unikke quotes på én gang
export function generateQuoteBatch(count: number): GeneratedQuote[] {
  if (!Number.isInteger(count) || count < 0 || count > 10000) throw new Error("Quote count must be between 0 and 10000");
  const seen = new Set<string>();
  const results: GeneratedQuote[] = [];
  let attempts = 0;

  while (results.length < count && attempts < count * 5) {
    const q = generateInfiniteQuote();
    if (!seen.has(q.text)) {
      seen.add(q.text);
      results.push(q);
    }
    attempts++;
  }
  return results;
}

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
