import {
  resolveDayStatus,
  resolveFocusDay,
  resolvePhase,
  todayInTimeZone,
  type EventPhase,
} from './schedule';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileQuery = window.matchMedia('(max-width: 899px)');

type StationData = {
  day: number;
  date: string;
  city: string;
  country: string;
  station: string;
  short: string;
  theme: string;
  weekday: string;
  label: string;
  entries: Array<{ time: string; title: string; detail?: string }>;
};

function readStations(): StationData[] {
  const node = document.getElementById('hero-stations-data');
  if (!node?.textContent) return [];
  try {
    return JSON.parse(node.textContent) as StationData[];
  } catch {
    return [];
  }
}

function fillHero(phase: EventPhase, todayStation: StationData | undefined) {
  document.querySelectorAll<HTMLElement>('[data-hero-phase]').forEach((panel) => {
    panel.hidden = panel.dataset.heroPhase !== phase;
  });

  if (phase !== 'during' || !todayStation) return;

  const setText = (selector: string, value: string) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  };

  setText('[data-hero-during-day]', `Tag ${todayStation.day}`);
  setText('[data-hero-during-weekday]', todayStation.weekday);
  setText('[data-hero-during-city]', todayStation.city);
  setText('[data-hero-during-station]', todayStation.station);
  setText('[data-hero-during-theme]', todayStation.theme);

  const cta = document.querySelector<HTMLAnchorElement>('[data-hero-during-cta]');
  if (cta) cta.href = `#station-${todayStation.day}`;

  const agenda = document.querySelector('[data-hero-during-agenda]');
  if (agenda) {
    agenda.innerHTML = todayStation.entries
      .map(
        (entry) =>
          `<li><time>${entry.time}</time><span>${entry.title}${
            entry.detail ? ` — ${entry.detail}` : ''
          }</span></li>`,
      )
      .join('');
  }
}

export function initTrainRail() {
  const rail = document.querySelector<HTMLElement>('[data-train-rail]');
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!rail) return;

  const timeZone =
    rail.dataset.timezone || hero?.dataset.timezone || 'Europe/Zurich';
  const startDate = rail.dataset.start || hero?.dataset.start || '';
  const endDate = rail.dataset.end || hero?.dataset.end || '';
  const today = todayInTimeZone(timeZone);
  const phase = resolvePhase(today, startDate, endDate);
  const stationData = readStations();

  document.documentElement.dataset.phase = phase;
  rail.dataset.phase = phase;

  const allLinks = Array.from(rail.querySelectorAll<HTMLAnchorElement>('[data-stop-link]'));
  const allStations = Array.from(document.querySelectorAll<HTMLElement>('[data-station]'));
  const weekdayItems = Array.from(rail.querySelectorAll<HTMLElement>('[data-weekday-item]'));
  const scrollBox = rail.querySelector<HTMLElement>('[data-rail-scroll]');
  const train = rail.querySelector<HTMLElement>('[data-train]');
  const pastDrawer = document.querySelector<HTMLDetailsElement>('[data-past-drawer]');
  const pastSlot = document.querySelector<HTMLElement>('[data-past-slot]');
  const stationList = document.querySelector<HTMLElement>('[data-station-list]');
  const programLead = document.querySelector<HTMLElement>('[data-program-lead]');
  const pastLabel = document.querySelector<HTMLElement>('[data-past-drawer-label]');
  const pastHint = document.querySelector<HTMLElement>('[data-past-drawer-hint]');

  if (allLinks.length === 0 || allStations.length === 0) return;

  allStations.forEach((station, index) => {
    const date = station.dataset.date ?? '';
    const status = resolveDayStatus(date, today);
    station.dataset.status = status;
    station.classList.toggle('is-past', status === 'past');
    station.classList.toggle('is-today', status === 'today');
    station.classList.toggle('is-future', status === 'future');

    const link = allLinks[index];
    if (link) {
      link.dataset.status = status;
      link.classList.toggle('is-past', status === 'past');
      link.classList.toggle('is-today', status === 'today');
      link.classList.toggle('is-future', status === 'future');
    }

    const weekday = weekdayItems[index];
    if (weekday) {
      weekday.dataset.status = status;
      weekday.classList.toggle('is-past', status === 'past');
      weekday.classList.toggle('is-today', status === 'today');
      weekday.classList.toggle('is-future', status === 'future');
    }
  });

  const focusDay = resolveFocusDay(
    allStations.map((station) => ({
      day: Number(station.dataset.day ?? 1),
      date: station.dataset.date ?? '',
    })),
    today,
    phase,
  );

  const todayStation = stationData.find((stop) => stop.date === today)
    ?? stationData.find((stop) => stop.day === focusDay);

  fillHero(phase, todayStation);

  if (programLead) {
    if (phase === 'before') {
      programLead.textContent =
        'Vor der Abfahrt: alle Haltestellen der kommenden Reise im Überblick.';
    } else if (phase === 'during') {
      programLead.textContent =
        'Heute steht im Fokus. Vergangene Tage sind unten aufklappbar verborgen.';
    } else {
      programLead.textContent =
        'Die Reise ist vorbei — alle Haltestellen bleiben als Erinnerung sichtbar.';
    }
  }

  // Past stations: during → collapsible drawer; otherwise all in main list
  // Rail always keeps every stop visible.
  const pastStations = allStations.filter((station) => station.dataset.status === 'past');
  if (phase === 'during' && pastDrawer && pastSlot && stationList && pastStations.length > 0) {
    pastDrawer.hidden = false;
    pastStations.forEach((station) => pastSlot.appendChild(station));
    if (pastLabel) {
      pastLabel.textContent = `${pastStations.length} vergangene Haltestelle${
        pastStations.length === 1 ? '' : 'n'
      }`;
    }
    if (pastHint) pastHint.textContent = 'Aufklappen';
    pastDrawer.addEventListener('toggle', () => {
      if (pastHint) pastHint.textContent = pastDrawer.open ? 'Zuklappen' : 'Aufklappen';
      syncObservableStations();
    });
  } else if (pastDrawer) {
    pastDrawer.hidden = true;
    if (stationList && pastSlot) {
      Array.from(pastSlot.querySelectorAll<HTMLElement>('[data-station]')).forEach((station) => {
        stationList.appendChild(station);
      });
    }
  }

  // Rail always uses the full stop list
  const links = allLinks;
  links.forEach((link, index) => {
    link.hidden = false;
    link.dataset.stopIndex = String(index);
    const item = link.closest<HTMLElement>('li');
    if (item) item.hidden = false;
  });
  weekdayItems.forEach((weekday) => {
    weekday.hidden = false;
  });
  rail.style.setProperty('--stops', String(Math.max(links.length, 1)));
  rail.dataset.visibleStops = String(Math.max(links.length, 1));

  let stations: HTMLElement[] = [];
  let active = -1;
  let lockedUntil = 0;
  let movingTimer = 0;
  let observer: IntersectionObserver | null = null;

  const setMoving = (on: boolean) => {
    if (!train || reduceMotion) return;
    train.classList.toggle('is-moving', on);
    window.clearTimeout(movingTimer);
    if (on) {
      movingTimer = window.setTimeout(() => train.classList.remove('is-moving'), 950);
    }
  };

  const centerActiveInRail = () => {
    if (!scrollBox || links.length === 0) return;
    const btn = links[active];
    if (!btn) return;
    const btnRect = btn.getBoundingClientRect();
    const boxRect = scrollBox.getBoundingClientRect();
    const delta = btnRect.left + btnRect.width / 2 - (boxRect.left + boxRect.width / 2);
    scrollBox.scrollBy({ left: delta, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const setActive = (index: number, { scrollRail = true, animate = true } = {}) => {
    if (links.length === 0) return;
    const next = Math.max(0, Math.min(index, links.length - 1));
    if (next === active) {
      if (scrollRail) centerActiveInRail();
      return;
    }
    if (animate && active !== -1) setMoving(true);
    active = next;
    rail.style.setProperty('--active', String(active));
    rail.dataset.active = String(active);

    links.forEach((link, i) => {
      link.setAttribute('aria-current', i === active ? 'true' : 'false');
    });

    if (scrollRail) centerActiveInRail();
  };

  const syncObservableStations = () => {
    // Content observer: past stations only when drawer is open
    stations = allStations.filter((station) => {
      if (phase !== 'during') return true;
      if (station.dataset.status !== 'past') return true;
      return Boolean(pastDrawer?.open);
    });

    stations.forEach((station, index) => {
      station.dataset.station = String(index);
    });

    if (observer) observer.disconnect();
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (performance.now() < lockedUntil) return;
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          const day = Number((visible.target as HTMLElement).dataset.day ?? 0);
          const index = links.findIndex((link) => Number(link.dataset.day) === day);
          if (index >= 0) setActive(index);
        },
        {
          rootMargin: '-20% 0px -55% 0px',
          threshold: [0.15, 0.35, 0.6],
        },
      );
      stations.forEach((station) => observer?.observe(station));
    }
  };

  const focusStop = (link: HTMLAnchorElement, { animate = true } = {}) => {
    const index = Number(link.dataset.stopIndex ?? 0);
    lockedUntil = performance.now() + (reduceMotion ? 0 : 1200);

    if (phase === 'during' && link.dataset.status === 'past' && pastDrawer && !pastDrawer.open) {
      pastDrawer.open = true;
      if (pastHint) pastHint.textContent = 'Zuklappen';
      syncObservableStations();
    }

    setActive(index, { scrollRail: true, animate });

    const target = document.querySelector(link.getAttribute('href') ?? '');
    if (target) {
      // wait a frame so opened drawer lays out before scrolling
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
      history.replaceState(null, '', link.getAttribute('href') ?? '');
    }
  };

  allLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      focusStop(link);
    });
  });

  syncObservableStations();

  const hash = window.location.hash;
  let initialDay = focusDay;
  if (hash.startsWith('#station-')) {
    initialDay = Number(hash.replace('#station-', '')) || focusDay;
    const hashLink = links.find((link) => Number(link.dataset.day) === initialDay);
    if (hashLink) {
      focusStop(hashLink, { animate: false });
    }
  } else {
    const initialIndex = Math.max(
      0,
      links.findIndex((link) => Number(link.dataset.day) === initialDay),
    );
    active = -1;
    setActive(initialIndex, { scrollRail: true, animate: false });
  }

  // Hero sichtbar lassen — Zugleiste zentrieren, Seite nicht zum Tag wegspringen
  requestAnimationFrame(() => centerActiveInRail());

  mobileQuery.addEventListener('change', () => {
    centerActiveInRail();
  });
}
