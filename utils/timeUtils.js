export function convertUKtoLocal(ukDate, ukTime) {
  const [hours, minutes] = ukTime.split(":");
  const dateObj = new Date(ukDate);
  dateObj.setUTCHours(hours, minutes);

  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const localTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: userTimeZone,
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  }).format(dateObj);

  const localDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: userTimeZone,
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dateObj);

  return { localTime, localDate };
}

export function format12Hour(time24) {
  const [h, m] = time24.split(":");
  const hour = parseInt(h);
  const ampm = hour >= 12 ? "PM" : "AM";
  const adjusted = hour % 12 === 0 ? 12 : hour % 12;
  return `${adjusted}:${m} ${ampm}`;
}
