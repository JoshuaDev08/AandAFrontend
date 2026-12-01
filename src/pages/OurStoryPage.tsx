import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Heart, Leaf, Sparkles } from "lucide-react";
import EditorialHero from "../components/ui/EditorialHero";
import { useLocations } from "../hooks/usePublicData";

const values = [
  {
    number: "01",
    icon: Leaf,
    title: "Rooted in nature",
    description:
      "Our destinations begin with their surroundings. Gardens, open air, and a slower rhythm invite you to feel more connected to the place around you.",
  },
  {
    number: "02",
    icon: Heart,
    title: "Warm by nature",
    description:
      "Thoughtful Filipino hospitality shapes the welcome: personal, generous, and grounded in making every guest feel at ease.",
  },
  {
    number: "03",
    icon: Sparkles,
    title: "Made for moments",
    description:
      "A restful weekend, time with family, or a celebration worth remembering—each stay gives you room to be present for what matters.",
  },
];

export default function OurStoryPage() {
  const reduceMotion = useReducedMotion();
  const { data: locations = [], isSuccess } = useLocations();

  const reveal = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: 0.7,
      delay: reduceMotion ? 0 : delay,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });

  return (
    <>
      <EditorialHero
        eyebrow="A&A Garden Suites · Our story"
        title={
          <>
            A quieter way
            <br />
            <em className="font-normal italic text-[#E7DDC8]">to get away.</em>
          </>
        }
        description="We create nature-led places to pause, reconnect, and feel at home—where thoughtful spaces meet the warmth of Filipino hospitality."
        image="/images/hero_background.jpg"
        imageAlt="A peaceful garden setting at A&A Garden Suites"
      />

      <section aria-labelledby="story-begins-heading" className="bg-[#f8f7f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-[8vw] lg:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
          <motion.div {...reveal()} className="lg:sticky lg:top-32 lg:self-start">
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary"><span className="h-px w-9 bg-accent" />The heart of A&A</p>
            <h2 id="story-begins-heading" className="font-serif text-[clamp(42px,5vw,70px)] leading-[1.04] tracking-[-0.04em] text-primary">
              A place to feel <em className="font-normal italic">more present.</em>
            </h2>
            {isSuccess && locations.length > 0 && (
              <div className="mt-9 inline-flex items-center gap-4 border-t border-primary/15 pt-5">
                <span className="font-serif text-5xl text-primary">{String(locations.length).padStart(2, "0")}</span>
                <span className="max-w-32 text-[10px] font-semibold uppercase leading-5 tracking-[0.14em] text-base-content/55">{locations.length === 1 ? "destination to discover" : "destinations to discover"}</span>
              </div>
            )}
          </motion.div>

          <motion.div {...reveal(0.12)} className="space-y-6 border-l border-primary/15 pl-6 sm:pl-10 lg:pl-14">
            <p className="font-serif text-[clamp(22px,2.5vw,31px)] leading-[1.55] text-primary">
              Across every A&A destination, we create places to reconnect—with nature, with people you love, and with yourself.
            </p>
            <p className="text-sm leading-8 text-base-content/65">
              Our story begins with a garden retreat in Tagaytay and continues through a growing collection of distinctive settings across the Philippines. Each place is shaped by its surroundings, with considered spaces that make it easy to settle in and slow down.
            </p>
            <p className="text-sm leading-8 text-base-content/65">
              What stays constant is the feeling we hope to leave with you: a warm welcome, thoughtful care, and a little more space for the moments that matter.
            </p>
            <Link to="/locations" className="group inline-flex items-center gap-3 border-b border-primary pb-2 pt-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-primary transition-colors hover:text-secondary">
              Get to know our destinations <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </motion.div>
        </div>
      </section>

      <section aria-labelledby="our-belief-heading" className="relative overflow-hidden bg-primary px-6 py-20 text-white sm:px-10 sm:py-24 lg:px-[8vw] lg:py-32">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-32 size-[34rem] rounded-full border border-white/[0.08]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-5 -top-10 size-[22rem] rounded-full border border-white/[0.08]" />
        <div className="relative mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
          <motion.div {...reveal()}>
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E7DDC8]"><span className="h-px w-9 bg-accent" />What we believe</p>
            <h2 id="our-belief-heading" className="font-serif text-[clamp(40px,5vw,66px)] leading-[1.06] tracking-[-0.035em]">
              The best escapes bring us <em className="font-normal italic text-[#E7DDC8]">closer.</em>
            </h2>
          </motion.div>
          <div className="grid gap-0 sm:grid-cols-3">
            {values.map(({ number, icon: Icon, title, description }, index) => (
              <motion.article
                key={number}
                {...reveal(index * 0.1)}
                className="border-t border-white/20 py-7 sm:border-l sm:border-t-0 sm:px-6 sm:first:border-l-0 sm:first:pl-0"
              >
                <div className="flex items-center justify-between text-[#E7DDC8]"><span className="text-[10px] tracking-[0.16em]">{number}</span><Icon size={19} strokeWidth={1.3} /></div>
                <h3 className="mt-8 font-serif text-2xl">{title}</h3>
                <p className="mt-4 text-[13px] leading-7 text-white/65">{description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#eee9de] px-6 py-16 sm:px-10 sm:py-20 lg:px-[8vw] lg:py-24">
        <motion.div {...reveal()} className="mx-auto flex max-w-[1400px] flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">Come find your place</p>
            <h2 className="mt-3 font-serif text-[clamp(30px,4vw,46px)] leading-tight text-primary">Your next story starts with a stay.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/locations" className="group inline-flex min-h-[52px] items-center gap-5 border border-primary px-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-primary transition-colors hover:bg-primary hover:text-white">
              Explore locations <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link to="/accommodations" className="group inline-flex min-h-[52px] items-center gap-5 bg-primary px-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-primary/90">
              Find a stay <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>
      </section>
    </>
  );
}
