export type HotelOffer = {
  id: string;
  name: string;
  destination: string;
  neighborhood: string;
  stars: number;
  room: string;
  /** public nightly rate in integer cents */
  publicNightly: number;
  /** member/wholesale nightly rate in integer cents */
  netNightly: number;
  currency: "BRL" | "USD";
  maxGuests: number;
  available: boolean;
};

export const HOTEL_OFFERS: HotelOffer[] = [
  {
    id: "avenida",
    name: "Avenida Grand Hotel",
    destination: "São Paulo",
    neighborhood: "Jardins",
    stars: 5,
    room: "Deluxe king · breakfast included",
    publicNightly: 180000,
    netNightly: 63000,
    currency: "BRL",
    maxGuests: 3,
    available: true,
  },
  {
    id: "baia",
    name: "Baía Serena Boutique",
    destination: "Rio de Janeiro",
    neighborhood: "Ipanema",
    stars: 4,
    room: "Superior double · ocean view",
    publicNightly: 24000,
    netNightly: 15000,
    currency: "USD",
    maxGuests: 2,
    available: true,
  },
  {
    id: "costa",
    name: "Costa Azul Ocean Resort",
    destination: "Rio de Janeiro",
    neighborhood: "Barra da Tijuca",
    stars: 5,
    room: "Ocean-view king suite",
    publicNightly: 150000,
    netNightly: 90000,
    currency: "BRL",
    maxGuests: 4,
    available: true,
  },
  {
    id: "jardim",
    name: "Jardim Tropical Retreat",
    destination: "Rio de Janeiro",
    neighborhood: "Santa Teresa",
    stars: 5,
    room: "Garden suite · breakfast included",
    publicNightly: 120000,
    netNightly: 74000,
    currency: "BRL",
    maxGuests: 2,
    available: true,
  },
  {
    id: "palmeiras",
    name: "Palmeiras Lagoon Resort",
    destination: "Florianópolis",
    neighborhood: "Lagoa da Conceição",
    stars: 5,
    room: "Private garden villa",
    publicNightly: 165000,
    netNightly: 105000,
    currency: "BRL",
    maxGuests: 4,
    available: true,
  },
  {
    id: "skyline",
    name: "Skyline Collection",
    destination: "São Paulo",
    neighborhood: "Itaim Bibi",
    stars: 5,
    room: "Executive king suite",
    publicNightly: 135000,
    netNightly: 82000,
    currency: "BRL",
    maxGuests: 2,
    available: false,
  },
];

export function formatRate(cents: number, currency: "BRL" | "USD") {
  return new Intl.NumberFormat(currency === "BRL" ? "pt-BR" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
