import { Link, useParams } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowUpRight, BedDouble, MapPin, Users } from "lucide-react";
import { useLocations, useRooms } from "../hooks/usePublicData";

export default function RoomDetailPage() {
  const { locationId, roomId } = useParams();
  const reduceMotion = useReducedMotion();
  const parsedLocationId = locationId && /^\d+$/.test(locationId) ? Number(locationId) : null;
  const parsedRoomId = roomId && /^\d+$/.test(roomId) ? Number(roomId) : null;
  const {
    data: locations = [],
    isPending: locationsPending,
    isError: locationsError,
    refetch: refetchLocations,
  } = useLocations();
  const location = parsedLocationId
    ? locations.find((item) => item.id === parsedLocationId)
    : undefined;
  const {
    data: rooms = [],
    isPending: roomsPending,
    isError: roomsError,
    refetch: refetchRooms,
  } = useRooms(location?.slug ?? "");
  const room = parsedRoomId ? rooms.find((item) => item.id === parsedRoomId) : undefined;

  if (locationsPending || (location && roomsPending)) {
    return (
      <main role="status" aria-label="Loading room details" className="min-h-[70vh] bg-[#f8f7f3] px-6 py-32 sm:px-10 lg:px-[6vw]">
        <div className="mx-auto max-w-[1400px] animate-pulse space-y-6">
          <div className="h-[52vh] min-h-80 bg-primary/10" />
          <div className="h-10 max-w-xl bg-primary/10" />
          <span className="sr-only">Loading room information</span>
        </div>
      </main>
    );
  }

  if (locationsError) {
    return (
      <main role="alert" className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f3] px-6 py-24 text-center">
        <div>
          <h1 className="font-serif text-4xl text-primary">Room details are unavailable.</h1>
          <p className="mt-3 text-sm leading-7 text-base-content/60">Please try loading this stay again.</p>
          <button type="button" onClick={() => void refetchLocations()} className="btn btn-primary mt-6 rounded-none">Try again</button>
        </div>
      </main>
    );
  }

  if (!location) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f3] px-6 py-24 text-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">Stay unavailable</p>
          <h1 className="mt-4 font-serif text-4xl text-primary">We couldn’t find that destination.</h1>
          <Link to="/accommodations" className="mt-7 inline-flex items-center gap-2 border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"><ArrowLeft size={14} />All stays</Link>
        </div>
      </main>
    );
  }

  if (roomsError) {
    return (
      <main role="alert" className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f3] px-6 py-24 text-center">
        <div>
          <h1 className="font-serif text-4xl text-primary">We couldn’t load this room.</h1>
          <p className="mt-3 text-sm leading-7 text-base-content/60">Please try again in a moment.</p>
          <button type="button" onClick={() => void refetchRooms()} className="btn btn-primary mt-6 rounded-none">Try again</button>
        </div>
      </main>
    );
  }

  if (!room) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f3] px-6 py-24 text-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">Room unavailable</p>
          <h1 className="mt-4 font-serif text-4xl text-primary">We couldn’t find that room.</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-base-content/60">It may no longer be listed. Explore the other stays at {location.name}.</p>
          <Link to={`/locations/${location.id}#destination-stays`} className="mt-7 inline-flex items-center gap-2 border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"><ArrowLeft size={14} />Other stays in {location.name}</Link>
        </div>
      </main>
    );
  }

  const images = (room.images ?? [])
    .map((image) => image.url ?? image.image_url ?? image.path ?? null)
    .filter((image): image is string => Boolean(image));

  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary px-6 pb-16 pt-32 text-white sm:px-10 sm:pb-20 lg:px-[8vw] lg:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 -z-10 size-[38rem] rounded-full border border-white/[0.07]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 -z-10 size-[25rem] rounded-full border border-white/[0.07]" />
        <div className="mx-auto max-w-[1400px]">
          <Link to={`/locations/${location.id}`} className="inline-flex items-center gap-2 border-b border-white/20 pb-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/70 transition-colors hover:border-white/60 hover:text-white"><ArrowLeft size={14} />{location.name}</Link>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 max-w-[900px]"
          >
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E7DDC8]"><span className="h-px w-8 bg-accent" />{room.property?.name || "A&A Garden Suites"}<span className="text-white/35">/</span>{location.name}</p>
            <h1 className="font-serif text-[clamp(48px,7vw,90px)] leading-[0.98] tracking-[-0.045em]">{room.name}<span className="text-[#E7DDC8]">.</span></h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">{room.description || `A considered place to settle in and enjoy your time at ${location.name}.`}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.12em] text-white/70">
              <span className="inline-flex items-center gap-2 border border-white/20 px-3 py-2"><Users size={14} className="text-[#E7DDC8]" />Up to {room.capacity?.max_occupancy ?? room.max_occupancy ?? "—"} guests</span>
              <span className="inline-flex items-center gap-2 border border-white/20 px-3 py-2"><BedDouble size={14} className="text-[#E7DDC8]" />{room.capacity?.max_adults ?? room.max_adults ?? "—"} adults</span>
            </div>
          </motion.div>
        </div>
      </section>

      <main className="bg-[#f6f4ee] px-6 py-12 sm:px-10 sm:py-16 lg:px-[8vw] lg:py-20">
        <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
          <motion.section
            aria-label={`${room.name} photos`}
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: reduceMotion ? 0 : 0.12 }}
            className=""
          >
            <div className="mb-5 flex items-end justify-between border-b border-primary/15 pb-4">
              <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary">A closer look</p><h2 className="mt-2 font-serif text-3xl text-primary">The space</h2></div>
              {images.length > 0 && <span className="text-[10px] uppercase tracking-[0.12em] text-base-content/50">{String(Math.min(images.length, 5)).padStart(2, "0")} views</span>}
            </div>
            {images.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {images.slice(0, 5).map((image, index) => (
                  <div key={`${image}-${index}`} className={`${index === 0 ? "sm:col-span-2" : ""} group relative h-[250px] overflow-hidden bg-primary/10 sm:h-[290px] ${index === 0 ? "sm:h-[480px]" : ""}`}>
                    <img src={image} alt={`${room.name} view ${index + 1}`} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" loading={index === 0 ? "eager" : "lazy"} />
                    <span className="absolute bottom-4 left-4 bg-primary/85 px-3 py-2 text-[9px] font-medium uppercase tracking-[0.12em] text-white">View {String(index + 1).padStart(2, "0")}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[360px] items-center justify-center border border-primary/10 bg-[#eee9de] text-primary/35 sm:min-h-[520px]">
                <div className="text-center"><BedDouble size={44} strokeWidth={1} className="mx-auto" /><p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em]">Room photos coming soon</p></div>
              </div>
            )}
          </motion.section>

          <motion.aside
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: reduceMotion ? 0 : 0.2 }}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <div className="overflow-hidden border border-primary/10 bg-white shadow-[0_20px_55px_-36px_rgba(23,61,50,0.45)]">
              <div className="bg-[#eee9de] px-6 py-5 sm:px-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary">Room at a glance</p>
                <p className="mt-2 font-serif text-2xl text-primary">Make yourself at home.</p>
              </div>
              <div className="p-6 sm:p-7">
                <p className="text-sm leading-7 text-base-content/65">A few details to help you plan your stay at {location.name}.</p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="border border-primary/10 bg-[#faf9f6] p-4"><Users size={17} className="text-accent" /><p className="mt-3 font-serif text-2xl leading-none text-primary">{room.capacity?.max_occupancy ?? room.max_occupancy ?? "—"}</p><p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-base-content/50">Guests max</p></div>
                  <div className="border border-primary/10 bg-[#faf9f6] p-4"><BedDouble size={17} className="text-accent" /><p className="mt-3 font-serif text-2xl leading-none text-primary">{room.capacity?.max_adults ?? room.max_adults ?? "—"}</p><p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-base-content/50">Adults</p></div>
                  <div className="col-span-2 flex items-center justify-between border border-primary/10 px-4 py-3 text-xs text-base-content/65"><span>Children accommodated</span><span className="font-medium text-primary">{room.capacity?.max_children ?? room.max_children ?? "—"}</span></div>
                </div>

                <div className="mt-5 flex items-start gap-3 border-t border-primary/10 pt-5 text-xs leading-6 text-base-content/65">
                  <MapPin size={16} className="mt-1 shrink-0 text-accent" />
                  <span>{room.property?.name ? <><strong className="font-semibold text-primary">{room.property.name}</strong><br /></> : null}{location.name}</span>
                </div>

                <Link to="/#booking" className="group mt-6 inline-flex min-h-[56px] w-full items-center justify-between bg-primary px-5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-primary/90">
                  Check availability <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <p className="mt-3 text-center text-[11px] leading-5 text-base-content/50">Choose your dates to see live availability and rates.</p>
              </div>
            </div>

            <Link to={`/locations/${location.id}`} className="group mt-4 flex items-center justify-between border border-primary/15 bg-white/50 px-5 py-4 text-xs text-primary transition-colors hover:bg-white">
              <span>Explore more of {location.name}</span><ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.aside>
        </div>
      </main>
    </>
  );
}
