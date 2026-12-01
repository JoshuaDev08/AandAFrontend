import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, CalendarDays, Compass, MapPin, MessageCircle } from "lucide-react";
import EditorialHero from "../components/ui/EditorialHero";
import { useLocations } from "../hooks/usePublicData";

const topics = [
  "General question",
  "Booking question",
  "Event or celebration",
  "Group stay",
  "Something else",
];

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();
  const { data: locations = [], isPending: locationsPending } = useLocations();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(
    searchParams.get("subject") === "event-inquiry" ? "Event or celebration" : "",
  );
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");

  const reveal = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: 0.65, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <EditorialHero
        eyebrow="A&A Garden Suites · Get in touch"
        title={
          <>
            We’d love to
            <br />
            <em className="font-normal italic text-[#E7DDC8]">hear from you.</em>
          </>
        }
        description="Planning a stay, gathering, or celebration? Tell us a little about what you have in mind."
        image="/images/hero_background.jpg"
        imageAlt="A calm garden at A&A Garden Suites"
      />

      <main className="bg-[#f8f7f3] px-6 py-16 sm:px-10 sm:py-20 lg:px-[8vw] lg:py-28">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <motion.aside {...reveal()} className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary"><span className="h-px w-9 bg-accent" />Start a conversation</p>
            <h2 className="font-serif text-[clamp(38px,4.5vw,58px)] leading-[1.06] tracking-[-0.035em] text-primary">How can we <em className="font-normal italic">help?</em></h2>
            <p className="mt-5 text-sm leading-7 text-base-content/65">Share your question and we’ll have the details we need to point you in the right direction.</p>

            <div className="mt-9 space-y-3">
              <Link to="/accommodations" className="group flex items-center gap-4 border border-primary/10 bg-white p-4 transition-colors hover:border-primary/30">
                <span className="flex size-11 shrink-0 items-center justify-center bg-[#eee9de] text-primary"><CalendarDays size={18} strokeWidth={1.4} /></span>
                <span className="min-w-0 flex-1"><strong className="block text-xs font-semibold text-primary">Looking for a stay?</strong><span className="mt-1 block text-[11px] leading-5 text-base-content/55">Browse rooms across our destinations.</span></span>
                <ArrowUpRight size={16} className="text-primary/55 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link to="/locations" className="group flex items-center gap-4 border border-primary/10 bg-white p-4 transition-colors hover:border-primary/30">
                <span className="flex size-11 shrink-0 items-center justify-center bg-[#eee9de] text-primary"><Compass size={18} strokeWidth={1.4} /></span>
                <span className="min-w-0 flex-1"><strong className="block text-xs font-semibold text-primary">Choosing a destination?</strong><span className="mt-1 block text-[11px] leading-5 text-base-content/55">Explore all A&A locations.</span></span>
                <ArrowUpRight size={16} className="text-primary/55 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {locations.length > 0 && (
              <div className="mt-8 border-t border-primary/15 pt-6">
                <p className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-base-content/50"><MapPin size={13} className="text-accent" />Our destinations</p>
                <p className="text-xs leading-6 text-base-content/65">{locations.map((location) => location.name).join(" · ")}</p>
              </div>
            )}
          </motion.aside>

          <motion.section {...reveal(0.12)} aria-labelledby="inquiry-heading" className="border border-primary/10 bg-white shadow-[0_20px_55px_-40px_rgba(23,61,50,0.45)]">
            <div className="border-b border-primary/10 bg-[#fbfaf7] px-6 py-6 sm:px-9 sm:py-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-secondary">Contact form</p>
              <h2 id="inquiry-heading" className="mt-2 font-serif text-3xl text-primary sm:text-4xl">Send us an inquiry.</h2>
              <p className="mt-3 max-w-xl text-xs leading-6 text-base-content/60">Fields marked with <span className="text-accent">*</span> are required.</p>
            </div>

            <form onSubmit={handleSubmit} onChange={() => setSubmitted(false)} className="space-y-6 px-6 py-7 sm:px-9 sm:py-9">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                  Your name <span className="text-accent">*</span>
                  <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" className="mt-2 h-12 w-full border border-primary/15 bg-[#fbfaf7] px-4 text-sm font-normal normal-case tracking-normal text-base-content outline-none transition-colors placeholder:text-base-content/35 focus:border-primary/50" />
                </label>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                  Email address <span className="text-accent">*</span>
                  <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="mt-2 h-12 w-full border border-primary/15 bg-[#fbfaf7] px-4 text-sm font-normal normal-case tracking-normal text-base-content outline-none transition-colors placeholder:text-base-content/35 focus:border-primary/50" />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                  What can we help with? <span className="text-accent">*</span>
                  <select required value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-2 h-12 w-full border border-primary/15 bg-[#fbfaf7] px-4 text-sm font-normal normal-case tracking-normal text-base-content outline-none transition-colors focus:border-primary/50">
                    <option value="" disabled>Select a topic</option>
                    {topics.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                  Destination <span className="font-normal normal-case tracking-normal text-base-content/45">(optional)</span>
                  <select value={destination} onChange={(event) => setDestination(event.target.value)} disabled={locationsPending} className="mt-2 h-12 w-full border border-primary/15 bg-[#fbfaf7] px-4 text-sm font-normal normal-case tracking-normal text-base-content outline-none transition-colors focus:border-primary/50 disabled:opacity-60">
                    <option value="">Any destination</option>
                    {locations.map((location) => <option key={location.id} value={location.name}>{location.name}</option>)}
                  </select>
                </label>
              </div>

              <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                Your message <span className="text-accent">*</span>
                <textarea required rows={6} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us how we can help…" className="mt-2 w-full resize-y border border-primary/15 bg-[#fbfaf7] px-4 py-3 text-sm font-normal normal-case leading-6 tracking-normal text-base-content outline-none transition-colors placeholder:text-base-content/35 focus:border-primary/50" />
              </label>

              {submitted && (
                <p role="status" className="border-l-2 border-accent bg-[#fbfaf7] px-4 py-3 text-xs leading-6 text-base-content/70">
                  Your inquiry has not been sent: message delivery isn’t connected on this site yet. Please use the stay booking flow for reservation requests.
                </p>
              )}

              <div className="flex flex-col justify-between gap-4 border-t border-primary/10 pt-6 sm:flex-row sm:items-center">
                <p className="max-w-sm text-[11px] leading-5 text-base-content/50">For room availability and rates, use our booking search so you can select your dates and guests.</p>
                <button type="submit" className="group inline-flex min-h-[52px] shrink-0 items-center justify-center gap-6 bg-primary px-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-primary/90">
                  <MessageCircle size={15} /> Send inquiry <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              </div>
            </form>
          </motion.section>
        </div>
      </main>
    </>
  );
}
