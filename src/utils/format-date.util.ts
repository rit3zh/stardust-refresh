const formatDate = (date: string, month: "short" | "long"): string => {
  const day: Date = new Date(`${date}T12:00:00`);
  const thisYear: boolean = day.getFullYear() === new Date().getFullYear();
  return day.toLocaleDateString("en-US", {
    month,
    day: "numeric",
    year: thisYear ? undefined : "numeric",
  });
};

const formatLongDate = <T extends string>(date: T): string =>
  formatDate(date, "long");
const formatShortDate = <T extends string>(date: T): string =>
  formatDate(date, "short");

export { formatLongDate, formatShortDate };
