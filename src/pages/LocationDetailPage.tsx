import { Link, useParams } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  BedDouble,
  MapPin,
  Navigation,
  Users,
} from "lucide-react";
import { useAttractions, useLocations, useRooms } from "../hooks/usePublicData";
import type { Attraction } from "../types/public";

function isActive(attraction: Attraction) {
  return (
    attraction.is_active !== false &&
    attraction.status?.toLowerCase() !== "inactive"
  );
}

export default function LocationDetailPage() {
  const reduceMotion = useReducedMotion();
  const { locationId } = useParams();
  const parsedId =
    locationId && /^\d+$/.test(locationId) ? Number(locationId) : null;
  const {
    data: locations = [],
    isPending: locationsPending,
    isError: locationsError,
    refetch: refetchLocations,
  } = useLocations();
  const location = parsedId
    ? locations.find((item) => item.id === parsedId)
    : undefined;
  const {
    data: rooms = [],
    isPending: roomsPending,
    isError: roomsError,
    refetch: refetchRooms,
  } = useRooms(location?.slug ?? "");
  const {
    data: attractions = [],
    isPending: attractionsPending,
    isError: attractionsError,
    refetch: refetchAttractions,
  } = useAttractions(location?.slug, Boolean(location));

  if (locationsPending) {
    return (
      <main
        role="status"
        aria-label="Loading destination"
        className="min-h-[70vh] bg-[#f8f7f3] px-6 py-32 sm:px-10 lg:px-[6vw]"
      >
        <div className="mx-auto max-w-[1600px] animate-pulse space-y-6">
          <div className="h-[45vh] min-h-80 bg-primary/10" />
          <div className="h-10 max-w-lg bg-primary/10" />
          <span className="sr-only">Loading destination details</span>
        </div>
      </main>
    );
  }

  if (locationsError) {
    return (
      <main
        role="alert"
        className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f3] px-6 py-24 text-center"
      >
        <div>
          <h1 className="font-serif text-4xl text-primary">
            Destination details are unavailable.
          </h1>
          <p className="mt-3 text-sm leading-7 text-base-content/60">
            Please try loading the destination again.
          </p>
          <button
            type="button"
            onClick={() => void refetchLocations()}
            className="btn btn-primary mt-6 rounded-none"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!location) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f3] px-6 py-24 text-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">
            Destination unavailable
          </p>
          <h1 className="mt-4 font-serif text-4xl text-primary">
            We couldn’t find that location.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-base-content/60">
            It may have moved or is no longer part of our collection.
          </p>
          <Link
            to="/locations"
            className="mt-7 inline-flex items-center gap-2 border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
          >
            <ArrowLeft size={14} />
            All locations
          </Link>
        </div>
      </main>
    );
  }

  const nearbyAttractions = attractions.filter(isActive);

  return (
    <>
      <section className="relative isolate flex min-h-[620px] items-end overflow-hidden bg-primary text-white sm:min-h-[700px] lg:h-[82svh] lg:min-h-[700px]">
        <motion.img
          src={location.featured_image || "/images/hero_background.jpg"}
          alt={`${location.name} at A&A Garden Suites`}
          initial={reduceMotion ? false : { scale: 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071D16]/85 via-[#071D16]/45 to-[#071D16]/10"
        />
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: reduceMotion ? 0 : 0.15 }}
          className="absolute left-6 top-32 z-10 sm:left-10 lg:left-[8vw]"
        >
          <Link
            to="/locations"
            className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft size={14} /> All destinations
          </Link>
        </motion.div>
        <div className="mx-auto w-full max-w-[1600px] px-6 pb-20 pt-48 sm:px-10 sm:pb-24 lg:px-[8vw] lg:pb-28">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: reduceMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="max-w-[900px]"
          >
            <p className="mb-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.23em] text-white/80">
              <MapPin size={13} /> A&A Garden Suites · Destination
            </p>
            <h1 className="font-serif text-[clamp(52px,8vw,106px)] font-normal leading-[0.98] tracking-[-0.04em]">
              {location.name}
              <span className="text-[#E7DDC8]">.</span>
            </h1>
            <p className="mt-7 max-w-[620px] text-[15px] leading-[1.9] text-white/85 sm:text-[17px]">
              {location.description ||
                `Discover a slower, more considered escape at ${location.name}. Explore the setting, stays, and nearby places that make this destination its own.`}
            </p>
            <a
              href="#destination-stays"
              className="mt-9 inline-flex min-h-[52px] items-center gap-6 border border-white/70 px-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-primary"
            >
              Explore this destination <ArrowUpRight size={16} />
            </a>
          </motion.div>
        </div>
      </section>

      <section
        id="destination-stays"
        aria-labelledby="destination-stays-heading"
        className="bg-[#f8f7f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-[6vw] lg:py-32"
      >
        <div className="mx-auto max-w-[1600px]">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10 flex flex-col justify-between gap-5 border-b border-primary/15 pb-8 sm:flex-row sm:items-end"
          >
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">
                Stay awhile
              </p>
              <h2
                id="destination-stays-heading"
                className="font-serif text-[clamp(38px,5vw,64px)] leading-tight tracking-[-0.035em] text-primary"
              >
                Places to <em className="font-normal italic">stay.</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-base-content/65">
              Find a room that suits your time here, from a quiet weekend for
              two to a longer escape with family.
            </p>
          </motion.div>

          {roomsPending ? (
            <div
              role="status"
              aria-label="Loading stays"
              className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            >
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-80 animate-pulse bg-white" />
              ))}
              <span className="sr-only">Loading accommodations</span>
            </div>
          ) : roomsError ? (
            <div
              role="alert"
              className="flex flex-col items-start justify-between gap-4 border border-primary/10 bg-white p-7 sm:flex-row sm:items-center"
            >
              <p className="text-sm text-base-content/65">
                We couldn’t load the stays for this destination.
              </p>
              <button
                type="button"
                onClick={() => void refetchRooms()}
                className="border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
              >
                Try again
              </button>
            </div>
          ) : rooms.length ? (
            <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {rooms.map((room, index) => {
                const image =
                  room.images?.[0]?.url ?? room.images?.[0]?.image_url;
                return (
                  <motion.article
                    key={room.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.6,
                      delay: reduceMotion ? 0 : Math.min(index * 0.08, 0.32),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group flex flex-col bg-white shadow-[0_18px_45px_rgba(23,61,50,0.06)] transition-shadow hover:shadow-[0_24px_60px_rgba(23,61,50,0.13)]"
                  >
                    <Link
                      to={`/locations/${location.id}/rooms/${room.id}`}
                      aria-label={`View ${room.name}`}
                      className="relative block h-64 overflow-hidden bg-primary/10 sm:h-72"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={`${room.name} accommodation`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-primary/35">
                          <BedDouble size={42} strokeWidth={1} />
                        </div>
                      )}
                      {room.property?.name && (
                        <span className="absolute bottom-4 left-4 bg-primary px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-white">
                          {room.property.name}
                        </span>
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-secondary">
                        A&A Garden Suites
                      </p>
                      <h3 className="mt-2 font-serif text-3xl leading-tight text-primary">
                        {room.name}
                      </h3>
                      <p className="mt-3 line-clamp-3 text-[13px] leading-7 text-base-content/65">
                        {room.description ||
                          "A considered space to settle in and enjoy your stay."}
                      </p>
                      <div className="mt-auto flex flex-wrap gap-4 border-t border-primary/10 pt-5 text-xs text-base-content/65">
                        <span className="inline-flex items-center gap-2">
                          <Users size={14} className="text-accent" />
                          Up to {room.capacity?.max_occupancy ?? room.max_occupancy ?? "—"} guests
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <BedDouble size={14} className="text-accent" />
                          {room.capacity?.max_adults ?? room.max_adults ?? "—"} adults
                        </span>
                      </div>
                      <Link
                        to={`/locations/${location.id}/rooms/${room.id}`}
                        className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
                      >
                        View room details <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="border border-primary/10 bg-white px-6 py-12 text-center">
              <p className="font-serif text-2xl text-primary">
                Stay details are coming soon.
              </p>
              <p className="mt-2 text-sm text-base-content/60">
                There are no accommodations listed for this destination yet.
              </p>
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="nearby-heading"
        className="bg-[#eee9de] px-6 py-20 sm:px-10 sm:py-24 lg:px-[6vw] lg:py-28"
      >
        <div className="mx-auto max-w-[1600px]">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
          >
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">
                A little further afield
              </p>
              <h2
                id="nearby-heading"
                className="font-serif text-[clamp(38px,5vw,62px)] leading-tight tracking-[-0.035em] text-primary"
              >
                Around <em className="font-normal italic">{location.name}.</em>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-base-content/65">
              Local places and experiences to help you get to know the
              neighborhood.
            </p>
          </motion.div>
          {attractionsPending ? (
            <div
              role="status"
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-48 animate-pulse bg-white/70" />
              ))}
              <span className="sr-only">Loading nearby places</span>
            </div>
          ) : attractionsError ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 border border-primary/10 bg-white p-6"
            >
              <p className="text-sm text-base-content/65">
                Nearby places could not be loaded.
              </p>
              <button
                type="button"
                onClick={() => void refetchAttractions()}
                className="shrink-0 border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"
              >
                Try again
              </button>
            </div>
          ) : nearbyAttractions.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {nearbyAttractions.map((attraction) => {
                const distance = attraction.distance ?? attraction.distance_km;
                const mapUrl =
                  attraction.map_url ||
                  (attraction.address
                    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        attraction.address
                      )}`
                    : undefined);
                return (
                  <motion.article
                    key={attraction.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="flex min-h-48 flex-col border border-primary/10 bg-white p-6 sm:p-7"
                  >
                    <h3 className="font-serif text-[25px] leading-tight text-primary">
                      {attraction.name}
                    </h3>
                    {attraction.description && (
                      <p className="mt-3 text-sm leading-7 text-base-content/65">
                        {attraction.description}
                      </p>
                    )}
                    <div className="mt-auto space-y-2 pt-5 text-xs leading-6 text-base-content/65">
                      {attraction.address && (
                        <p className="flex gap-2">
                          <MapPin
                            size={14}
                            className="mt-1 shrink-0 text-accent"
                          />
                          {attraction.address}
                        </p>
                      )}
                      {distance != null && (
                        <p className="pl-[22px]">
                          {typeof distance === "number"
                            ? `${distance} km away`
                            : distance}
                        </p>
                      )}
                      {mapUrl && (
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 pl-[22px] font-semibold uppercase tracking-[0.08em] text-primary hover:text-accent"
                        >
                          <Navigation size={14} />
                          View map
                        </a>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <p className="border border-primary/10 bg-white px-6 py-10 text-center text-sm text-base-content/65">
              Nearby places will be added soon.
            </p>
          )}
        </div>
      </section>

      <section className="bg-primary px-6 py-16 text-white sm:px-10 lg:px-[6vw]">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65 }}
          className="mx-auto flex max-w-[1600px] flex-col justify-between gap-6 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E7DDC8]">
              Your next escape
            </p>
            <p className="mt-3 font-serif text-3xl">
              Make {location.name} part of your story.
            </p>
          </div>
          <Link
            to="/#booking"
            className="group inline-flex min-h-[52px] items-center gap-6 border border-white/70 px-6 text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors hover:bg-white hover:text-primary"
          >
            Check availability{" "}
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </motion.div>
      </section>
    </>
  );
}
