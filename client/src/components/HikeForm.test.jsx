import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HikeForm from './HikeForm.jsx';

describe('HikeForm', () => {
  it('shows validation errors and does not submit invalid input', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<HikeForm submitLabel="Save hike" onSubmit={onSubmit} />);

    await user.clear(screen.getByLabelText('Date completed'));
    await user.type(screen.getByLabelText('Minutes'), '90');
    await user.click(screen.getByRole('button', { name: 'Save hike' }));

    expect(screen.getByText('Choose the date of your hike.')).toBeInTheDocument();
    expect(screen.getByText('Use whole hours and 0–59 minutes.')).toBeInTheDocument();
    expect(screen.getByLabelText('Date completed')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the API body for a valid hike', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue();
    render(<HikeForm submitLabel="Save hike" onSubmit={onSubmit} />);

    await user.click(screen.getByLabelText('4 stars'));
    await user.type(screen.getByLabelText('Hours'), '3');
    await user.type(screen.getByLabelText('Notes (optional)'), 'Misty summit');
    await user.click(screen.getByRole('button', { name: 'Save hike' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ rating: 4, durationMin: 180, notes: 'Misty summit' }),
    );
  });

  it('sends null for a rating the user cleared while editing', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue();
    const hike = { completedOn: '2026-03-14T00:00:00.000Z', rating: 5, durationMin: 60, notes: '' };
    render(<HikeForm hike={hike} submitLabel="Save changes" onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Clear rating' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ rating: null, durationMin: 60 }),
    );
  });
});
