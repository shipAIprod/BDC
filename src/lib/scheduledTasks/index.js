import BallotError from '../errors/BallotError';
import utils from '../../helpers/utils';
import ScheduledTask from '../../models/scheduled_tasks';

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
  try {
    const taskId = utils.uuidv4();
    const task = await ScheduledTask.create({
      taskId,
      type,
      email,
      payload,
      isProcessed: 0,
      createdAt: Date.now()
    });
    return task;
  } catch (err) {
    throw new BallotError({ message: err, id: 'CREATE_SCHEDULED_TASK' });
  }
};

/**
 * Get scheduled task by ID
 * @param {String} taskId
 * @returns {Promise<Task>}
 */
export const getTaskById = async (taskId) => {
  try {
    const { Item: task } = await ScheduledTask.findOne({
      where: {
        taskId
      }
    });
    return task;
  } catch (err) {
    throw new BallotError({ message: err, id: 'GET_TASK_BY_ID' });
  }
};