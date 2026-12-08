// Pure validators for site.json and apps/<slug>.json. They take parsed values and
// return a list of BuildErrors (empty when valid); they never read files.
import { BuildError } from './errors.mjs';

export const PRIVACY_ANSWERS = Object.freeze(['Data Not Collected', 'Data Collected']);
export const SLUG_RE = /^[a-z0-9-]+$/;

const SITE_STRING_FIELDS = [
  'siteName', 'seller', 'country', 'responseTime',
  'deletionAckTime', 'deletionCompleteTime', 'consentWithdrawalTime',
];

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[A-Za-z]{2,}$/;
const BASE_URL_RE = /^https:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s?#]*)?$/;

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const typeName = (v) => (v === null ? 'null' : Array.isArray(v) ? 'an array' : typeof v);

/** True for a real calendar date written as YYYY-MM-DD (2026-02-30 is false). */
export function isIsoDate(value) {
  if (typeof value !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

function makeChecker(file, errors) {
  const fail = (field, message) => errors.push(new BuildError({ file, field, message }));
  return {
    fail,
    string(obj, key, prefix = '') {
      const field = prefix + key;
      if (!(key in obj)) return fail(field, 'is required (a non-empty string).');
      if (typeof obj[key] !== 'string') return fail(field, `must be a string, got ${typeName(obj[key])}.`);
      if (obj[key].trim() === '') return fail(field, 'must not be empty.');
      return true;
    },
    boolean(obj, key, prefix = '') {
      const field = prefix + key;
      if (!(key in obj)) return fail(field, 'is required (true or false).');
      if (typeof obj[key] !== 'boolean') return fail(field, `must be true or false, got ${typeName(obj[key])}.`);
      return true;
    },
    date(obj, key) {
      if (!this.string(obj, key)) return false;
      if (!isIsoDate(obj[key])) return fail(key, `must be a real date written as YYYY-MM-DD, got "${obj[key]}".`);
      return true;
    },
    array(obj, key) {
      if (!(key in obj)) return fail(key, 'is required (a list, possibly empty).');
      if (!Array.isArray(obj[key])) return fail(key, `must be a list, got ${typeName(obj[key])}.`);
      return true;
    },
  };
}

/** Validates the parsed site.json. */
export function validateSite(site, file = 'site.json') {
  const errors = [];
  const c = makeChecker(file, errors);
  if (!isPlainObject(site)) {
    c.fail('(root)', `must be a JSON object, got ${typeName(site)}.`);
    return errors;
  }
  if (c.string(site, 'baseUrl')) {
    if (!BASE_URL_RE.test(site.baseUrl)) c.fail('baseUrl', `must be an https URL such as "https://example.com", got "${site.baseUrl}".`);
    else if (site.baseUrl.endsWith('/')) c.fail('baseUrl', 'must not end with "/".');
  }
  for (const key of SITE_STRING_FIELDS) c.string(site, key);
  if (c.string(site, 'supportEmail') && !EMAIL_RE.test(site.supportEmail)) {
    c.fail('supportEmail', `must be an email address, got "${site.supportEmail}".`);
  }
  c.date(site, 'privacyLastUpdated');
  return errors;
}

/**
 * Validates one parsed apps/<slug>.json.
 * @param {unknown} app
 * @param {string} file path shown in errors, e.g. "apps/stickerpost.json"
 * @param {string} baseName file name without ".json"; the slug must equal it
 */
export function validateApp(app, file, baseName) {
  const errors = [];
  const c = makeChecker(file, errors);
  if (!isPlainObject(app)) {
    c.fail('(root)', `must be a JSON object, got ${typeName(app)}.`);
    return errors;
  }
  if (c.string(app, 'slug')) {
    if (!SLUG_RE.test(app.slug)) c.fail('slug', `must use only lowercase letters, digits and "-", got "${app.slug}".`);
    else if (app.slug !== baseName) c.fail('slug', `is "${app.slug}" but the file is named "${baseName}.json"; they must match.`);
  }
  c.string(app, 'name');
  c.boolean(app, 'listed');
  c.date(app, 'lastUpdated');
  c.string(app, 'retention');
  c.string(app, 'children');

  if (c.array(app, 'thirdParties')) {
    app.thirdParties.forEach((tp, i) => {
      const prefix = `thirdParties[${i}].`;
      if (!isPlainObject(tp)) return c.fail(`thirdParties[${i}]`, `must be an object with name and purpose, got ${typeName(tp)}.`);
      c.string(tp, 'name', prefix);
      c.string(tp, 'purpose', prefix);
      return undefined;
    });
  }

  const listOk = c.array(app, 'dataCollected');
  if (listOk) {
    app.dataCollected.forEach((entry, i) => {
      const prefix = `dataCollected[${i}].`;
      if (!isPlainObject(entry)) return c.fail(`dataCollected[${i}]`, `must be an object, got ${typeName(entry)}.`);
      c.string(entry, 'category', prefix);
      c.string(entry, 'purpose', prefix);
      c.boolean(entry, 'linkedToIdentity', prefix);
      c.boolean(entry, 'usedForTracking', prefix);
      return undefined;
    });
  }

  if (!('appPrivacyAnswer' in app)) {
    c.fail('appPrivacyAnswer', `is required: "${PRIVACY_ANSWERS.join('" or "')}".`);
  } else if (!PRIVACY_ANSWERS.includes(app.appPrivacyAnswer)) {
    c.fail('appPrivacyAnswer', `must be "${PRIVACY_ANSWERS.join('" or "')}", got ${JSON.stringify(app.appPrivacyAnswer)}.`);
  } else if (listOk) {
    const n = app.dataCollected.length;
    if (app.appPrivacyAnswer === 'Data Not Collected' && n > 0) {
      c.fail('appPrivacyAnswer', `is "Data Not Collected" but dataCollected has ${n} ${n === 1 ? 'entry' : 'entries'}. Empty dataCollected or change the answer to "Data Collected".`);
    } else if (app.appPrivacyAnswer === 'Data Collected' && n === 0) {
      c.fail('appPrivacyAnswer', 'is "Data Collected" but dataCollected is empty. List the data collected or change the answer to "Data Not Collected".');
    }
  }
  return errors;
}

/**
 * Reports every slug used by more than one app file.
 * @param {{ file: string, app: { slug?: unknown } }[]} entries
 */
export function findDuplicateSlugs(entries) {
  const seen = new Map();
  const errors = [];
  for (const { file, app } of entries) {
    if (!isPlainObject(app) || typeof app.slug !== 'string') continue;
    const first = seen.get(app.slug);
    if (first) errors.push(new BuildError({ file, field: 'slug', message: `"${app.slug}" is a duplicate: ${first} already uses it.` }));
    else seen.set(app.slug, file);
  }
  return errors;
}
