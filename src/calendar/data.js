export const widgets = [
  { id: 'month', number: '01', title: 'Month view', group: 'views', icon: 'month', caption: 'Pick a date to see what’s on' },
  { id: 'schedule', number: '02', title: 'Daily schedule', group: 'views', icon: 'list', caption: 'Your day, one event at a time' },
  { id: 'event', number: '03', title: 'Event details', group: 'events', icon: 'guests', caption: 'See who’s coming and RSVP' },
  { id: 'week', number: '04', title: 'Week view', group: 'views', icon: 'week', caption: 'Spot an opening in your week' },
  { id: 'create', number: '05', title: 'Quick create', group: 'events', icon: 'add', caption: 'Make time for a new plan' },
  { id: 'tasks', number: '06', title: 'Tasks', group: 'tasks', icon: 'tasks', caption: 'Star a priority or check it off' },
];

// A fixed local calendar keeps the samples and demo clock in sync across time zones.
export const today = '2026-06-17';
export const now = 10 * 60 + 45;
export const calendars = { work: 'Work', personal: 'Personal', focus: 'Focus time', friends: 'Friends' };
export const responses = ['Yes', 'Maybe', 'No'];
export const reminders = ['None', '10 minutes before', '30 minutes before', '1 hour before', '1 day before'];

export function dateKey(date) { return date.toISOString().slice(0, 10); }
export function shift(day, delta) { return dateKey(new Date(Date.parse(day) + delta * 86400000)); }
export function startOfWeek(day) { return shift(day, -new Date(day).getUTCDay()); }
export function moveMonth(day, delta) {
  const first = new Date(day);
  first.setUTCDate(1);
  first.setUTCMonth(first.getUTCMonth() + delta);
  const last = new Date(first);
  last.setUTCMonth(first.getUTCMonth() + 1, 0);
  first.setUTCDate(Math.min(new Date(day).getUTCDate(), last.getUTCDate()));
  return dateKey(first);
}
export function dateLabel(day, options) {
  return new Date(day).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
}
export function time(minutes, suffix = true) {
  const hours = Math.floor(minutes / 60);
  const label = `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`;
  return suffix ? label + (hours < 12 ? ' AM' : ' PM') : label;
}
export function timeSpan({ start, end }) {
  return `${time(start, start < 720 && end >= 720)} – ${time(end)}`;
}
export function eventsOn(events, day) {
  return events.filter(event => event.day === day).sort((a, b) => a.start - b.start);
}

const mia = 'Mia Chen', sam = 'Sam Rivera', leo = 'Leo Park', zoe = 'Zoe Kim';
const rows = [
  [-19, 'Coastal walk', 540, 660, 'personal'],
  [-16, 'Studio kickoff', 600, 660, 'work'],
  [-14, 'Swim practice', 480, 540, 'personal'],
  [-13, 'User interviews', 780, 900, 'work'],
  [-11, 'Dinner with Sam', 1140, 1230, 'friends', 'Hayes Valley', [sam]],
  [-9, 'Project planning', 600, 705, 'work'],
  [-8, 'Sketching', 780, 900, 'focus'],
  [-7, 'Team sync', 570, 630, 'work'],
  [-6, 'Pottery class', 1020, 1140, 'personal'],
  [-4, 'Mia’s birthday', 720, 900, 'friends', 'Baker Beach', [mia, sam]],
  [-3, 'Farmers’ market', 540, 660, 'personal', 'Ferry Building'],
  [-3, 'Coffee with Leo', 840, 930, 'friends', 'North Beach', [leo]],
  [-2, 'Weekly planning', 540, 630, 'work', 'Google Meet', [leo, zoe]],
  [-2, 'Project time', 780, 945, 'focus'],
  [-2, 'Yoga', 1020, 1080, 'personal'],
  [-1, 'Studio hours', 600, 720, 'focus'],
  [-1, 'Team sync', 810, 870, 'work', 'Google Meet', [mia, zoe]],
  [-1, 'Tennis', 960, 1050, 'personal', 'Golden Gate Park'],
  [0, 'Focus time', 540, 630, 'focus', '', [], 'Finish the first draft of the new icons.'],
  [0, 'Design review', 660, 720, 'work', 'Google Meet', [sam, zoe, leo], 'Walk through the new calendar layouts and agree on the changes for Friday.', 'review'],
  [0, 'Lunch with Mia', 750, 810, 'personal', 'The Ferry Building', [mia]],
  [0, 'Sunset picnic', 1050, 1170, 'friends', 'Crissy Field, San Francisco', [mia, sam, leo, zoe], 'Meet by the beach near the picnic tables. I’ll bring a blanket and lemonade. Bring a snack to share!', 'picnic'],
  [1, 'Morning run', 480, 540, 'personal', 'Presidio'],
  [1, 'Brand workshop', 600, 750, 'work', 'Studio B', [mia, sam, zoe], '', 'workshop'],
  [1, 'Writing time', 870, 990, 'focus'],
  [1, 'Book club', 1080, 1170, 'friends', 'North Beach', [sam, leo]],
  [2, 'Prototype', 540, 690, 'focus'],
  [2, 'Team lunch', 720, 795, 'friends', 'Hayes Valley', [sam, zoe, mia]],
  [2, 'Sprint recap', 900, 990, 'work', 'Google Meet', [leo, sam]],
  [3, 'Trail walk', 600, 765, 'personal', 'Lands End', [mia]],
  [3, 'Gallery opening', 960, 1080, 'friends', 'Fort Mason Center', [zoe, sam]],
  [5, 'Team planning', 600, 690, 'work'],
  [6, 'Coffee with Sam', 570, 630, 'friends', 'North Beach', [sam]],
  [7, 'Focus time', 570, 705, 'focus'],
  [7, 'Design review', 840, 930, 'work', 'Studio B', [mia, leo]],
  [8, 'Yoga', 1020, 1110, 'personal'],
  [10, 'Bike ride', 600, 780, 'personal'],
  [12, 'Client call', 810, 870, 'work'],
  [14, 'Portfolio review', 600, 720, 'work'],
  [17, 'Day at the beach', 660, 960, 'friends'],
  [20, 'Studio hours', 840, 960, 'focus'],
];

export function samples() {
  const events = rows.map(([offset, title, start, end, calendar, location = '', guests = [], notes = '', id], i) => ({
    id: id || `sample-${i}`, day: shift(today, offset), title, start, end, calendar, location, guests, notes,
    reminder: guests.length ? reminders[2] : reminders[1], response: '',
  }));
  const tasks = [
    { id: 'slides', title: 'Send review slides', starred: true, done: false },
    { id: 'fruit', title: 'Pick up fresh fruit', starred: false, done: false },
    { id: 'blanket', title: 'Pack the picnic blanket', starred: false, done: false },
    { id: 'book', title: 'Return library books', starred: false, done: true },
  ];
  return { events, tasks };
}
