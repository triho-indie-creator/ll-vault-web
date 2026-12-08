// Escaping template. Every interpolation in html`` is escaped unless it is a Raw
// fragment (the result of another html`` call or of raw()). Arrays are joined.

export class Raw {
  constructor(value) { this.value = String(value); }
  toString() { return this.value; }
}

/** Marks an already-rendered fragment so html`` does not escape it again. */
export const raw = (value) => new Raw(value);

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes & < > " ' for use in text and in quoted attribute values. */
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ENTITIES[ch]);
}

function renderValue(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof Raw) return value.value;
  if (Array.isArray(value)) return value.map(renderValue).join('');
  return escapeHtml(value);
}

/** Tagged template: html`<p>${text}</p>` → Raw with text escaped. */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) out += renderValue(values[i]) + strings[i + 1];
  return new Raw(out);
}
