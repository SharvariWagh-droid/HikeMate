import { formatDuration } from './format.js';

describe('formatDuration', () => {
  it('shows walking hours for a day hike', () => {
    expect(formatDuration({ durationHours: 6 })).toBe('6 h');
  });

  it('shows the usual number of days for a multi-day trek', () => {
    expect(formatDuration({ durationHours: 40, days: 8 })).toBe('8 days');
  });
});
