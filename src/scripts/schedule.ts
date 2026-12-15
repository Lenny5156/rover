export type EventPhase = 'before' | 'during' | 'after';
export type DayStatus = 'past' | 'today' | 'future';

export function todayInTimeZone(timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function parseISO(value: string): number {
  return Date.parse(`${value}T12:00:00Z`);
}

export function resolvePhase(today: string, startDate: string, endDate: string): EventPhase {
  if (parseISO(today) < parseISO(startDate)) return 'before';
  if (parseISO(today) > parseISO(endDate)) return 'after';
  return 'during';
}

export function resolveDayStatus(date: string, today: string): DayStatus {
  if (date === today) return 'today';
  if (parseISO(date) < parseISO(today)) return 'past';
  return 'future';
}

export function resolveFocusDay(
  stations: Array<{ day: number; date: string }>,
  today: string,
  phase: EventPhase,
): number {
  if (phase === 'before') return stations[0]?.day ?? 1;
  if (phase === 'after') return stations[stations.length - 1]?.day ?? stations.length;

  const todayStation = stations.find((station) => station.date === today);
  if (todayStation) return todayStation.day;

  const upcoming = stations.find((station) => parseISO(station.date) > parseISO(today));
  return upcoming?.day ?? stations[stations.length - 1]?.day ?? 1;
}
