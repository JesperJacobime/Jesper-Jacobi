/**
 * REAL OVER IMAGE Content Studio — static, local card library.
 * No database, no AI, no publishing: these cards are only previewed and copied by hand.
 */
export const PILLARS = ["Respect & Boundaries", "Independence", "Life Lessons", "Real Over Image"] as const;
export type Pillar = (typeof PILLARS)[number];

export type ContentCard = {
  /** Stable id: never reuse or rename once a card has been shared. */
  id: string;
  pillar: Pillar;
  quote: string;
  caption: string;
  hashtags: string[];
  visualDirection: string;
};

/** Portrait behind the quote. Keep null until a real, approved portrait of Jesper is in the project. */
export type StudioImage = { src: string; alt: string } | null;
export const STUDIO_IMAGE: StudioImage = null;

export const REQUIRED_HASHTAGS = ["#JesperJacobi", "#RealOverImage"] as const;

export const CONTENT_CARDS: ContentCard[] = [
  {
    id: "roi-boundaries-01",
    pillar: "Respect & Boundaries",
    quote: "A boundary is not a wall. It is the door I decide to open.",
    caption: "I don't set limits to keep people out. I set them so the right ones know where to come in.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#Boundaries", "#Respect"],
    visualDirection: "Portrait in profile on the left, deep shadow on the right, one thin platinum vertical line as the 'door'.",
  },
  {
    id: "roi-boundaries-02",
    pillar: "Respect & Boundaries",
    quote: "I change the people, not the vibe.",
    caption: "If the room drains the energy, I don't lower mine. I change who is in the room.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#Boundaries", "#Energy"],
    visualDirection: "Empty dark studio room, soft silver rim light, quote centred and large.",
  },
  {
    id: "roi-independence-01",
    pillar: "Independence",
    quote: "Build what you own. Rent nothing that matters.",
    caption: "My music, my site, my audience. I would rather grow slowly on my own ground than fast on someone else's.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#Independence", "#OwnYourWork"],
    visualDirection: "Close crop of hands on a mixing desk or keyboard, obsidian background, restrained circuit lines in the corner.",
  },
  {
    id: "roi-independence-02",
    pillar: "Independence",
    quote: "No gatekeeper ever asked me to start.",
    caption: "I stopped waiting for permission a long time ago. The work is the application.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#Independence", "#NoGatekeepers"],
    visualDirection: "Wide dark frame, small figure walking toward a lit doorway, quote set low in white serif.",
  },
  {
    id: "roi-lessons-01",
    pillar: "Life Lessons",
    quote: "Time is the only thing I can't get refunded.",
    caption: "So I spend it on people and projects that give something back. Everything else is a quiet no.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#LifeLessons", "#Time"],
    visualDirection: "Black background, a single platinum hairline circle like a clock without hands, quote inside.",
  },
  {
    id: "roi-lessons-02",
    pillar: "Life Lessons",
    quote: "Leaving quietly is still an answer.",
    caption: "I don't need the last word. When something is finished for me, I simply go.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#LifeLessons", "#SilentExit"],
    visualDirection: "Portrait from behind or an empty chair, low light, lots of negative space above the quote.",
  },
  {
    id: "roi-real-01",
    pillar: "Real Over Image",
    quote: "Hello, my name is human.",
    caption: "Not a brand voice, not a filter. A person who makes things and means them.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#Human", "#Authenticity"],
    visualDirection: "Straight-on, unretouched portrait, natural skin texture, white serif quote across the lower third.",
  },
  {
    id: "roi-real-02",
    pillar: "Real Over Image",
    quote: "Craft outlasts the photo of the craft.",
    caption: "I care more about how the song sounds in ten years than how the post looks today.",
    hashtags: ["#JesperJacobi", "#RealOverImage", "#Craft", "#RealMusic"],
    visualDirection: "Studio detail (strings, faders or a waveform), cool grey tones, small platinum signature line.",
  },
];

export function getCard(id: string): ContentCard | undefined {
  return CONTENT_CARDS.find((card) => card.id === id);
}

export function cardsByPillar(pillar: Pillar): ContentCard[] {
  return CONTENT_CARDS.filter((card) => card.pillar === pillar);
}

/** Text ready to paste by hand: quote, caption, then hashtags on their own line. */
export function formatPost(card: ContentCard): string {
  return `“${card.quote}”\n\n${card.caption}\n\n${card.hashtags.join(" ")}`;
}
