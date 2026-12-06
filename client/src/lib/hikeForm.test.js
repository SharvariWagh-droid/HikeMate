import { formToHikeBody, hikeToForm, validateHikeForm } from './hikeForm.js';
import { todayLocalISO } from './format.js';

const valid = { completedOn: '2026-03-14', rating: 0, hours: '', minutes: '', notes: '' };

describe('validateHikeForm', () => {
  it('accepts a form with only a date', () => {
    expect(validateHikeForm(valid)).toEqual({});
  });

  it('rejects a missing or future date', () => {
    expect(validateHikeForm({ ...valid, completedOn: '' }).completedOn).toMatch(/choose the date/i);
    expect(validateHikeForm({ ...valid, completedOn: '2999-01-01' }).completedOn).toMatch(
      /future/i,
    );
  });

  it('accepts today', () => {
    expect(validateHikeForm({ ...valid, completedOn: todayLocalISO() })).toEqual({});
  });

  it('rejects minutes above 59, decimals and durations over a week', () => {
    expect(validateHikeForm({ ...valid, minutes: '75' }).duration).toBeDefined();
    expect(validateHikeForm({ ...valid, hours: '1.5' }).duration).toBeDefined();
    expect(validateHikeForm({ ...valid, hours: '200' }).duration).toMatch(/week/i);
  });

  it('rejects notes over 1000 characters', () => {
    expect(validateHikeForm({ ...valid, notes: 'a'.repeat(1001) }).notes).toBeDefined();
  });
});

describe('formToHikeBody', () => {
  it('leaves out empty optional fields for a new hike', () => {
    expect(formToHikeBody({ ...valid, notes: '  great  ' })).toEqual({
      completedOn: '2026-03-14',
      notes: 'great',
    });
  });

  it('combines hours and minutes into durationMin', () => {
    expect(formToHikeBody({ ...valid, rating: 4, hours: '2', minutes: '30' })).toMatchObject({
      rating: 4,
      durationMin: 150,
    });
  });

  it('sends null for cleared fields when editing, so the API removes them', () => {
    expect(formToHikeBody(valid, { editing: true })).toMatchObject({
      rating: null,
      durationMin: null,
    });
  });
});

describe('hikeToForm', () => {
  it('splits a stored duration back into hours and minutes', () => {
    const form = hikeToForm({
      completedOn: '2026-03-14T00:00:00.000Z',
      durationMin: 135,
      rating: 3,
    });
    expect(form).toEqual({
      completedOn: '2026-03-14',
      rating: 3,
      hours: '2',
      minutes: '15',
      notes: '',
    });
  });
});
