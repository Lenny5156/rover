import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export type ProgramEntry = {
  time: string;
  title: string;
  detail?: string;
};

export type StationConfig = {
  date: string;
  city: string;
  country: string;
  station: string;
  short: string;
  theme: string;
  entries: ProgramEntry[];
};

export type PhaseFact = {
  label: string;
  value: string;
};

export type EventConfig = {
  event: {
    name: string;
    tagline: string;
    location: string;
    route: string;
    company: string;
    class: string;
    ticket_line: string;
  };
  organizer: {
    name: string;
    email: string;
    phone?: string;
    website?: string;
  };
  display: {
    timezone: string;
  };
  phases: {
    before: {
      eyebrow: string;
      ornament: string;
      title: string;
      lead: string;
      cta_primary: string;
      cta_secondary: string;
      facts: PhaseFact[];
    };
    during: {
      eyebrow: string;
      ornament: string;
      cta_primary: string;
      cta_secondary: string;
    };
    after: {
      eyebrow: string;
      ornament: string;
      title: string;
      lead: string;
      cta_primary: string;
      cta_secondary: string;
    };
  };
  stations: StationConfig[];
};

export type Station = StationConfig & {
  day: number;
  label: string;
  weekday: string;
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const configPath = path.join(root, 'config/event.yaml');

const raw = parse(fs.readFileSync(configPath, 'utf8')) as EventConfig;

function formatLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(date);
}

function formatWeekday(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(date);
}

function formatRange(startIso: string, endIso: string): string {
  const start = new Date(`${startIso}T12:00:00Z`);
  const end = new Date(`${endIso}T12:00:00Z`);
  const dayMonth = new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  const startText = dayMonth.format(start);
  const endText = new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(end);
  return `${startText} – ${endText}`;
}

export const config = raw;

export const event = {
  ...raw.event,
  dates: formatRange(raw.stations[0].date, raw.stations[raw.stations.length - 1].date),
  startDate: raw.stations[0].date,
  endDate: raw.stations[raw.stations.length - 1].date,
};

export const organizer = raw.organizer;

export const display = raw.display;

export const phases = raw.phases;

export const programm: Station[] = raw.stations.map((stop, index) => ({
  ...stop,
  day: index + 1,
  label: formatLabel(stop.date),
  weekday: formatWeekday(stop.date),
}));
