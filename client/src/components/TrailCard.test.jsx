import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test/renderWithProviders.jsx';
import TrailCard from './TrailCard.jsx';

const trail = {
  slug: 'kalsubai',
  name: 'Kalsubai Peak',
  region: 'Ahmednagar',
  state: 'Maharashtra',
  difficulty: 'Moderate',
  distanceKm: 12,
  elevationGainM: 950,
  peakElevationM: 1646,
  durationHours: 6,
  bestSeason: ['Monsoon', 'Winter'],
  ratingAvg: 4.5,
  ratingCount: 2,
};

describe('TrailCard', () => {
  it('shows the key trail facts and links to the trail page', () => {
    renderWithProviders(<TrailCard trail={trail} />);
    expect(screen.getByRole('heading', { name: 'Kalsubai Peak' })).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/trails/kalsubai');
    expect(screen.getByText('Moderate')).toBeInTheDocument();
    expect(screen.getByText('12 km')).toBeInTheDocument();
    expect(screen.getByText('950 m')).toBeInTheDocument();
    expect(screen.getByText('1,646 m')).toBeInTheDocument();
    expect(screen.getByText('6 h')).toBeInTheDocument();
    expect(screen.getByText('Ahmednagar, Maharashtra')).toBeInTheDocument();
    expect(screen.getByText('Monsoon · Winter')).toBeInTheDocument();
  });

  it('shows the average rating when there are reviews', () => {
    renderWithProviders(<TrailCard trail={trail} />);
    expect(screen.getByLabelText('Rated 4.5 out of 5')).toHaveTextContent('4.5(2)');
  });

  it('shows the trail photo in three sizes, as decoration next to the heading', () => {
    const photo = { src: '/photos/kalsubai', alt: 'View from the top of Kalsubai' };
    const { container } = renderWithProviders(<TrailCard trail={{ ...trail, photo }} />);
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', '/photos/kalsubai-1280.webp');
    expect(img.getAttribute('srcset')).toContain('/photos/kalsubai-640.webp 640w');
    expect(img.getAttribute('srcset')).toContain('/photos/kalsubai-1920.webp 1920w');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('says when a trail has no reviews yet', () => {
    renderWithProviders(<TrailCard trail={{ ...trail, ratingAvg: 0, ratingCount: 0 }} />);
    expect(screen.getByText('No reviews yet')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Rated/)).not.toBeInTheDocument();
  });
});
