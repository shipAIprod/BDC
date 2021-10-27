import connection from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export async function lastReceivedByPollId(pollId, callback) {
  const params = {
    TableName: 'feedback',
    IndexName: 'pollId-receivedTimeStamp-index',
    ScanIndexForward: false,
    FilterExpression: '#state <> :st',
    ProjectionExpression: 'receivedTimeStamp',
    KeyConditionExpression: 'pollId = :pollId',
    Limit: 1,
    ExpressionAttributeNames: {
      '#state': 'state'
    },
    ExpressionAttributeValues: {
      ':pollId': pollId,
      ':st': 'profane'
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    callback(null, (!data || !data.Items) ? [] :  data.Items);
  });
}

export async function lastReceivedByUserId(userId, type, callback) {
  const params = {
    TableName: 'feedback',
    IndexName: 'userId-receivedTimeStamp-index',
    ScanIndexForward: false,
    ProjectionExpression: 'receivedTimeStamp',
    FilterExpression: '#type = :type AND #state <> :st',
    KeyConditionExpression: 'userId = :userId',
    ExpressionAttributeNames: {
      '#type': 'type',
      '#state': 'state'
    },
    ExpressionAttributeValues: {
      ':userId': userId,
      ':type': type,
      ':st': 'profane'
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    callback(null, (!data || !data.Items) ? [] : data.Items);
  });
}

const getFeedbackQueryParams = ({
    pollId,
    userId,
    properties,
    refDateTime,
    order
  }) => {
  let key;
  let sortField;

  if (userId) {
    key = 'userId';
  } else {
    key = 'pollId';
  }
  if (properties.selected === 'starred') {
    sortField = properties.sortBy === 'popularity' ? 'voteCount' : 'starredTimeStamp';
  } else if (properties.sortBy === 'popularity') {
    sortField = 'voteCount';
  } else {
    sortField = 'receivedTimeStamp';
  }

  const params = {
    TableName: "feedback",
    IndexName: `${key}-${sortField}-index`,
    ScanIndexForward: false,
    KeyConditionExpression: `${key} = :${key} and ${sortField}`,
    ExpressionAttributeValues: {
      [`:${key}`]: userId || pollId,
      ":dTime": refDateTime,
      ":cacheBreakParam": (new Date).getTime().toString(16),
    }
  };

  params.FilterExpression = "";
  if (properties.selected) {
    params.FilterExpression = "#state = :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = properties.selected;
  } else {
    const excludedStates = ['archived', 'profane'];
    for (const state of excludedStates) {
      if (!(properties.includedStates || []).includes(state)) {
        if (!properties.excludedStates) {
          properties.excludedStates = [];
        }
        properties.excludedStates.push(state);
      }
    }
  }

  if (properties.excludedStates) {
    const filterExpressionArray = [];
    properties.excludedStates.map((x, y) => {
      filterExpressionArray.push(`#state <> :st${y+1}`);
      params.ExpressionAttributeValues[`:st${y+1}`] = x;
    });
    params.FilterExpression = filterExpressionArray.join(' AND ');
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
  }
  if (properties.type) {
    if (params.FilterExpression) {
      params.FilterExpression += " AND #type = :type";
    } else {
      params.FilterExpression = "#type = :type";
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#type'] = 'type';
    } else {
      params.ExpressionAttributeNames = {"#type": "type"};
    }
    params.ExpressionAttributeValues[":type"] = properties.type;
  }

  if (properties.pollId) {
    if (params.FilterExpression) {
      params.FilterExpression += " AND #pollId = :pollId";
    } else {
      params.FilterExpression = "#pollId = :pollId";
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#pollId'] = 'pollId';
    } else {
      params.ExpressionAttributeNames = {"#pollId": "pollId"};
    }
    params.ExpressionAttributeValues[":pollId"] = properties.pollId;
  }

  if (order && order === 'oldest') {
    params.KeyConditionExpression += " < :dTime";
  } else {
    params.KeyConditionExpression += " > :dTime";
  }

  const cacheBreakExpression = 'author <> :cacheBreakParam';
  if(params.FilterExpression) {
    params.FilterExpression += ' AND ';
  }
  params.FilterExpression += cacheBreakExpression;

  return params;
};

const DDBQuery = (params, cb) => {
  connection.query(params, function(err, data) {
    if (err) {
      return cb(err);
    }
    if (data.LastEvaluatedKey) {
      params.ExclusiveStartKey = data.LastEvaluatedKey;
    } else {
      delete params.ExclusiveStartKey;
    }
    cb(null, (!data || !data.Items) ? [] : data.Items);
  });
};

export function list({ pollId, userId, properties, refDateTime, order, limit }, callback) {
  return new Promise((resolve, reject) => {
    if (!pollId && !userId) {
      return callback ? callback(true) : reject('Wrong params');
    }
  
    refDateTime = isNaN(+refDateTime) ? 0 : +refDateTime;
    properties = properties || {};
    limit = limit || 100;
    order = order || false;
  
    const params = getFeedbackQueryParams({
      pollId,
      userId,
      properties,
      refDateTime,
      order
    });
    
    let feedbackPool = [];
  
    const aggregator = (err, data) => {
      if (err) {
        console.log('Failed to get feedback:', err);
        return callback ? callback(null, feedbackPool) : resolve(feedbackPool);
      }
      feedbackPool = feedbackPool.concat(data);
      if (limit !== -1 && feedbackPool.length > limit) {
        feedbackPool = feedbackPool.slice(0, limit);
      }
      if (feedbackPool.length !== limit && params.ExclusiveStartKey) {
        DDBQuery(params, aggregator);
      } else {
        return callback ? callback(null, feedbackPool) : resolve(feedbackPool);
      }
    };
  
    DDBQuery(params, aggregator);
  });
}

export const getFeedbackReply = async (feedbackId) => {
  try {
    const { Items: [reply] } = await connection
    .query({
      TableName: 'feedback',
      IndexName: 'parentFeedbackId-receivedTimeStamp-index',
      KeyConditionExpression: 'parentFeedbackId = :feedbackId',
      ExpressionAttributeValues: {
        ':feedbackId': feedbackId
      }
    })
    .promise();

    return reply;
  } catch (err) {
    throw new BallotError({ message: err, statusCode: 500, id: 'GET_FEEDBACK_REPLY' });
  }
};
