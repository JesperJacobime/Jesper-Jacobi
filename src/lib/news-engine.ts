// Pure helpers for turning RSS news into Live Feed posts (shared with tests).
export type NewsCat = "programming" | "music" | "travel-hacking";
export const NEWS_FEEDS: { url: string; category: NewsCat; source: string }[] = [
  { url: "https://www.billboard.com/feed/", category: "music", source: "Billboard" },
  { url: "https://loudwire.com/feed/", category: "music", source: "Loudwire" },
  { url: "https://hnrss.org/frontpage", category: "programming", source: "Hacker News" },
  { url: "https://dev.to/feed", category: "programming", source: "DEV Community" },
  { url: "https://onemileatatime.com/feed/", category: "travel-hacking", source: "One Mile at a Time" },
];
const TITLES: Record<NewsCat, string[]> = {
  music: ["{topic}: What Independent Artists & Producers Need to Know Right Now", "Inside the Shift: {topic} and the Modern Streaming Economy", "{topic} — Breaking Down the Impact on Rock, Releases & Royalties"],
  programming: ["{topic}: Key Takeaways for Full-Stack Builders & Indie Founders", "How {topic} Shapes Modern Web Automation and Fast Execution", "{topic} — Engineering Insights & Real-World Stack Impact"],
  "travel-hacking": ["{topic}: How Smart Travelers Maximize Points & Global Mobility", "Travel Arbitrage Alert: {topic} Explained for Frequent Flyers", "{topic} — Strategy Breakdown for High-Value Routes & Stays"],
};
const INTROS: Record<NewsCat, string[]> = {
  music: ["The global music landscape moves fast, and recent developments around {topic} highlight how distribution, artist leverage, and listener discovery are evolving.", "New industry signals surrounding {topic} point to a critical turning point for independent songwriters, studio producers, and digital-first labels."],
  programming: ["In modern software engineering, staying ahead means spotting structural shifts early—and {topic} is currently drawing serious attention across the developer ecosystem.", "Builders shipping web apps and automated pipelines are closely tracking {topic} as speed, lean infrastructure, and smart workflows become non-negotiable."],
  "travel-hacking": ["Global travel hacking comes down to timing, program rules, and spotting asymmetric value—which makes the latest update on {topic} worth immediate attention.", "Whether optimizing international flight routes or long-stay hotel bookings, {topic} introduces new variables for points-savvy travelers."],
};
const TAKES: Record<NewsCat, string[]> = {
  music: ["Streaming numbers are only half the game. True leverage comes from owning your masters, building direct listener funnels, and pairing authentic sound with smart digital tools.", "Whether recording raw guitars in the studio or testing new release strategies online, artists who understand both the creative craft and the royalty math always win long term."],
  programming: ["Complex tech stacks slow down execution. The real advantage belongs to solo builders who combine clean UI, automated databases, and continuous 24/7 workflows that scale globally.", "Good engineering turns manual work into compound assets—build once, automate the loop, and let real user engagement drive organic reach."],
  "travel-hacking": ["Living and working across borders teaches you one rule fast: never pay retail when loyalty points, flexible dates, and smart transfer partners unlock better comfort for less.", "The best travel setup blends reliable coworking hubs, strategic point redemptions, and zero wasted friction between flights and stays."],
};

export function decodeEntities(s: string) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]*>?/gm, "").replace(/\s+/g, " ").trim();
}
export type NewsItem = { title: string; link: string; desc: string };
export function parseRss(xml: string, max = 3): NewsItem[] {
  const out: NewsItem[] = [];
  for (const m of xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)) {
    const b = m[1] ?? "";
    const title = decodeEntities(b.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
    const link = decodeEntities(b.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "");
    const desc = decodeEntities(b.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? "").slice(0, 320);
    if (title && /^https?:\/\//.test(link)) out.push({ title, link, desc });
    if (out.length >= max) break;
  }
  return out;
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)] as T;
export function buildPost(item: NewsItem, category: NewsCat, source: string) {
  const intro = pick(INTROS[category]).replace("{topic}", item.title);
  const content = [`Analysis by Jesper Jacobi — ${source} signal.`, intro, item.desc ? `Key signal (${source}): ${item.desc}` : "", `Jesper's take: ${pick(TAKES[category])}`].filter(Boolean).join("\n\n");
  return { title: pick(TITLES[category]).replace("{topic}", item.title).slice(0, 300), content, category, source_name: source, source_url: item.link, is_auto: true };
}
