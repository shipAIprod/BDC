import moment from 'moment';
import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';
import { getMonthsToFilter } from '../utils/dateFilters';

export const remove = async function (feedbackId) {
  try {
    const { Attributes: feedback } = await ddb.delete({
      TableName: 'feedback',
      Key: {
        feedbackId
      },
      ReturnValues: 'ALL_OLD'
    }).promise();
    return feedback;
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_FEEDBACK', statusCode: 500 });
  }
};

export const getByPollId = async (pollId) => {
  const feedbacks = [];

  const params = {
    TableName: 'feedback',
    IndexName: 'pollId-receivedTimeStamp-index',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': pollId,
    },
  };

  do {
    const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
    feedbacks.push(...Items);
    params.ExclusiveStartKey = LastEvaluatedKey;
  } while (params.ExclusiveStartKey);

  return feedbacks;
};

export const getFeedbackByPollIdAndDate = async (pollId, startDate) => {
  const params = {
    TableName: 'feedback',
    IndexName: 'pollId-receivedTimeStamp-index',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': pollId,
    }
  };

  const minDate = moment(startDate).valueOf();

  const items = [];
  do {
    const { Items, LastEvaluatedKey } = await ddb.query(params).promise();

    const filteredItems = Items.filter((item) => item.receivedTimeStamp >= minDate);
    items.push(...filteredItems);
    params.ExclusiveStartKey = LastEvaluatedKey;
  } while (params.ExclusiveStartKey);

  return items;
};

export const getFeedbacksByIdsAndDate = async (pollIds = [], startTime) => {
  const list = await Promise.all(pollIds.map((pollId) => getFeedbackByPollIdAndDate(pollId, startTime)));

  return list.flat();
};

export const getFeedbacksByIdsAndDateInBatches = async (pollIds = [], startTime) => {
  try {
    const BATCH_SIZE = 25;
    const items = [];
    const monthsToFilter = getMonthsToFilter(startTime);
    const minDate = moment(startTime).valueOf();
    const filterExp = monthsToFilter.map((_, i) => `contains(#dt, :date${i})`).join(' OR ');
    const expValues = monthsToFilter.reduce((acc, date, i) => ({ ...acc, [`:date${i}`]: date }), {});

    // Process pollIds in batches
    for (let i = 0; i < pollIds.length; i += BATCH_SIZE) {
      const batchPollIds = pollIds.slice(i, i + BATCH_SIZE);
      const batchQueries = batchPollIds.map((pollId) => {
        const params = {
          TableName: 'feedback',
          IndexName: 'pollId-receivedTimeStamp-index',
          KeyConditionExpression: 'pollId = :pollId',
          FilterExpression: filterExp,
          ExpressionAttributeNames: {
            '#dt': 'receivedTimeStamp'
          },
          ExpressionAttributeValues: {
            ':pollId': pollId,
            ...expValues
          }
        };
        return ddb.query(params).promise();
      });

      const results = await Promise.all(batchQueries);

      results.forEach((result) => {
        const filteredItems = result.Items.filter(
          (item) => item.receivedTimeStamp &&
                 moment(item.receivedTimeStamp).valueOf() >= minDate
        );
        items.push(...filteredItems);
      });
    }

    return items;
  } catch (err) {
    throw new BallotError({ id: 'BATCH_GET_FEEDBACKS', message: err });
  }
};

export const applyGraphData = (graphData, items, startTime = '2017-01-01') => {
  const now = moment();
  const start = moment(startTime, 'YYYY-MM-DD');
  const diff = now.diff(start, 'seconds');

  const countBySource = { CMS: 0, WEB: 0 };
  const subPeriod = (now.valueOf() - start.valueOf()) / graphData.graphData.length;
  items.forEach((item) => {
    const timeDiff = item.receivedTimeStamp - start.valueOf();
    const index = Math.floor(timeDiff / subPeriod);
    if (index < diff) {
      graphData.graphData[index]++;
    }
    if (countBySource.hasOwnProperty(item.source)) {
      graphData.sourceData[item.source]++;
    }
  });

  graphData.total += items.length;
};