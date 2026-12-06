import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeStats } from '../src/services/stats.js';

const trails = {
  easy: {
    _id: 't1',
    slug: 'easy',
    name: 'Easy Hill',
    difficulty: 'Easy',
    distanceKm: 5,
    elevationGainM: 300,
    peakElevationM: 900,
  },
  mid: {
    _id: 't2',
    slug: 'mid',
    name: 'Mid Fort',
    difficulty: 'Moderate',
    distanceKm: 10.5,
    elevationGainM: 700,
    peakElevationM: 1400,
  },
  hard: {
    _id: 't3',
    slug: 'hard',
    name: 'Hard Peak',
    difficulty: 'Hard',
    distanceKm: 20,
    elevationGainM: 1000,
    peakElevationM: 1894,
  },
};
const hike = (trail, date, durationMin) => ({
  trail,
  completedOn: new Date(`${date}T00:00:00Z`),
  durationMin,
});
const NOW = new Date('2026-12-06T10:00:00Z');

describe('computeStats', () => {
  it('returns zeros and no records for a new user', () => {
    const s = computeStats([], NOW);
    assert.equal(s.totalHikes, 0);
    assert.equal(s.totalDistanceKm, 0);
    assert.equal(s.highestPeak, null);
    assert.equal(s.currentStreakMonths, 0);
    assert.equal(s.records.longestHike, null);
    assert.ok(s.badges.every((b) => !b.earned));
  });

  it('adds up totals, difficulty split and the highest peak', () => {
    const s = computeStats(
      [
        hike(trails.easy, '2026-12-01'),
        hike(trails.mid, '2026-11-15'),
        hike(trails.easy, '2025-05-01'),
      ],
      NOW,
    );
    assert.equal(s.totalHikes, 3);
    assert.equal(s.uniqueTrails, 2);
    assert.equal(s.hikesThisYear, 2);
    assert.equal(s.totalDistanceKm, 20.5);
    assert.equal(s.totalElevationGainM, 1300);
    assert.deepEqual(s.difficultySplit, { Easy: 2, Moderate: 1, Hard: 0 });
    assert.equal(s.highestPeak.slug, 'mid');
  });

  it('builds a 12-month chart ending this month', () => {
    const s = computeStats(
      [
        hike(trails.easy, '2026-12-01'),
        hike(trails.mid, '2026-12-03'),
        hike(trails.hard, '2026-01-20'),
      ],
      NOW,
    );
    assert.equal(s.perMonth[0].month, '2026-01');
    assert.equal(s.perMonth[11].month, '2026-12');
    assert.deepEqual(s.perMonth[11], { month: '2026-12', count: 2, distanceKm: 15.5 });
    assert.equal(s.perMonth[0].count, 1);
  });

  it('counts the month streak across a year boundary', () => {
    const s = computeStats(
      [
        hike(trails.easy, '2026-12-01'),
        hike(trails.easy, '2026-11-01'),
        hike(trails.easy, '2026-01-05'),
        hike(trails.easy, '2025-12-20'),
      ],
      NOW,
    );
    assert.equal(s.currentStreakMonths, 2);
    const jan = computeStats(
      [hike(trails.easy, '2026-01-05'), hike(trails.easy, '2025-12-20')],
      new Date('2026-01-10T00:00:00Z'),
    );
    assert.equal(jan.currentStreakMonths, 2);
  });

  it('keeps a streak alive when the last hike was last month', () => {
    const s = computeStats([hike(trails.easy, '2026-11-10'), hike(trails.easy, '2026-10-10')], NOW);
    assert.equal(s.currentStreakMonths, 2);
    const broken = computeStats([hike(trails.easy, '2026-09-10')], NOW);
    assert.equal(broken.currentStreakMonths, 0);
  });

  it('finds personal records', () => {
    const s = computeStats(
      [
        hike(trails.easy, '2026-12-01', 120),
        hike(trails.hard, '2026-10-01', 480),
        hike(trails.mid, '2026-11-01'),
      ],
      NOW,
    );
    assert.equal(s.records.longestHike.trailSlug, 'hard');
    assert.equal(s.records.biggestClimb.value, 1000);
    assert.equal(s.records.longestTime.value, 480);
  });

  it('awards badges', () => {
    const s = computeStats(
      [
        hike(trails.easy, '2026-07-01'),
        hike(trails.mid, '2026-11-01'),
        hike(trails.hard, '2026-12-01'),
      ],
      NOW,
    );
    const earned = s.badges
      .filter((b) => b.earned)
      .map((b) => b.id)
      .sort();
    assert.deepEqual(earned, ['all-rounder', 'first-steps', 'monsoon', 'sky-walker']);
  });

  it('skips hikes whose trail no longer exists', () => {
    const s = computeStats([hike(null, '2026-12-01'), hike(trails.easy, '2026-12-01')], NOW);
    assert.equal(s.totalHikes, 1);
  });
});
