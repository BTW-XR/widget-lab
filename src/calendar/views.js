import { calendars, dateLabel, eventsOn, now, reminders, responses, shift, startOfWeek, time, timeSpan, today } from './data.js';
import { icon } from './icons.js';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const range = length => Array.from({ length }, (_, i) => i);
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const longDay = day => dateLabel(day, { weekday: 'long', month: 'long', day: 'numeric' });
const shortDay = day => dateLabel(day, { weekday: 'short', month: 'short', day: 'numeric' });
const number = day => Number(day.slice(-2));
const dot = color => `<i class="color-dot" data-color="${color}"></i>`;
const tool = (action, label, glyph, attrs = '') => `<button class="cal-tool" data-action="${action}" aria-label="${label}" title="${label}" ${attrs}>${icon(glyph)}</button>`;
const todayButton = '<button class="today" data-action="today">Today</button>';
const newEvent = `<button class="primary" data-action="new-event">${icon('plus')}Create</button>`;
const options = (entries, selected) => entries.map(([value, label]) => `<option value="${value}" ${selected === value ? 'selected' : ''}>${label}</option>`).join('');
const timeInput = value => Number.isFinite(value) ? `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}` : '';

function navigation(unit) {
  const action = unit === 'month' ? 'move-month' : 'move-day';
  const step = unit === 'week' ? 7 : 1;
  return `<div class="date-arrows">${tool(action, 'Previous ' + unit, 'left', `data-step="-${step}"`)}${tool(action, 'Next ' + unit, 'chevron-right', `data-step="${step}"`)}</div>`;
}

function duration({ start, end }) {
  const hours = Math.floor((end - start) / 60);
  const mins = (end - start) % 60;
  return [hours && `${hours} hr`, mins && `${mins} min`].filter(Boolean).join(' ');
}

function weekName(first) {
  const last = shift(first, 6);
  const month = day => dateLabel(day, { month: 'short' });
  return `${month(first)} ${number(first)} – ${month(first) === month(last) ? '' : month(last) + ' '}${number(last)}`;
}
function empty(message, action = newEvent) {
  return `<div class="cal-empty">${icon('month')}<p>${message}</p>${action}</div>`;
}

export function createCalendarViews(state) {
  const dayEvents = day => eventsOn(state.events, day);
  const selectedEvent = () => state.events.find(event => event.id === state.selected);

  function month(large) {
    const { day } = state;
    const first = day.slice(0, 8) + '01';
    const from = startOfWeek(first);
    const weeks = shift(from, 35).slice(0, 7) === day.slice(0, 7) ? 6 : 5;
    const count = dayEvents(day).length;
    const cells = range(weeks * 7).map(i => {
      const date = shift(from, i);
      const events = dayEvents(date);
      const outside = date.slice(0, 7) !== day.slice(0, 7);
      const label = `${longDay(date)}, ${events.length} event${events.length === 1 ? '' : 's'}`;
      const badges = [...new Set(events.map(event => event.calendar))].slice(0, 3).map(dot).join('');
      const button = `<button class="date-button" data-action="${large ? 'open-day' : 'pick-date'}" data-day="${date}" aria-label="${label}" aria-pressed="${date === day}">
        <span>${number(date)}</span>${large ? '' : `<small>${badges}</small>`}</button>`;
      const chips = large ? events.slice(0, 2).map(event => `<button class="month-event" data-color="${event.calendar}" data-action="view-event" data-id="${event.id}">${escape(event.title)}</button>`).join('') : '';
      const more = large && events.length > 2 ? `<button class="more-events" data-action="open-day" data-day="${date}">+${events.length - 2} more</button>` : '';
      return `<div class="month-day ${outside ? 'outside' : ''} ${date === today ? 'current' : ''}">${button}${chips}${more}</div>`;
    }).join('');
    return `<section class="month-panel cal-panel">
      <div class="cal-heading"><h3>${dateLabel(day, { month: 'long', year: 'numeric' })}</h3>${todayButton}${navigation('month')}${large ? newEvent : ''}</div>
      <div class="month-grid" style="--weeks:${weeks}">${weekdays.map(name => `<div class="day-name">${large ? name : name[0]}</div>`).join('')}${cells}</div>
      ${large ? '' : `<button class="month-summary" data-action="open-day"><span>${shortDay(day)}</span><span>${count || 'No'} event${count === 1 ? '' : 's'}</span>${icon('arrow')}</button>`}
    </section>`;
  }

  function agenda(day, large, preview = false) {
    const events = dayEvents(day);
    if (!events.length) return empty('No events on this day', preview ? '' : newEvent);
    const current = events.findIndex(event => event.start > now);
    return `<div class="agenda-list">${events.map((event, index) => {
      const marker = day === today && index === current ? `<div class="now-line">${time(now, false)}<i></i></div>` : '';
      const glyph = event.location === 'Google Meet' ? 'video'
        : /lunch|dinner/i.test(event.title) ? 'food'
        : { focus: 'focus', personal: 'pin', friends: 'guests', work: 'month' }[event.calendar];
      const tag = preview ? 'div' : 'button';
      return `${marker}<${tag} class="agenda-row ${large && !preview && event.id === state.selected ? 'chosen' : ''}" data-color="${event.calendar}" ${preview ? '' : `data-action="view-event" data-id="${event.id}"`}>
        <span class="start-time">${time(event.start, false)}<small>${event.start < 720 ? 'AM' : 'PM'}</small></span>
        <span class="event-block ${event.response === 'No' ? 'declined' : ''}">
          <span><strong>${escape(event.title)}</strong><small>${large ? timeSpan(event) : duration(event)}${event.location ? ' · ' + escape(event.location) : ''}</small></span>${icon(glyph)}
        </span></${tag}>`;
    }).join('')}</div>`;
  }

  function schedule(large) {
    const heading = longDay(state.day);
    const day = `<section class="schedule-panel cal-panel">
      <div class="cal-heading"><h3>${!large && heading.length > 21 ? shortDay(state.day) : heading}</h3>${navigation('day')}${tool('new-event', 'Create event', 'plus', 'data-new')}</div>
      ${agenda(state.day, large)}
    </section>`;
    return large ? `<div class="cal-split schedule-split">${day}<div class="schedule-detail">${details(true)}</div></div>` : day;
  }

  function reply(event, large) {
    if (!event.guests.length) return `<div class="reply"><span>${large ? `${icon('clock')}${duration(event)}` : `${dot(event.calendar)} ${calendars[event.calendar]}`}</span><button class="secondary" data-action="edit-event">${icon('edit')} Edit event</button></div>`;
    return `<div class="reply"><span>Going?</span>${responses.map(answer => `<button data-action="rsvp" data-answer="${answer}" aria-pressed="${event.response === answer}">${event.response === answer ? icon('check') : ''}${answer}</button>`).join('')}</div>`;
  }
  function details(large) {
    const event = selectedEvent();
    if (!event) return empty('No event selected');
    const { guests, calendar, location, title, notes, day } = event;
    const names = ['You', ...guests];
    const avatars = names.map(name => `<i class="avatar" title="${escape(name)}">${escape(name[0])}</i>`);
    const guestRow = guests.length ? `<div class="guest-line"><div>${avatars.join('')}</div>${names.length} guests</div>` : '';
    const header = `<div class="event-copy">
      <h3>${escape(title)}</h3><p>${longDay(day)} · ${timeSpan(event)}</p>
      ${location ? `<div class="venue">${icon(location === 'Google Meet' ? 'video' : 'pin')}<span>${escape(location)}</span></div>` : ''}
      ${large ? '' : guestRow}</div>`;
    const more = large ? `<div class="event-more">
        <div>${dot(calendar)}${calendars[calendar]}</div>
        ${event.reminder !== 'None' ? `<div>${icon('bell')}${event.reminder}</div>` : ''}
        ${notes ? `<div>${icon('notes')}<span>${escape(notes)}</span></div>` : ''}
        ${guestRow}
      </div>` : '';
    const artwork = calendar === 'friends' || calendar === 'personal' ? 'bay' : 'studio';
    return `<section class="details-panel" data-color="${calendar}">
      <div class="event-art ${artwork}">${tool('edit-event', 'Edit event', 'edit')}</div>
      <div class="event-info">${large ? header : `<button class="event-link" data-action="expand" data-widget="event" aria-label="View ${escape(title)} details">${header}</button>`}${more}${reply(event, large)}</div>
    </section>`;
  }
  function eventView(large) {
    if (!large || !selectedEvent()) return details(large);
    const event = selectedEvent();
    if (!event.guests.length) return `<div class="cal-split event-split">${details(true)}
      <aside class="tasks-day"><h3>On ${shortDay(event.day)}</h3>${agenda(event.day, true)}</aside></div>`;
    const names = ['You', ...event.guests];
    const guests = names.map((name, i) => `<div class="guest"><i class="avatar">${escape(name[0])}</i>${escape(name)}<small>${!i ? event.response || 'Awaiting reply' : i === 1 ? 'Organizer' : 'Going'}</small></div>`).join('');
    return `<div class="cal-split event-split">${details(true)}<aside class="guests-panel">
        <h3>${names.length} guest${names.length === 1 ? '' : 's'}</h3>${guests}
        <button class="text-action" data-action="open-day">View day’s schedule ${icon('arrow')}</button>
      </aside></div>`;
  }

  function week(large) {
    const first = startOfWeek(state.day);
    const days = range(7).map(i => shift(first, i));
    const events = state.events.filter(event => days.includes(event.day));
    const startHour = Math.min(8, ...events.map(event => Math.floor(event.start / 60)));
    const endHour = Math.max(20, ...events.map(event => Math.ceil(event.end / 60)));
    const hours = endHour - startHour;
    const hourList = range(hours).map(i => startHour + i);
    const position = minute => (minute / 60 - startHour) / hours * 100;
    const dates = days.map(day => `<button class="week-date ${day === today ? 'current' : ''}" data-action="${large ? 'open-day' : 'pick-date'}" data-day="${day}" aria-pressed="${day === state.day}" aria-label="${longDay(day)}">
      ${dateLabel(day, { weekday: large ? 'short' : 'narrow' })}<span>${number(day)}</span></button>`).join('');
    const labels = hourList.map(hour => `<span>${large || hour % 2 === 0 ? (hour % 12 || 12) + (hour < 12 ? ' AM' : ' PM') : ''}</span>`).join('');
    const columns = days.map(day => {
      const slots = large ? hourList.map(hour => `<button class="slot" data-action="new-event" data-day="${day}" data-start="${hour * 60}" aria-label="Create at ${time(hour * 60)} on ${shortDay(day)}"></button>`).join('') : '';
      // Split overlapping appointments into adjacent lanes within each time cluster.
      const clusters = [];
      for (const event of dayEvents(day)) {
        let cluster = clusters.at(-1);
        if (!cluster || event.start >= cluster.end) {
          cluster = { end: event.end, lanes: [], entries: [] };
          clusters.push(cluster);
        }
        const free = cluster.lanes.findIndex(end => end <= event.start);
        const lane = free < 0 ? cluster.lanes.length : free;
        cluster.end = Math.max(cluster.end, event.end);
        cluster.lanes[lane] = event.end;
        cluster.entries.push({ event, lane });
      }
      const blocks = clusters.map(({ lanes, entries }) => entries.map(({ event, lane }) => {
        const title = `${escape(event.title)} · ${timeSpan(event)}`;
        return `<button class="week-block ${event.response === 'No' ? 'declined' : ''}" data-color="${event.calendar}" data-action="view-event" data-id="${event.id}" title="${title}" aria-label="${title}"
          style="top:${position(event.start)}%;height:${position(event.end) - position(event.start)}%;left:${lane * 100 / lanes.length}%;width:${100 / lanes.length}%">
          ${large ? `<strong>${escape(event.title)}</strong><small>${timeSpan(event)}</small>` : ''}</button>`;
      }).join('')).join('');
      return `<div class="week-day">${slots}${blocks}${day === today ? `<i class="week-now" style="top:${position(now)}%"></i>` : ''}</div>`;
    }).join('');
    return `<section class="cal-panel week-panel">
      <div class="cal-heading"><h3>${weekName(first)}${large ? ', ' + state.day.slice(0, 4) : ''}</h3>${todayButton}${navigation('week')}${large ? newEvent : ''}</div>
      <div class="week-dates"><span></span>${dates}</div>
      <div class="week-grid" style="--hours:${hours}"><div class="hours">${labels}</div>${columns}</div>
    </section>`;
  }

  function preview() {
    const { day, start, end, id } = state.draft;
    if (!day) return empty('Choose an event date', '');
    const overlaps = dayEvents(day).filter(event => event.id !== id && event.start < end && event.end > start);
    return `<h3>${longDay(day)}</h3>
      ${overlaps.length ? `<p class="conflict">${icon('clock')}Overlaps with ${escape(overlaps[0].title)}</p>` : ''}
      ${agenda(day, true, true)}`;
  }

  function create(large) {
    const draft = state.draft;
    const saved = state.events.find(event => event.id === state.savedId);
    if (saved && !large) return `<section class="saved-event">
      <div>${icon('check')}</div><h3>Event saved</h3><strong>${escape(saved.title)}</strong>
      <p>${shortDay(saved.day)} · ${timeSpan(saved)}</p>
      <button class="primary" data-action="view-event" data-id="${saved.id}">View event</button>
      <button class="text-action" data-action="new-draft">${icon('plus')}Create another</button></section>`;
    const extra = large ? `
      <label>${icon('pin')}<input type="text" name="location" value="${escape(draft.location)}" maxlength="90" placeholder="Add location" aria-label="Location"></label>
      <label>${icon('bell')}<select name="reminder" aria-label="Reminder">${options(reminders.map(value => [value, value]), draft.reminder)}</select></label>
      <label>${icon('notes')}<textarea name="notes" rows="3" maxlength="400" aria-label="Description" placeholder="Add description">${escape(draft.notes)}</textarea></label>` : '';
    const remove = large && draft.id ? `<button class="danger" data-action="delete-event">${icon('trash')}Delete</button>` : '';
    const actions = large && state.deleting ? `<strong>Delete this event?</strong><button class="secondary" data-action="cancel-delete">Cancel</button><button class="danger" data-action="confirm-delete">Delete event</button>`
      : `${remove}${large ? '' : '<button class="text-action" data-action="expand" data-widget="create">More options</button>'}<button class="primary" data-action="save-event">Save</button>`;
    const editor = `<section class="event-editor cal-panel" data-color="${draft.calendar}">
      <div class="cal-heading">${icon(draft.id ? 'edit' : 'add')}<h3>${draft.id ? 'Edit event' : 'New event'}</h3>${draft.id ? tool('new-draft', 'Discard edit', 'close') : ''}</div>
      <input class="title-field" type="text" name="title" aria-label="Event title" value="${escape(draft.title)}" placeholder="Add title" maxlength="80">
      <label>${icon('month')}<input name="day" aria-label="Event date" type="date" min="0001-01-01" max="9999-12-31" value="${draft.day}"></label>
      <div class="time-fields">${icon('clock')}<input aria-label="Start time" name="start" type="time" value="${timeInput(draft.start)}"><span>–</span><input aria-label="End time" name="end" type="time" value="${timeInput(draft.end)}"></div>
      <label><i class="color-dot"></i><select name="calendar" aria-label="Calendar">${options(Object.entries(calendars), draft.calendar)}</select></label>
      ${extra}<div class="editor-actions">${actions}</div>
    </section>`;
    return large ? `<div class="cal-split create-split">${editor}<aside class="editor-side">${preview()}</aside></div>` : editor;
  }

  function taskRow(task, large) {
    const attrs = `data-task="${task.id}"`;
    return `<div class="task-row ${task.done ? 'done' : ''}">
      ${tool('finish-task', task.done ? 'Mark incomplete' : 'Mark complete', task.done ? 'check' : 'circle', attrs)}
      <button data-action="edit-task" ${attrs}>${escape(task.title)}${task.due ? `<small>${shortDay(task.due)}</small>` : ''}</button>
      ${tool('star-task', task.starred ? 'Unstar task' : 'Star task', 'star', `${attrs} aria-pressed="${task.starred}"`)}
      ${large ? tool('delete-task', 'Delete task', 'trash', attrs) : ''}
    </div>`;
  }
  function tasks(large) {
    const visible = state.tasks.filter(task => state.list === 'all' || task.starred);
    const active = visible.filter(task => !task.done);
    const completed = visible.filter(task => task.done);
    const expanded = state.completed || large;
    const edit = state.editingTask;
    const list = `<section class="cal-panel task-panel">
      <div class="cal-heading">${icon('tasks')}<h3>My tasks</h3><span class="task-count">${active.length}</span>
        <button class="star-filter" data-action="task-list" data-list="${state.list === 'all' ? 'starred' : 'all'}" aria-pressed="${state.list === 'starred'}">${icon('star')}Starred</button>
      </div>
      <div class="task-add">${tool('focus-task', 'New task', 'plus')}<input type="text" name="task-name" maxlength="100" aria-label="Add a task" placeholder="Add a task" value="${escape(state.taskText)}"><button class="cal-tool submit-task" data-action="add-task" title="Add task" aria-label="Add task">${icon('arrow')}</button></div>
      <div class="task-list">${active.map(task => taskRow(task, large)).join('') || `<p>${state.list === 'all' ? 'All caught up!' : 'No starred tasks'}</p>`}</div>
      ${completed.length ? `<button class="completed" data-action="show-completed" aria-expanded="${expanded}" ${large ? 'disabled' : ''}>${icon(expanded ? 'chevron-down' : 'chevron-right')}Completed (${completed.length})</button>
        ${expanded ? `<div class="task-list finished">${completed.map(task => taskRow(task, large)).join('')}</div>` : ''}` : ''}
    </section>`;
    const panel = edit ? `<aside class="task-editor">
      <h3>Edit task</h3><label>Title<input name="task-title" type="text" maxlength="100" value="${escape(edit.title)}"></label>
      <label>Due date<input name="task-due" type="date" value="${edit.due || ''}"></label>
      <div class="editor-actions"><button class="text-action" data-action="cancel-task">Cancel</button><button class="primary" data-action="save-task" data-task="${edit.id}">Save</button></div>
      </aside>` : `<aside class="tasks-day"><h3>${longDay(state.day)}</h3>${agenda(state.day, true)}</aside>`;
    return large ? `<div class="cal-split tasks-split">${list}${panel}</div>` : list;
  }
  const views = { month, schedule, week, event: eventView, create, tasks };
  return { render: (id, large = false) => views[id](large), preview, timeInput };
}
