import { widgets } from './data.js';
import { icon } from './icons.js';
import { createCalendarContext } from './context.js';
import { createGallery } from '../demo.js';
import { calendarScenario } from '../demo-scenarios.js';

document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
createGallery({
  widgets, createContext: createCalendarContext, scenarios: calendarScenario, icon,
  grid: document.querySelector('#widget-grid'), dialog: document.querySelector('#widget-dialog'), content: document.querySelector('#dialog-content'),
});
