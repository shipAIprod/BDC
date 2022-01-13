import * as scheduledTasksLib from '../../lib/scheduledTasks';

/**
 * Request CSV export via email
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next 
 */
export const requestCSV = async (req, res, next) => {
  try {
    const task = await scheduledTasksLib.createTask(req.body);
    res.status(201).send(task);
  } catch (err) {
    next(err);
  }
};
