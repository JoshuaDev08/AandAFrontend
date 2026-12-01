import { Link } from "react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import EditorialHero from "../components/ui/EditorialHero";
import LocationCard from "../components/cards/LocationCard";
import { useLocations } from "../hooks/usePublicData";

export default function LocationsPage() {
  const reduceMotion = useReducedMotion();
  const { data: locations = [], isPending, isError, refetch } = useLocations();
  const sortedLocations = [...locations].sort(
    (a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)),
  );

  return (
    <>
      <EditorialHero
        eyebrow="A&A Garden Suites · Our destinations"
        title={
          <>
            A sense of place,
            <br />
            <em className="font-normal italic text-[#E7DDC8]">wherever you go.</em>
          </>
        }
        description="Discover a collection of distinct escapes, shaped by their surroundings and made for slowing down, gathering, and staying awhile."
        image="/images/hero_background.jpg"
        imageAlt="A peaceful garden setting at A&A Garden Suites"
      />

      <section
        aria-labelledby="all-locations-heading"
        className="bg-[#f8f7f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-[6vw] lg:py-32"
      >
        <div className="mx-auto max-w-[1600px]">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10 flex flex-col justify-between gap-6 border-b border-primary/15 pb-8 sm:mb-12 sm:flex-row sm:items-end"
          >
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">
                Find your setting
              </p>
              <h2
                id="all-locations-heading"
                className="font-serif text-[clamp(40px,5vw,68px)] font-normal leading-[1.05] tracking-[-0.035em] text-primary"
              >
                Every destination, <em className="font-normal italic">in its own way.</em>
              </h2>
            </div>
            <p className="max-w-[390px] text-sm leading-7 text-base-content/65">
              Each location offers its own perspective on a restorative escape. Find the one that feels like yours.
            </p>
          </motion.div>

          {isPending ? (
            <div role="status" aria-label="Loading all locations" className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white p-4">
                  <div className="skeleton h-[320px] w-full rounded-none" />
                  <div className="skeleton mt-6 h-8 w-3/4 rounded-none" />
                  <div className="skeleton mt-4 h-20 w-full rounded-none" />
                </div>
              ))}
              <span className="sr-only">Loading destinations</span>
            </div>
          ) : isError ? (
            <div role="alert" className="border border-primary/10 bg-white px-6 py-14 text-center sm:px-10">
              <p className="font-serif text-3xl text-primary">Our destinations are taking a moment.</p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-base-content/60">
                We couldn’t load the locations just now. Please try again.
              </p>
              <button type="button" onClick={() => void refetch()} className="btn btn-primary mt-6 rounded-none">
                Try again
              </button>
            </div>
          ) : sortedLocations.length ? (
            <>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55 }}
                className="mb-6 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.15em] text-base-content/50"
              >
                <span>{String(sortedLocations.length).padStart(2, "0")} destinations</span>
                <span className="hidden items-center gap-2 sm:inline-flex"><ArrowDown size={13} /> Explore the collection</span>
              </motion.div>
              <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
                {sortedLocations.map((location, index) => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    index={index}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="border border-primary/10 bg-white px-6 py-14 text-center">
              <p className="font-serif text-3xl text-primary">New destinations are on the way.</p>
              <p className="mt-3 text-sm leading-7 text-base-content/60">There are no locations to explore just yet.</p>
            </div>
          )}

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.65 }}
            className="mt-16 flex flex-col items-start justify-between gap-5 border-t border-primary/15 pt-8 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-serif text-2xl text-primary">Already know where you’d like to go?</p>
              <p className="mt-2 text-sm text-base-content/60">See what’s available for your dates.</p>
            </div>
            <Link
              to="/#booking"
              className="group inline-flex min-h-[52px] items-center gap-6 border border-primary px-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-primary transition-colors hover:bg-primary hover:text-white"
            >
              Find your stay
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}
