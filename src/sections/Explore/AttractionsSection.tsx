import { MapPin, Navigation, RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router";
import { getApiErrorMessage } from "../../api/client";
import { useAttractions, useLocations } from "../../hooks/usePublicData";
import SectionHeading from "../../components/ui/SectionHeading";
import type { Attraction } from "../../types/public";

function isActive(attraction: Attraction) {
  return attraction.is_active !== false && attraction.status?.toLowerCase() !== "inactive";
}

function locationName(attraction: Attraction) {
  if (typeof attraction.location === "string") return attraction.location;
  return attraction.location?.name ?? attraction.location_name ?? "Nearby";
}

export default function AttractionsSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const locationFilter = searchParams.get("location") ?? "";
  const { data: attractions = [], isPending, isError, error, refetch } = useAttractions(locationFilter || undefined);
  const { data: locations = [] } = useLocations();
  const visibleAttractions = attractions.filter(isActive);
  const grouped = visibleAttractions.reduce<Record<string, Attraction[]>>((groups, attraction) => {
    const group = locationName(attraction);
    (groups[group] ??= []).push(attraction);
    return groups;
  }, {});

  function updateLocation(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("location", value);
    else next.delete("location");
    setSearchParams(next, { preventScrollReset: true });
  }

  return (
    <section id="attractions" aria-labelledby="attractions-heading" className="bg-[#eee9de] px-6 py-20 sm:px-10 sm:py-24 lg:px-[6vw] lg:py-32">
      <div className="mx-auto max-w-[1600px]">
        <SectionHeading headingId="attractions-heading" eyebrow="Explore the Neighborhood" title={<>Nearby <em className="font-normal italic">attractions</em></>} description="Discover the places, views and local experiences around each A&A destination." />
        <div className="mb-9 flex flex-col gap-3 border-b border-primary/15 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-7 text-base-content/65">Choose a destination to see nearby places.</p>
          <label className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
            Location
            <select value={locationFilter} onChange={(event) => updateLocation(event.target.value)} className="select select-bordered h-11 min-w-48 rounded-none border-primary/20 bg-base-100 text-xs font-normal normal-case tracking-normal">
              <option value="">All locations</option>
              {locations.map((location) => <option key={location.id} value={location.slug}>{location.name}</option>)}
            </select>
          </label>
        </div>

        {isPending ? (
          <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-52 animate-pulse bg-base-100/70" />)}<span className="sr-only">Loading nearby attractions</span></div>
        ) : isError ? (
          <div role="alert" className="flex flex-col items-start gap-4 border border-primary/15 bg-base-100 p-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-7 text-base-content/70">{getApiErrorMessage(error)}</p>
            <button type="button" onClick={() => void refetch()} className="inline-flex items-center gap-2 border-b border-primary pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary"><RefreshCw size={14} /> Try again</button>
          </div>
        ) : visibleAttractions.length === 0 ? (
          <p className="border border-primary/15 bg-base-100 px-6 py-10 text-center text-sm text-base-content/65">No nearby attractions are currently available{locationFilter ? " for this location" : ""}.</p>
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([group, items]) => (
              <div key={group}>
                <h3 className="mb-5 flex items-center gap-3 font-serif text-2xl font-normal text-primary"><MapPin size={18} className="text-accent" />{group}</h3>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((attraction) => {
                    const distance = attraction.distance ?? attraction.distance_km;
                    const mapUrl = attraction.map_url || (attraction.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(attraction.address)}` : undefined);
                    return <article key={attraction.id} className="flex min-h-52 flex-col border border-primary/10 bg-base-100 p-6 sm:p-7">
                      <h4 className="font-serif text-[25px] leading-tight text-primary">{attraction.name}</h4>
                      {attraction.description && <p className="mt-3 text-sm leading-7 text-base-content/65">{attraction.description}</p>}
                      <div className="mt-auto space-y-2 pt-6 text-xs leading-6 text-base-content/65">
                        {attraction.address && <p className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-accent" />{attraction.address}</p>}
                        {distance != null && <p className="pl-[23px]">{typeof distance === "number" ? `${distance} km away` : distance}</p>}
                        {mapUrl && <a href={mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 pl-[23px] font-semibold uppercase tracking-[0.08em] text-primary hover:text-accent"><Navigation size={14} />View map</a>}
                      </div>
                    </article>;
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
