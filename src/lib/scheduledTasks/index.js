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
  try {
    const taskId = utils.uuidv4();
    await ddb
      .put({
        TableName: SCHEDULED_TASKS_TABLE_NAME,
        Item: {
          taskId,
          type,
          email,
          payload,
          isProcessed: 0,
          createdAt: Date.now()
        }
      })
      .promise();

    return await getTaskById(taskId);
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
    const { Item: task } = await ddb
      .get({
        TableName: SCHEDULED_TASKS_TABLE_NAME,
        Key: {
          taskId
        }
      })
      .promise();

    return task;
  } catch (err) {
    throw new BallotError({ message: err, id: 'GET_TASK_BY_ID' });
  }
};