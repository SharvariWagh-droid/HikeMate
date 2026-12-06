import { Link } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Loaded lazily (React.lazy) so Leaflet only downloads on pages that show a map.

// A simple CSS pin. Leaflet's default marker images break with bundlers, and this one
// matches the HikeMate colours.
const pin = L.divIcon({
  className: '',
  html: '<span class="block h-6 w-6 rotate-45 rounded-full rounded-br-none border-2 border-white bg-ember-500 shadow-lg"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24],
});

// Fallback centre; with several trails the map fits itself to their pins.
const INDIA_CENTRE = [22.5, 79];

export default function TrailMap({ trails, height = 'h-[480px]', zoom }) {
  const single = trails.length === 1;
  const bounds = single
    ? undefined
    : L.latLngBounds(trails.map((t) => [t.location.lat, t.location.lng]));

  return (
    <div
      className={`${height} overflow-hidden rounded-2xl border border-sand-200 dark:border-forest-800`}
    >
      <MapContainer
        className="h-full w-full"
        center={single ? [trails[0].location.lat, trails[0].location.lng] : INDIA_CENTRE}
        zoom={zoom ?? (single ? 12 : 5)}
        bounds={trails.length > 1 ? bounds : undefined}
        boundsOptions={{ padding: [40, 40] }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {trails.map((trail) => (
          <Marker
            key={trail.slug}
            position={[trail.location.lat, trail.location.lng]}
            icon={pin}
            title={trail.name}
            alt={`${trail.name} location`}
          >
            <Popup>
              <p className="m-0 font-semibold">{trail.name}</p>
              <p className="m-0 text-xs text-forest-600">
                {trail.difficulty} · {trail.distanceKm} km
              </p>
              {!single && (
                <Link
                  to={`/trails/${trail.slug}`}
                  className="text-sm font-semibold text-ember-700 dark:text-ember-400"
                >
                  View trail →
                </Link>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
