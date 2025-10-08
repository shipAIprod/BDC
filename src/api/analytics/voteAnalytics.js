'use strict';

import { Op } from 'sequelize';
import VoteLog from '../../models/vote_log';

function aggregateReturnData(data, dateStart, dateEnd) {
  const pointCount = 60;
  const pointStep = (dateEnd - dateStart) / pointCount;
  const analytics = {};
  let currentTime = dateStart;

  function collect(nextStepTime, item) {
    const dateString = new Date(currentTime);
    if (currentTime <= item.timestamp) {
      analytics[dateString] = analytics[dateString] || 0;
      if (nextStepTime <= dateEnd && nextStepTime > item.timestamp) {
        analytics[dateString] += item.voteCount;
      } else {
        currentTime = nextStepTime;
        collect(nextStepTime + pointStep, item);
      }
    } else {
      collect(nextStepTime + pointStep, item);
    }
  }

  for (const item of data) {
    collect(currentTime + pointStep, item);
  }
  return analytics;
}

function getAnalyticsData(dateStart, dateEnd, pollId, callback) {
  VoteLog.findAll({
    where: {
      pollId: pollId,
      dateTime: {
        [Op.between]: [dateStart, dateEnd],
      },
    },
  })
    .then((results) => {
      if (!results) {
        return callback('Failed to get analytics for the poll');
      }
      // Convert to plain objects for compatibility
      const items = results.map((r) => r.get({ plain: true }));
      return callback(null, aggregateReturnData(items, +dateStart, +dateEnd));
    })
    .catch((err) => {
      return callback('Failed to get analytics for the poll');
    });
}

export default function (req, res) {
  const range = req.query.range;
  const pollId = +req.params.pollId;
  let days = 1 / 24; // default range is an hour

  if (!pollId || isNaN(parseInt(pollId))) {
    return res.status(400).json({ error: 'Invalid pollId provided' });
  }

  let startDate = new Date();
  let dateEnd = new Date();
  switch (range) {
    case 'day':
      days = 1;
      break;
    case 'week':
      days = 7;
      break;
    case 'month':
      days = 30;
      break;
  }

  startDate.setDate(startDate.getDate() - days);
  getAnalyticsData(startDate, dateEnd, pollId, (error, data) => {
    if (error) {
      return res.status(400).json({ error });
    }
    res.status(200).json(data);
  });
}
