import { useState } from 'react';
import { Pencil, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import { controlClasses } from '../ui/Field.jsx';

const DEFAULT_GOAL = 12;

// The yearly goal is a personal preference kept in this browser (localStorage), per user.
// It is not stored by the API: a known, documented limitation.
function readGoal(uid) {
  try {
    const saved = Number(localStorage.getItem(`hikemate-goal-${uid}`));
    return saved > 0 ? saved : DEFAULT_GOAL;
  } catch {
    return DEFAULT_GOAL;
  }
}

export default function GoalCard({ uid, hikesThisYear }) {
  const [goal, setGoal] = useState(() => readGoal(uid));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(goal));
  const year = new Date().getFullYear();
  const percent = Math.min(100, Math.round((hikesThisYear / goal) * 100));

  function save(e) {
    e.preventDefault();
    const value = Number(draft);
    if (!Number.isInteger(value) || value < 1 || value > 365) {
      toast.error('Choose a goal between 1 and 365 hikes.');
      return;
    }
    try {
      localStorage.setItem(`hikemate-goal-${uid}`, String(value));
    } catch {
      // Storage blocked: the goal still applies for this visit.
    }
    setGoal(value);
    setEditing(false);
    toast.success(`Goal set: ${value} hikes in ${year}`);
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-ember-500" aria-hidden="true" />
          <h3 className="text-lg font-semibold">{year} goal</h3>
        </div>
        {!editing && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditing(true)}
            aria-label="Change yearly goal"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      {editing ? (
        <form onSubmit={save} className="mt-4 flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor="goal-input" className="mb-1 block text-sm font-medium">
              Hikes this year
            </label>
            <input
              id="goal-input"
              type="number"
              min="1"
              max="365"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className={controlClasses}
            />
          </div>
          <Button type="submit" size="sm">
            Save
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <>
          <p className="mt-4">
            <span className="font-display text-3xl font-semibold">{hikesThisYear}</span>
            <span className="text-forest-600 dark:text-sand-400"> of {goal} hikes</span>
          </p>
          <div
            className="mt-3 h-3 rounded-full bg-sand-100 dark:bg-forest-800"
            role="progressbar"
            aria-label={`${year} hiking goal`}
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(hikesThisYear, goal)}
          >
            <div
              className="h-full rounded-full bg-ember-500 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-forest-700 dark:text-sand-300">
            {hikesThisYear >= goal
              ? 'Goal reached. Time to set a bigger one?'
              : `${goal - hikesThisYear} to go · ${percent}% done`}
          </p>
        </>
      )}
    </Card>
  );
}
