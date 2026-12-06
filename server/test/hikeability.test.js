import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { labelFor, pickBestDay, scoreDay } from '../src/services/hikeability.js';

const calmDay = {
  precipProbability: 0,
  precipMm: 0,
  gustMaxKmh: 15,
  tempMaxC: 26,
  tempMinC: 15,
  weatherCode: 1,
};

describe('hike-ability scoring', () => {
  it('gives a calm, dry, mild day a perfect score', () => {
    assert.deepEqual(scoreDay(calmDay), { score: 100, label: 'Great', reasons: [] });
  });

  it('penalises rain chance and heavy rain', () => {
    const { score, reasons } = scoreDay({ ...calmDay, precipProbability: 80, precipMm: 30 });
    assert.equal(score, 100 - 32 - 20);
    assert.equal(reasons.length, 2);
  });

  it('penalises strong gusts more than moderate ones', () => {
    assert.equal(scoreDay({ ...calmDay, gustMaxKmh: 45 }).score, 90);
    assert.equal(scoreDay({ ...calmDay, gustMaxKmh: 70 }).score, 75);
  });

  it('penalises heat and cold, capped at 25 points each', () => {
    assert.equal(scoreDay({ ...calmDay, tempMaxC: 35 }).score, 91);
    assert.equal(scoreDay({ ...calmDay, tempMaxC: 50 }).score, 75);
    assert.equal(scoreDay({ ...calmDay, tempMinC: 2 }).score, 91);
  });

  it('penalises thunderstorms heavily', () => {
    const { score, reasons } = scoreDay({ ...calmDay, weatherCode: 95 });
    assert.equal(score, 65);
    assert.ok(reasons.includes('Thunderstorms forecast'));
  });

  it('never goes below zero', () => {
    const awful = {
      precipProbability: 100,
      precipMm: 80,
      gustMaxKmh: 90,
      tempMaxC: 45,
      tempMinC: 15,
      weatherCode: 99,
    };
    assert.equal(scoreDay(awful).score, 0);
    assert.equal(scoreDay(awful).label, 'Avoid');
  });

  it('labels score bands', () => {
    assert.deepEqual([80, 60, 30, 10].map(labelFor), ['Great', 'Fair', 'Poor', 'Avoid']);
  });

  it('picks the highest-scoring day, earliest on a tie, and only if at least Fair', () => {
    const days = [
      { date: 'a', score: 60 },
      { date: 'b', score: 90 },
      { date: 'c', score: 90 },
    ];
    assert.equal(pickBestDay(days), 'b');
    assert.equal(pickBestDay([{ date: 'x', score: 40 }]), null);
  });
});
