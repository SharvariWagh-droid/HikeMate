// Turns one day of forecast into a 0-100 "hike-ability" score with human-readable reasons.
// Every day starts at 100 and loses points for rain, wind, heat, cold and thunderstorms.
// The weights are a simple, explainable heuristic, not a scientific model.

const STORM_CODES = new Set([95, 96, 99]); // WMO weather codes for thunderstorms

export function scoreDay({
  precipProbability,
  precipMm,
  gustMaxKmh,
  tempMaxC,
  tempMinC,
  weatherCode,
}) {
  let score = 100;
  const reasons = [];

  // Rain: chance of rain costs up to 40 points, heavy totals cost more.
  const rainPenalty = Math.round((precipProbability ?? 0) * 0.4);
  if (rainPenalty >= 10) reasons.push(`${precipProbability}% chance of rain`);
  score -= rainPenalty;
  if (precipMm >= 25) {
    score -= 20;
    reasons.push(`Heavy rain expected (${precipMm} mm)`);
  } else if (precipMm >= 10) {
    score -= 10;
    reasons.push(`Steady rain expected (${precipMm} mm)`);
  }

  // Wind: strong gusts are dangerous on exposed ridges and fort walls.
  if (gustMaxKmh >= 60) {
    score -= 25;
    reasons.push(`Very strong gusts up to ${gustMaxKmh} km/h`);
  } else if (gustMaxKmh >= 40) {
    score -= 10;
    reasons.push(`Gusty wind up to ${gustMaxKmh} km/h`);
  }

  // Heat and cold: 3 points per degree beyond a comfortable range, capped at 25.
  if (tempMaxC > 32) {
    score -= Math.min(25, Math.round((tempMaxC - 32) * 3));
    reasons.push(`Hot, up to ${tempMaxC}°C`);
  }
  if (tempMinC < 5) {
    score -= Math.min(25, Math.round((5 - tempMinC) * 3));
    reasons.push(`Cold, down to ${tempMinC}°C`);
  }

  if (STORM_CODES.has(weatherCode)) {
    score -= 35;
    reasons.push('Thunderstorms forecast');
  }

  score = Math.max(0, Math.min(100, score));
  return { score, label: labelFor(score), reasons };
}

export function labelFor(score) {
  if (score >= 75) return 'Great';
  if (score >= 50) return 'Fair';
  if (score >= 25) return 'Poor';
  return 'Avoid';
}

// The best day is the highest score (earliest wins a tie), but only if it is at least "Fair".
export function pickBestDay(days) {
  let best = null;
  for (const day of days) {
    if (day.score >= 50 && (!best || day.score > best.score)) best = day;
  }
  return best ? best.date : null;
}
