import Badge from './ui/Badge.jsx';

const toneFor = { Great: 'green', Fair: 'amber', Poor: 'ember', Avoid: 'red' };

// Shows a day's hike-ability label and score, e.g. "Great · 92". The label already says
// how good the day is; the colour only repeats it, so it is not the only signal.
export default function HikeabilityBadge({ score, label }) {
  return (
    <Badge tone={toneFor[label] ?? 'neutral'}>
      <span>{label}</span>
      <span aria-hidden="true">·</span>
      <span>
        {score}
        <span className="sr-only"> out of 100</span>
      </span>
    </Badge>
  );
}
