export type VentureStatus = "Concept" | "In development" | "Live";
export type Venture = {
  slug: string;
  name: string;
  category: string;
  status: VentureStatus;
  text: string;
  image: string;
  href?: string;
  internal?: "/travel" | "/music";
};

const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

// Statuses and descriptions are placeholders until Jesper confirms them.
export const VENTURES: Venture[] = [
  { slug: "jacobi-music", name: "Jacobi Music", category: "Music", status: "In development", text: "Music services and artist development — production, songwriting and release support.", image: U("1675292310383-0f4ef53fa3ab"), internal: "/music" },
  { slug: "ticketpass", name: "Ticketpass.me", category: "Platform", status: "In development", text: "A digital ticket and travel platform concept.", image: U("1540575467063-178a50c2df87"), href: "https://ticketpass.me" },
  { slug: "travel", name: "Travel projects", category: "Travel", status: "Concept", text: "Travel, hospitality and digital booking concepts — including the hotel finder with AI suggestions.", image: U("1500530855697-b586d89ba3ee"), internal: "/travel" },
];
