// Choices shown in the Explore filter bar and sort menu.
export const DIFFICULTIES = ['Easy', 'Moderate', 'Hard'];
export const SEASONS = ['Monsoon', 'Winter', 'Summer'];
export const SORT_OPTIONS = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'distance', label: 'Shortest first' },
  { value: '-distance', label: 'Longest first' },
  { value: 'elevation', label: 'Highest peak' },
  { value: 'rating', label: 'Top rated' },
];
// Distance presets map to minKm / maxKm in the URL.
export const DISTANCES = [
  { value: '', label: 'Any distance' },
  { value: '0-5', label: 'Up to 5 km' },
  { value: '5-10', label: '5 – 10 km' },
  { value: '10-15', label: '10 – 15 km' },
  { value: '15-', label: '15 km or more' },
];
