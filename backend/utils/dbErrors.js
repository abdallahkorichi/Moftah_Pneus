'use strict';

/**
 * Checks whether a MongoDB error is a duplicate-key violation (error code 11000).
 * Used to translate raw DB errors into clean API responses.
 *
 * @param {Error} err
 * @returns {boolean}
 */
function isDuplicateKeyError(err) {
  return err.code === 11000 || err.name === 'MongoServerError' && err.code === 11000;
}

/**
 * Extracts the field name from a MongoDB duplicate-key error.
 *
 * @param {Error} err
 * @returns {string|null}
 */
function getDuplicateField(err) {
  if (!isDuplicateKeyError(err)) return null;
  const match = err.message.match(/index: (\S+)/);
  return match ? match[1] : null;
}

module.exports = { isDuplicateKeyError, getDuplicateField };
