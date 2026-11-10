export type Cat = "Music" | "Code" | "Guide" | "Travel" | "Deal";

export type FeedItem = {
  cat: Cat;
  title: string;
  date: string;
  text: string;
  badge?: string;
  code?: string;
};

const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`;

export const IMG: Record<Cat, string> = {
  Music: U("1675292310383-0f4ef53fa3ab"),
  Code: U("1618402802758-41b86a26a962"),
  Guide: U("1594098741133-4b23ad7c3804"),
  Travel: U("1500530855697-b586d89ba3ee"),
  Deal: U("1607082348824-0a96f2a4b9da"),
};

export const FEED: FeedItem[] = [
  { cat: "Deal", title: "Splice Sounds — 3 Months Free", date: "Dec 30, 2026", badge: "100% OFF", code: "JESPER3FREE", text: "Three months of the full sample library on me." },
  { cat: "Guide", title: "Building Your First Synth Patch", date: "Aug 15, 2026", badge: "Medium · 40 min", text: "From an init sound to a usable bass patch." },
  { cat: "Travel", title: "Tomorrowland 2026: Field Guide", date: "Jul 21, 2026", text: "Playing and surviving the festival as a producer." },
  { cat: "Music", title: "Neon Cathedral EP", date: "Jul 19, 2026", text: "Gear and inspiration behind the summer release." },
  { cat: "Code", title: "5 Ableton Shortcuts", date: "Jul 15, 2026", text: "Key combos that make sessions faster." },
  { cat: "Deal", title: "Sweetwater — $50 Off", date: "Nov 29, 2026", badge: "USD50 OFF", code: "JACOBI50", text: "On qualifying studio orders over $499." },
  { cat: "Guide", title: "Budget Acoustic Treatment", date: "Aug 15, 2026", badge: "Medium · 120 min", text: "DIY and smart panels for a bedroom studio." },
  { cat: "Travel", title: "Working From Lisbon", date: "Jul 4, 2026", text: "Why Lisbon works for nomad producers." },
  { cat: "Music", title: "AI in Electronic Production", date: "Jul 9, 2026", text: "Stem separation, generative ideas and more." },
  { cat: "Code", title: "The Freeze Track Hack", date: "Jun 30, 2026", text: "Reclaim CPU without losing editability." },
  { cat: "Guide", title: "Organizing Your Sample Library", date: "Aug 15, 2026", badge: "Easy · 60 min", text: "Find the right sound in seconds." },
  { cat: "Music", title: "Hybrid Analog-Digital Rig", date: "Jun 24, 2026", text: "A tour of the new studio setup." },
];
