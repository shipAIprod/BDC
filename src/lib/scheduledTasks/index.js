import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';
import utils from '../../helpers/utils';

const SCHEDULED_TASKS_TABLE_NAME = 'scheduled-tasks';

/**
 * @typedef {'AUDIENCE_QA'|'POLL'|'LEADERBOARD'} TaskType
 */

/**
 * @typedef {Object} Task
 * @property {String} taskId
 * @property {TaskType} type
 * @property {String} email
 * @property {Object} payload
 * @property {Boolean} isProcessed
 * @property {Number} createdAt
*/

/**
 * Create scheduled task in dynamo db
 * @param {Object} params
 * @param {Object} params.payload
 * @param {TaskType} params.type
 * @param {String} params.email
 * @returns {Promise<Task>}
 */
export const createTask = async ({ payload, type, email }) => {
  
};

/**
 * Get scheduled task by ID
 * @param {String} taskId
 * @returns {Promise<Task>}
 */
export const getTaskById = async (taskId) => {
};