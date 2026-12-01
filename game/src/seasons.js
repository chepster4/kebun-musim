// Kebun Musim — the season calendar: which season a day falls in, what comes next,
// and the strip of days the HUD draws so the player can plan around the seasons.

import { DAYS_PER_SEASON, SEASONS, dayInSeason, seasonAt } from './config.js';

/** Season object for `day` (1-based). */
export function seasonOf(day) {
  return seasonAt(day);
}

/** 1-based day inside the current season. */
export function dayOfSeason(day) {
  return dayInSeason(day);
}

/** The season after the one `day` falls in. */
export function nextSeason(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[(index + 1) % SEASONS.length];
}

/** Days left in the current season, including today. */
export function daysLeftInSeason(day) {
  return DAYS_PER_SEASON - dayInSeason(day) + 1;
}

/** True on the last day of a season — the night the weather turns. */
export function isSeasonTurn(day) {
  return dayInSeason(day) === DAYS_PER_SEASON;
}

/**
 * The calendar strip: one cell per day of the current season, each with its
 * number, whether it is today, and whether it has passed.
 */
export function calendarStrip(day) {
  const season = seasonOf(day);
  const today = dayInSeason(day);
  const cells = [];
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    cells.push({ day: d, season: season.name, isToday: d === today, isPast: d < today });
  }
  return { season, today, cells };
}

/** One-line season summary for the top bar, e.g. "Musim Panas — Hari 3/5". */
export function seasonLine(day) {
  const season = seasonOf(day);
  return `${season.label} — Hari ${dayInSeason(day)}/${DAYS_PER_SEASON}`;
}
