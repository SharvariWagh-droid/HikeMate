// Real photos of each trail, from Wikimedia Commons. Each one is stored in client/public/photos
// as optimised WebP files in three widths; the browser picks the right size for the screen.
export default function TrailPhoto({
  photo,
  sizes,
  alt = photo.alt,
  eager = false,
  className = '',
}) {
  return (
    <img
      src={`${photo.src}-1280.webp`}
      srcSet={`${photo.src}-640.webp 640w, ${photo.src}-1280.webp 1280w, ${photo.src}-1920.webp 1920w`}
      sizes={sizes}
      alt={alt}
      width="1280"
      height="853"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`object-cover ${className}`}
    />
  );
}

// The photo licences (CC BY / CC BY-SA) require crediting the author and naming the licence.
export function PhotoCredit({ photo, className = '' }) {
  const link = 'underline decoration-dotted underline-offset-2 hover:decoration-solid';
  return (
    <p className={`text-xs ${className}`}>
      Photo:{' '}
      <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className={link}>
        {photo.author}
      </a>
      ,{' '}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className={link}>
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
      , via Wikimedia Commons
    </p>
  );
}
