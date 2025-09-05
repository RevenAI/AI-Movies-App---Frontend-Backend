import mongoose from 'mongoose';

/**
 * Safely converts string IDs to Mongoose ObjectIds
 * @param {string|mongoose.Types.ObjectId} id - The ID to convert
 * @returns {mongoose.Types.ObjectId}
 * @throws {Error} If the ID is invalid
 */
export function toObjectId(id) {
  // If already an ObjectId, return as-is
  if (id instanceof mongoose.Types.ObjectId) {
    return id;
  }

  // Handle null/undefined
  if (id == null) {
    throw new Error('ID cannot be null or undefined');
  }

  // Convert string
  if (typeof id === 'string') {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error(`Invalid ID format: ${id}`);
    }
    return new mongoose.Types.ObjectId(id);
  }

  // Handle other unexpected types (numbers, objects, etc.)
  throw new Error(`Unsupported ID type: ${typeof id}`);
}

/**
 * Bulk version for converting arrays of IDs
 * @param {Array<string|mongoose.Types.ObjectId>} ids 
 * @returns {mongoose.Types.ObjectId[]}
 */
export function toObjectIds(ids) {
  if (!Array.isArray(ids)) {
    throw new Error('Input must be an array');
  }
  return ids.map(id => toObjectId(id));
}
