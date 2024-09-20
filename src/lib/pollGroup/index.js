import ddb from '../../modules/DDBConnection';
import { v4 as uuidv4 } from 'uuid';
import BallotError from '../errors/BallotError';
import {
  get as getUserInfo,
  update as updateUserInfo
} from '../userInfo';
const TableName = 'poll-groups';

export const create = async ({
  userId,
  badgeImage,
  label,
  brandingName,
  brandingImage,
  brandingLink,
  pollIds,
  groupResults = false,
  groupArticles = false,
  timingContext,
  showCongrats,
  optInText = '',
  isOptInEnabled = false,
  whitelistId,
  gameLogo,
  leaderboardEnabled = false,
  scoring = 'none',
  authenticationMethods
}) => {
  try {
    const id = uuidv4();
    await ddb.put({
      TableName,
      Item: {
        pollGroupId: id,
        userId,
        dateCreated: new Date().toUTCString(),
        dateModified: new Date().toUTCString(),
        deleted: false,
        badgeImage,
        label,
        brandingName,
        brandingImage,
        brandingLink,
        labelLowerCase: label.toLowerCase(),
        pollIds,
        pollsWithCustomStyling: [],
        groupResults,
        groupArticles,
        timingContext,
        showCongrats,
        isOptInEnabled,
        optInText,
        whitelistId,
        gameLogo,
        leaderboardEnabled,
        scoring,
        authenticationMethods
      }
    }).promise();
    return id;
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_POLL_GROUP',
      message: err,
      statusCode: 500
    });
  }
};

// @todo: how to make this more scalable?
export const getAll = async ({ userId, pageNumber = 1, limit = 15 }) => {
  try {
    const params = {
      TableName,
      IndexName: 'user-poll-groups-index',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': +userId
      }
    };
    const result = [];
    do {
      const {
        Items,
        LastEvaluatedKey
      } = await ddb.query(params).promise();
      result.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey && result.length < pageNumber * limit);

    return result
    .sort(({ dateCreated: firstDateCreated }, { dateCreated: secondDateCreated }) =>
      new Date(secondDateCreated) - new Date(firstDateCreated)
    )
    .slice((pageNumber - 1) * limit, pageNumber * limit);
  } catch (err) {
    throw new BallotError({
      id: 'GET_ALL_POLL_GROUPS',
      message: err,
      statusCode: 500
    });
  }
};

export const getOne = async (pollGroupId) => {
  try {
    const {
      Item: pollGroup
    } = await ddb.get({
      TableName,
      Key: {
        pollGroupId
      }
    }).promise();
    return pollGroup;
  } catch (err) {
    throw new BallotError({
      id: 'GET_ONE_POLL_GROUP',
      message: err,
      statusCode: 500
    });
  }
};

export const findByLabel = async ({ userId, label }) => {
  try {
    const {
      Items: pollGroups
    } = await ddb.query({
      TableName,
      IndexName: 'user-poll-groups-index',
      KeyConditionExpression: 'userId = :userId',
      FilterExpression: 'contains(labelLowerCase, :labelString)',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':labelString': label
      }
    }).promise();
    return pollGroups;
  } catch (err) {
    throw new BallotError({
      id: 'FIND_BY_LABEL',
      message: err,
      statusCode: 500
    });
  }
};

export const getOneByUserId = async ({ userId, pollGroupId }) => {
  try {
    const {
      Items: [pollGroup]
    } = await ddb.query({
      TableName,
      IndexName: 'user-poll-groups-index',
      KeyConditionExpression: 'userId = :userId and pollGroupId = :pollGroupId',
      ExpressionAttributeValues: {
        ':userId': +userId,
        ':pollGroupId': pollGroupId
      },
    }).promise();
    return pollGroup;
  } catch (err) {
    throw new BallotError({
      id: 'GET_ONE_POLL_GROUP',
      message: err,
      statusCode: 500
    });
  }
};

export const update = async ({ pollGroupId, ...settings }) => {
  try {
    let expression = 'SET ';
    let attributeValues = {};
    const dateField = 'dateModified';
    for (const field in settings) {
      expression += `${field} = :${field},`;
      attributeValues[`:${field}`] = settings[field];
      if (field === 'label') {
        expression += `${field}LowerCase = :${field}LowerCase,`;
        attributeValues[`:${field}LowerCase`] = settings[field].toLowerCase();
      }
    }
    expression += `${dateField} = :${dateField}`;
    attributeValues[`:${dateField}`] = new Date().toUTCString();
    await ddb.update({
      TableName,
      Key: {
        pollGroupId
      },
      UpdateExpression: expression,
      ExpressionAttributeValues: attributeValues,
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_POLL_GROUP',
      message: err,
      statusCode: 500
    });
  }
};

export const remove = async ({ userId, pollGroupId }) => {
  try {
    const {
      gamingPollGroups = []
    } = await getUserInfo(userId);
    if (gamingPollGroups.includes(pollGroupId)) {
      await updateUserInfo({
        userId,
        gamingPollGroups: gamingPollGroups.filter((aPollGroupId) => aPollGroupId !== pollGroupId)
      });
    }
    await ddb.delete({
      TableName,
      Key: {
        pollGroupId
      }
    }).promise();
  } catch (err) {
    throw new BallotError({
      id: 'REMOVE_POLL_GROUP',
      message: err,
      statusCode: 500
    });
  }
};