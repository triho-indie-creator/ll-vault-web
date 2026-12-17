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
  // Returns false, so `if (c.string(…))` and `if (c.array(…))` read as "the check passed".
  const fail = (field, message) => {
    errors.push(new BuildError({ file, field, message }));
    return false;
  };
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
    /** A list of non-empty strings; `min` is the smallest allowed length. */
    stringList(obj, key, min = 0) {
      if (!this.array(obj, key)) return false;
      obj[key].forEach((v, i) => {
        if (typeof v !== 'string' || v.trim() === '') fail(`${key}[${i}]`, 'must be a non-empty string.');
      });
      if (obj[key].length < min) return fail(key, `needs at least ${min} ${min === 1 ? 'entry' : 'entries'}.`);
      return true;
    },
  };
}

/** True for an absolute https URL with a host and no whitespace. */
export function isHttpsUrl(value) {
  if (typeof value !== 'string' || /\s/.test(value) || !value.startsWith('https://')) return false;
  try {
    return new URL(value).host !== '';
  } catch {
    return false;
  }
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
  // Optional: the studio's own profiles elsewhere, shown in the footer (label + https url).
  if ('social' in site) {
    if (!Array.isArray(site.social)) c.fail('social', `must be a list, got ${typeName(site.social)}.`);
    else site.social.forEach((s, i) => {
      if (!isPlainObject(s)) return c.fail(`social[${i}]`, `must be an object with label and url, got ${typeName(s)}.`);
      c.string(s, 'label', `social[${i}].`);
      if (c.string(s, 'url', `social[${i}].`) && !isHttpsUrl(s.url)) c.fail(`social[${i}].url`, `must be an https URL, got "${s.url}".`);
    });
  }
  return errors;
}

/**
 * The optional home page card of an app (the same pitch a product in products/ has). A listed
 * app with a card needs its App Store link: an app that is not released is never shown.
 */
function validateCard(app, c) {
  if (!isPlainObject(app.card)) return c.fail('card', `must be an object, got ${typeName(app.card)}.`);
  const card = app.card;
  for (const key of ['kind', 'tagline', 'description']) c.string(card, key, 'card.');
  const list = (key, min) => {
    if (!(key in card)) return c.fail(`card.${key}`, 'is required (a list of short texts).');
    if (!Array.isArray(card[key])) return c.fail(`card.${key}`, `must be a list, got ${typeName(card[key])}.`);
    card[key].forEach((v, i) => {
      if (typeof v !== 'string' || v.trim() === '') c.fail(`card.${key}[${i}]`, 'must be a non-empty string.');
    });
    if (card[key].length < min) c.fail(`card.${key}`, `needs at least ${min} entry.`);
    return true;
  };
  list('platforms', 1);
  list('highlights', 0);
  if ('art' in card) c.string(card, 'art', 'card.');
  if ('order' in card && !(Number.isInteger(card.order) && card.order >= 1)) {
    c.fail('card.order', `must be a whole number from 1 (1 is shown first), got ${JSON.stringify(card.order)}.`);
  }
  if ('storeUrl' in card) {
    if (c.string(card, 'storeUrl', 'card.') && !isHttpsUrl(card.storeUrl)) {
      c.fail('card.storeUrl', `must be an absolute https URL such as "https://apps.apple.com/app/id123", got "${card.storeUrl}".`);
    }
  } else if (app.listed === true) {
    c.fail('card.storeUrl', 'is required when listed is true: add the App Store link once the app is released, or set listed to false.');
  }
  return true;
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

  // Optional copy: a paragraph about the app (support page), extra facts under "Data
  // collected", an "In-app purchase" section, and common questions (support page).
  if ('about' in app) c.string(app, 'about');
  if ('purchase' in app) c.string(app, 'purchase');
  if ('dataNotes' in app) c.stringList(app, 'dataNotes');
  if ('faq' in app && c.array(app, 'faq')) {
    app.faq.forEach((qa, i) => {
      const prefix = `faq[${i}].`;
      if (!isPlainObject(qa)) return c.fail(`faq[${i}]`, `must be an object with question and answer, got ${typeName(qa)}.`);
      c.string(qa, 'question', prefix);
      c.string(qa, 'answer', prefix);
      if ('link' in qa) {
        if (!isPlainObject(qa.link)) return c.fail(`${prefix}link`, `must be an object with label and url, got ${typeName(qa.link)}.`);
        c.string(qa.link, 'label', `${prefix}link.`);
        if (c.string(qa.link, 'url', `${prefix}link.`) && !isHttpsUrl(qa.link.url)) {
          c.fail(`${prefix}link.url`, `must be an absolute https URL, got "${qa.link.url}".`);
        }
      }
      return undefined;
    });
  }
  if ('card' in app) validateCard(app, c);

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
 * Validates one parsed products/<slug>.json: a product that lives on its own website and
 * is shown on the home page as a card of outside links (no page is generated for it).
 * @param {unknown} product
 * @param {string} file path shown in errors, e.g. "products/genlar.json"
 * @param {string} baseName file name without ".json"; the slug must equal it
 */
export function validateProduct(product, file, baseName) {
  const errors = [];
  const c = makeChecker(file, errors);
  if (!isPlainObject(product)) {
    c.fail('(root)', `must be a JSON object, got ${typeName(product)}.`);
    return errors;
  }
  if (c.string(product, 'slug')) {
    if (!SLUG_RE.test(product.slug)) c.fail('slug', `must use only lowercase letters, digits and "-", got "${product.slug}".`);
    else if (product.slug !== baseName) c.fail('slug', `is "${product.slug}" but the file is named "${baseName}.json"; they must match.`);
  }
  for (const key of ['name', 'kind', 'tagline', 'description']) c.string(product, key);
  c.boolean(product, 'listed');
  c.stringList(product, 'platforms', 1);
  c.stringList(product, 'highlights');
  if ('art' in product) c.string(product, 'art');
  if ('order' in product && !(Number.isInteger(product.order) && product.order >= 1)) {
    c.fail('order', `must be a whole number from 1 (1 is shown first), got ${JSON.stringify(product.order)}.`);
  }

  if (c.array(product, 'links')) {
    if (product.links.length === 0) c.fail('links', 'needs at least 1 entry (label and https url).');
    product.links.forEach((link, i) => {
      const prefix = `links[${i}].`;
      if (!isPlainObject(link)) return c.fail(`links[${i}]`, `must be an object with label and url, got ${typeName(link)}.`);
      c.string(link, 'label', prefix);
      if (c.string(link, 'url', prefix) && !isHttpsUrl(link.url)) {
        c.fail(`${prefix}url`, `must be an absolute https URL such as "https://example.com/", got "${link.url}".`);
      }
      return undefined;
    });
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
