import { parse, Duration } from 'iso8601-duration';

export default function formatDuration(duration: string | number): string {
  // New API returns seconds as a number.
  if (typeof duration === 'number') {
    const totalMinutes = Math.round(duration / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes} minutes`;
  }

  const resultTime = parse(duration);
  let formattedTime = '';
  for (const i in resultTime) {
    const timeFragment = resultTime[i as keyof Duration] || 0;
    formattedTime += timeFragment > 0 ? `${timeFragment} ${i} ` : '';
  }
  return formattedTime.trim();
}
