import { useMemo, useState } from "react";
import { MapPin, Star, Users } from "lucide-react";
import { HOTEL_OFFERS, formatRate, type HotelOffer } from "@/lib/hotels";

function nightsBetween(from: string, to: string) {
  const a = new Date(from).getTime();
  const b = new Date(to).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 0;
  return Math.round((b - a) / 86400000);
}

function HotelCard({ h, nights }: { h: HotelOffer; nights: number }) {
  const total = h.netNightly * nights;
  const saved = (h.publicNightly - h.netNightly) * nights;
  return (
    <article className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold leading-snug">{h.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" /> {h.neighborhood}, {h.destination}
          </p>
        </div>
        <span className="flex items-center gap-0.5 text-neon-cyan">
          {Array.from({ length: h.stars }).map((_, i) => (
            <Star key={i} className="h-3 w-3 fill-current" />
          ))}
        </span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{h.room}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
        <Users className="h-3 w-3" /> Up to {h.maxGuests} guests
      </p>
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-xs text-muted-foreground line-through">
          Public rate {formatRate(h.publicNightly, h.currency)}/night
        </p>
        <p className="mt-1 font-display text-2xl font-black text-neon-pink">
          {formatRate(h.netNightly, h.currency)}
          <span className="ml-1 text-xs font-normal text-muted-foreground">/night member rate</span>
        </p>
        {nights > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            {nights} night{nights > 1 ? "s" : ""}: {formatRate(total, h.currency)} total · you save{" "}
            <span className="font-semibold text-neon-cyan">{formatRate(saved, h.currency)}</span>
          </p>
        )}
      </div>
    </article>
  );
}

export function HotelSearch() {
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [searched, setSearched] = useState(false);

  const nights = useMemo(() => nightsBetween(checkIn, checkOut), [checkIn, checkOut]);

  const results = useMemo(() => {
    const q = destination.trim().toLowerCase();
    return HOTEL_OFFERS.filter(
      (h) =>
        h.available &&
        h.maxGuests >= guests &&
        (!q || h.destination.toLowerCase().includes(q) || h.neighborhood.toLowerCase().includes(q)),
    );
  }, [destination, guests]);

  const inputCls =
    "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-neon-cyan";

  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-pink">MEMBER HOTEL RATES</p>
        <h2 className="mt-2 font-display text-2xl font-black md:text-3xl">Find your stay</h2>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Search hand-picked hotels and compare the public rate with our member wholesale rate.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block text-xs font-semibold text-muted-foreground lg:col-span-2">
            Destination
            <input
              className={`${inputCls} mt-1`}
              placeholder="City or neighborhood, e.g. Rio de Janeiro"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            Check-in
            <input type="date" className={`${inputCls} mt-1`} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            Check-out
            <input type="date" className={`${inputCls} mt-1`} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            Guests
            <select className={`${inputCls} mt-1`} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} guest{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          onClick={() => setSearched(true)}
          className="mt-5 rounded-lg bg-neon-pink px-6 py-2.5 font-display text-sm font-extrabold tracking-widest text-night-foreground transition hover:opacity-90"
        >
          SEARCH HOTELS
        </button>
      </div>

      {searched && (
        <div className="mt-10">
          <p className="text-sm text-muted-foreground">
            {results.length > 0 ? (
              <>
                Showing <span className="font-semibold text-foreground">{results.length} stay{results.length > 1 ? "s" : ""}</span>
                {destination.trim() ? (
                  <>
                    {" "}for <span className="font-semibold text-foreground">{destination.trim()}</span>
                  </>
                ) : null}
                {nights > 0 ? <> · {nights} night{nights > 1 ? "s" : ""}</> : null}
              </>
            ) : (
              "No stays match your search — try another destination or fewer guests."
            )}
          </p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((h) => (
              <HotelCard key={h.id} h={h} nights={nights} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
