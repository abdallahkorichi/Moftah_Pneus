'use strict';

/**
 * Normalizes an Algerian vehicle registration number (matricule) for
 * duplicate checking.
 *
 * IMPORTANT: The exact Algerian matricule format has not yet been confirmed
 * by the client (see PRD §19 — open question #1). This implementation uses
 * safe, reversible normalization only:
 *   1. Trim leading/trailing whitespace.
 *   2. Convert to uppercase.
 *   3. Collapse internal runs of whitespace to a single space.
 *
 * Do NOT strip characters that may be meaningful (hyphens, slashes, dots)
 * until the client confirms the accepted format.
 *
 * Once the format is confirmed, update the regex in MATRICULE_REGEX and
 * the normalization rules here and in the corresponding validator.
 *
 * @param {string} raw - The raw matricule string from the user.
 * @returns {string}   - The normalized matricule used for duplicate checking.
 */
function normalizeMatricule(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' '); // collapse internal whitespace
}

/**
 * Validates an Algerian matricule against the accepted pattern.
 *
 * PLACEHOLDER: Replace this regex once the client confirms the format.
 * Current rule: 2–30 alphanumeric characters, spaces, hyphens, or slashes.
 * This is intentionally permissive until the format is finalized.
 *
 * @param {string} normalized - Already-normalized matricule.
 * @returns {boolean}
 */
function isValidMatricule(normalized) {
  // TODO: Replace with client-confirmed regex
  const MATRICULE_REGEX = /^[A-Z0-9\s\-/]{2,30}$/;
  return MATRICULE_REGEX.test(normalized);
}

module.exports = { normalizeMatricule, isValidMatricule };
