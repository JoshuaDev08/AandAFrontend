const statusStyles: Record<string, string> = {
  pending: "badge-warning",
  confirmed: "badge-success",
  checked_in: "badge-info",
  completed: "badge-ghost",
  cancelled: "badge-error",
  unpaid: "badge-warning",
  partially_paid: "badge-info",
  paid: "badge-success",
  refunded: "badge-ghost",
};

export default function BookingStatusBadge({ value }: { value: string }) {
  const label = value.replaceAll("_", " ");
  const style = statusStyles[value] ?? "badge-ghost";
  return <span className={"badge badge-sm border-0 capitalize " + style}>{label}</span>;
}
