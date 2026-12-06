import { render, screen } from '@testing-library/react';
import HikeabilityBadge from './HikeabilityBadge.jsx';

describe('HikeabilityBadge', () => {
  it('shows the label and the score, with "out of 100" for screen readers', () => {
    render(<HikeabilityBadge score={92} label="Great" />);
    expect(screen.getByText('Great')).toBeInTheDocument();
    expect(screen.getByText('Great').parentElement).toHaveTextContent('Great·92 out of 100');
  });

  it.each([
    ['Great', 'bg-forest-100'],
    ['Fair', 'bg-amber-100'],
    ['Poor', 'bg-ember-100'],
    ['Avoid', 'bg-red-100'],
  ])('uses a distinct colour for %s days', (label, colourClass) => {
    render(<HikeabilityBadge score={50} label={label} />);
    expect(screen.getByText(label).parentElement).toHaveClass(colourClass);
  });
});
