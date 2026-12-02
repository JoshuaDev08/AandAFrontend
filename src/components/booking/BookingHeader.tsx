import { ArrowLeft } from "lucide-react";

type BookingHeaderProps = {
  canEditStay: boolean;
  onEditStay: () => void;
};

export default function BookingHeader({ canEditStay, onEditStay }: BookingHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden bg-primary px-6 pb-16 pt-32 text-white sm:px-10 sm:pb-24 lg:px-[6vw]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 -z-10 size-[34rem] rounded-full border border-white/[0.07] sm:-right-16 sm:-top-48" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 -z-10 size-[24rem] rounded-full border border-white/[0.07] sm:right-8 sm:-top-32" />
      <div className="mx-auto max-w-[1320px]">
        {canEditStay && (
          <button type="button" onClick={onEditStay} className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65 transition-colors hover:text-white">
            <ArrowLeft size={14} /> Change search
          </button>
        )}
        <p className="mb-4 mt-10 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E7DDC8]">
          A&A Garden Suites <span className="mx-2 text-white/30">/</span> Reservations
        </p>
        <h1 className="font-serif text-[clamp(46px,7vw,82px)] font-normal leading-[0.98] tracking-[-0.04em]">
          Make your <em className="font-normal italic text-[#E7DDC8]">reservation.</em>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-white/70">
          Thoughtful spaces, ready when you are. Share a few details and we’ll send your request to the resort team.
        </p>
      </div>
    </section>
  );
}
