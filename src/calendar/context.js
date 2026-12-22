import { calendars, eventsOn, moveMonth, reminders, samples, shift, today } from './data.js';
import { createCalendarViews } from './views.js';

const key = 'calendar-widget-lab-v1';
const newDraft = (day, start = 840) => ({
  title: '', day, start, end: Math.min(start + 60, 1439), calendar: 'work', notes: '', location: '',
  guests: [], response: '', reminder: reminders[1],
});
const fresh = () => ({
  ...samples(), day: today, selected: 'picnic', draft: newDraft(today), savedId: null, deleting: false,
  list: 'all', completed: false, taskText: '', editingTask: null,
});
function minutes(value) {
  if (!value) return NaN;
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

export function createCalendarContext(effects, demo = false) {
  const state = fresh();
  if (!demo) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved?.events) && Array.isArray(saved.tasks)) {
        state.events = saved.events;
        state.tasks = saved.tasks;
        if (!state.events.some(event => event.id === state.selected))
          state.selected = eventsOn(state.events, today)[0]?.id;
      }
    } catch { /* The sample calendar also works without storage. */ }
  }
  const views = createCalendarViews(state);
  const eventById = id => state.events.find(event => event.id === id);

  function persist() {
    if (demo) return;
    try { localStorage.setItem(key, JSON.stringify({ events: state.events, tasks: state.tasks })); }
    catch { effects.toast('Browser storage unavailable. Changes last for this session.'); }
  }
  function selectDay(day, id) {
    state.day = day;
    state.selected = id || eventsOn(state.events, day)[0]?.id;
    if (!state.draft.id) state.draft.day = day;
    state.savedId = null;
  }
  function show(id) {
    effects.render();
    if (effects.canOpen()) effects.open(id);
  }
  function saveEvent(expanded) {
    const event = { ...state.draft, title: state.draft.title.trim() };
    if (!event.title) return effects.toast('Give your event a title.');
    if (!event.day || event.day.length !== 10 || !Number.isFinite(event.start) || !Number.isFinite(event.end))
      return effects.toast('Choose a date and both times.');
    if (event.end <= event.start) return effects.toast('End time must be after start time.');
    const editing = !!event.id;
    if (editing) Object.assign(eventById(event.id), event);
    else {
      event.id = `event-${Date.now()}`;
      state.events.push(event);
    }
    selectDay(event.day, event.id);
    state.draft = newDraft(event.day);
    state.deleting = false;
    if (!expanded) state.savedId = event.id;
    persist();
    if (expanded) show('event');
    else effects.render();
    effects.toast(editing ? 'Event updated' : 'Event added to your calendar');
  }
  function act(action, data, target) {
    const expanded = !!target.closest('dialog');
    const task = state.tasks.find(item => item.id === data.task);
    switch (action) {
      case 'pick-date': selectDay(data.day); break;
      case 'today': selectDay(today); break;
      case 'move-month': selectDay(moveMonth(state.day, Number(data.step))); break;
      case 'move-day': selectDay(shift(state.day, Number(data.step))); break;
      case 'open-day': selectDay(data.day || state.day); return show('schedule');
      case 'view-event': {
        const event = eventById(data.id);
        selectDay(event.day, event.id);
        if (!target.closest('.dialog-schedule')) return show('event');
        break;
      }
      case 'rsvp':
        eventById(state.selected).response = data.answer;
        persist();
        break;
      case 'edit-event':
        state.draft = { ...eventById(state.selected) };
        state.deleting = false;
        state.savedId = null;
        return show('create');
      case 'new-event':
        state.draft = newDraft(data.day || state.day, Number(data.start ?? 840));
        state.savedId = null;
        state.deleting = false;
        return show('create');
      case 'new-draft':
        state.savedId = null;
        state.draft = newDraft(state.day);
        state.deleting = false;
        break;
      case 'save-event': return saveEvent(expanded);
      case 'delete-event': state.deleting = true; break;
      case 'cancel-delete': state.deleting = false; break;
      case 'confirm-delete':
        state.events = state.events.filter(event => event.id !== state.draft.id);
        state.draft = newDraft(state.day);
        state.deleting = false;
        selectDay(state.day);
        persist();
        show('schedule');
        effects.toast('Event deleted');
        return;
      case 'task-list': state.list = data.list; state.completed = false; break;
      case 'show-completed': state.completed = !state.completed; break;
      case 'focus-task': return target.closest('.task-add').querySelector('input').focus();
      case 'add-task': {
        const title = state.taskText.trim();
        if (!title) return target.closest('.task-add').querySelector('input').focus();
        state.tasks.unshift({ title, id: `task-${Date.now()}`, done: false, starred: state.list === 'starred' });
        state.taskText = '';
        persist();
        break;
      }
      case 'finish-task': task.done = !task.done; persist(); break;
      case 'star-task': task.starred = !task.starred; persist(); break;
      case 'edit-task':
        state.editingTask = { ...task };
        return show('tasks');
      case 'cancel-task': state.editingTask = null; break;
      case 'save-task':
        if (!state.editingTask.title.trim()) return effects.toast('Give your task a title.');
        task.title = state.editingTask.title.trim();
        task.due = state.editingTask.due;
        state.editingTask = null;
        persist();
        break;
      case 'delete-task':
        state.tasks = state.tasks.filter(item => item !== task);
        state.editingTask = null;
        persist();
        break;
      default: return;
    }
    effects.render(action.includes('task') || action === 'show-completed' ? ['tasks'] : ['month', 'schedule', 'event', 'week', 'create']);
  }

  function input(target) {
    const { name, value } = target;
    const draft = state.draft;
    switch (name) {
      case 'task-name': state.taskText = value; return;
      case 'task-title': state.editingTask.title = value; return;
      case 'task-due': state.editingTask.due = value; return;
      case 'title': case 'notes': case 'location': case 'reminder': draft[name] = value; break;
      case 'calendar':
        if (Object.hasOwn(calendars, value)) draft.calendar = value;
        break;
      case 'day': draft.day = value.length === 10 ? value : ''; break;
      case 'start': {
        const duration = draft.end - draft.start;
        draft.start = minutes(value);
        if (Number.isFinite(draft.start))
          draft.end = Math.min(1439, draft.start + (duration > 0 ? duration : 60));
        break;
      }
      case 'end': draft.end = minutes(value); break;
      default: return;
    }
    // Keep the other editor in sync without replacing the active text or time field.
    for (const root of effects.roots()) {
      const editor = root.querySelector('.event-editor');
      if (!editor) continue;
      const other = editor.querySelector(`[name="${name}"]`);
      if (other && other !== target) other.value = value;
      if (name === 'calendar') editor.dataset.color = draft.calendar;
      if (name === 'start') editor.querySelector('[name="end"]').value = views.timeInput(draft.end);
      if (['day', 'start', 'end'].includes(name)) {
        const side = root.querySelector('.editor-side');
        if (side) side.innerHTML = views.preview();
      }
    }
  }

  function bind(root) {
    for (const field of root.querySelectorAll('input[type="text"]')) {
      field.onkeydown = event => {
        if (event.key !== 'Enter' || event.isComposing) return;
        event.preventDefault();
        const action = { 'task-name': 'add-task', 'task-title': 'save-task', title: 'save-event' }[field.name];
        if (action) root.querySelector(`[data-action="${action}"]`)?.click();
      };
    }
  }
  return {
    render: views.render, act, input, bind,
    reset(save = false) { Object.assign(state, fresh()); if (save) persist(); },
  };
}
