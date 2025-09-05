

/**
 * Checks if a value is a non-null, plain object with at least one key.
 *
 * This function returns `true` only if the input is a non-null object,
 * is not an array, and contains at least one enumerable own property.
 *
 * @param {*} value - The value to check.
 * @returns {boolean} True if it's a non-empty plain object, else false.
 *
 * @example
 * isNonEmptyObject({ name: 'Alice' });
 * // => true
 *
 * @example
 * isNonEmptyObject({});
 * // => false
 *
 * @example
 * isNonEmptyObject(null);
 * // => false
 *
 * @example
 * isNonEmptyObject([1, 2, 3]);
 * // => false
 *
 * @example
 * isNonEmptyObject('string');
 * // => false
 */
function isNonEmptyObject(value) {
  return (
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0
  );
}

/**
 * Checks if a value is a non-null array with at least one element.
 *
 * This function returns `true` only if the input is an array and has a length greater than 0.
 *
 * @param {*} value - The value to check.
 * @returns {boolean} True if it's a non-empty array, else false.
 *
 * @example
 * isNonEmptyArray([1, 2, 3]);
 * // => true
 *
 * @example
 * isNonEmptyArray([]);
 * // => false
 *
 * @example
 * isNonEmptyArray('string');
 * // => false
 *
 * @example
 * isNonEmptyArray(null);
 * // => false
 */
function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

/**
 * Safely parses a value into an integer using base 10.
 * Returns a fallback value if parsing fails (e.g., value is NaN or invalid).
 *
 * @param {*} value - The value to parse. Typically a string or number.
 * @param {number} fallback - The fallback value to return if parsing fails.
 * @returns {number} The parsed integer or the fallback.
 *
 * @example
 * safeParseInt("42", 0); // 42
 * safeParseInt("abc", 0); // 0
 * safeParseInt(undefined, 10); // 10
 * safeParseInt("10.5", 0); // 10
 */
function safeParseInt(value, fallback) {
  if (typeof fallback !== 'number' || isNaN(fallback)) {
    throw new TypeError('Fallback must be a valid number');
  }

  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? fallback : parsed;
}

export {
  isNonEmptyObject,
  isNonEmptyArray,
  safeParseInt,
};

