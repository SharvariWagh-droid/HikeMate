import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterBar from './FilterBar.jsx';

const noFilters = { q: '', difficulty: [] };

function setup(filters = noFilters) {
  const onChange = vi.fn();
  const onClear = vi.fn();
  render(
    <FilterBar
      filters={filters}
      states={['Maharashtra', 'Uttarakhand']}
      onChange={onChange}
      onClear={onClear}
    />,
  );
  return { onChange, onClear, user: userEvent.setup() };
}

describe('FilterBar', () => {
  afterEach(() => vi.useRealTimers());

  it('waits until typing pauses before searching', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<FilterBar filters={noFilters} states={[]} onChange={onChange} onClear={vi.fn()} />);
    const input = screen.getByLabelText('Search trails');
    fireEvent.change(input, { target: { value: 'kal' } });
    fireEvent.change(input, { target: { value: 'kalsubai ' } });
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ q: 'kalsubai' });
  });

  it('toggles difficulties on and off', async () => {
    const { onChange, user } = setup({ q: '', difficulty: ['Easy'] });
    expect(screen.getByRole('button', { name: 'Easy' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Hard' }));
    expect(onChange).toHaveBeenLastCalledWith({ difficulty: ['Easy', 'Hard'] });
    await user.click(screen.getByRole('button', { name: 'Easy' }));
    expect(onChange).toHaveBeenLastCalledWith({ difficulty: [] });
  });

  it('turns a distance preset into minKm and maxKm', async () => {
    const { onChange, user } = setup();
    await user.selectOptions(screen.getByLabelText('Distance'), '5-10');
    expect(onChange).toHaveBeenLastCalledWith({ minKm: 5, maxKm: 10 });
    await user.selectOptions(screen.getByLabelText('Distance'), '15-');
    expect(onChange).toHaveBeenLastCalledWith({ minKm: 15, maxKm: undefined });
    await user.selectOptions(screen.getByLabelText('Distance'), '');
    expect(onChange).toHaveBeenLastCalledWith({ minKm: undefined, maxKm: undefined });
  });

  it('shows the current distance preset from the URL values', () => {
    setup({ ...noFilters, minKm: 10, maxKm: 15 });
    expect(screen.getByLabelText('Distance')).toHaveValue('10-15');
  });

  it('filters by state and season', async () => {
    const { onChange, user } = setup();
    await user.selectOptions(screen.getByLabelText('State'), 'Uttarakhand');
    expect(onChange).toHaveBeenLastCalledWith({ state: 'Uttarakhand' });
    await user.selectOptions(screen.getByLabelText('Best season'), 'Monsoon');
    expect(onChange).toHaveBeenLastCalledWith({ season: 'Monsoon' });
  });

  it('offers "Clear filters" only when a filter is active', async () => {
    setup();
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
  });

  it('clears filters and the search box', async () => {
    const { onClear, user } = setup({ q: 'raj', difficulty: ['Hard'] });
    expect(screen.getByLabelText('Search trails')).toHaveValue('raj');
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByLabelText('Search trails')).toHaveValue('');
  });
});
