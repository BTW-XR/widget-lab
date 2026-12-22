import { icon as sharedIcon } from '../icons.js';

const paths = {
  left: '<path d="m15 5-7 7 7 7"/>',
  month: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h.1m4 0h.1m4 0h.1M8 17.5h.1m4 0h.1"/>',
  week: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  edit: '<path d="m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  guests: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1c0-6 14-6 14 0v1ZM16 5a3.5 3.5 0 0 1 0 6.5M18 15q4 1 4 5"/>',
  bell: '<path d="M9 20q3 4 6 0M4 17h16c-2-2-2-4-2-7a6 6 0 1 0-12 0c0 3 0 5-2 7Zm8-15v2"/>',
  tasks: '<path d="M21 11v1a9 9 0 1 1-5-8M8 11l4 4 10-11"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  star: '<path d="m12 2 3 6.5 7 1-5 5 1.3 7-6.3-3.4-6.3 3.4L7 14.5l-5-5 7-1Z"/>',
  notes: '<path d="M3 6h18M3 12h18M3 18h11"/>',
  video: '<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4Z"/>',
  focus: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sun: '<g stroke="#f9ab00" stroke-width="1.7"><circle cx="12" cy="12" r="4.7" fill="#fdd663" stroke="none"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/></g>',
  add: '<path stroke="#4285f4" d="M12 12H3"/><path stroke="#ea4335" d="M12 3v9"/><path stroke="#fbbc04" d="M21 12h-9"/><path stroke="#34a853" d="M12 21v-9"/>',
};
export function icon(name, className = '') {
  if (!paths[name]) return sharedIcon(name, className);
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'add' ? 3.4 : 1.8}" stroke-linecap="${name === 'add' ? 'butt' : 'round'}" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
