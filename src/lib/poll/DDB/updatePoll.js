import ddb from '../../../modules/DDBConnection';
import BallotError from '../../errors/BallotError';

const textReply = async function(pollId, textReply = '') {
  if (!pollId || isNaN(Number(pollId))) {
    return false;
  }

  return await ddb.update({
    Key: {
      pollId: +pollId,
    },
    TableName: 'poll',
    UpdateExpression: 'set textReply = :textReply',
    ExpressionAttributeValues: {
      ':textReply': textReply,
    },
    ReturnValues: 'ALL_NEW',
  }).promise();
};

/**
 * Update stay tuned templates for list of poll_settings ids in dynamodb
 * @param params
 * @param {number} params.id poll id
 * @param {StayTunedTemplate} params.stayTunedTemplate 
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplateByIdInDDB = async ({
  id,
  stayTunedTemplate,
  stayTunedBackground = 'none'
}) => {
  try {
    return await ddb.update({
      TableName: 'web-poll',
      Key: {
        pollId: +id
      },
      UpdateExpression: 'set stayTunedTemplate = :stayTunedTemplate, stayTunedBackground = :stayTunedBackground',
      ExpressionAttributeValues: {
        ':stayTunedTemplate': stayTunedTemplate,
        ':stayTunedBackground': stayTunedBackground
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_STAY_TEMPLATES_BY_ID_DYNAMODB',
      statusCode: 500
    });
  }
};

/**
 * Update stay tuned templates for list of poll_settings ids in mysql
 * @param params
 * @param {number[]} params.ids list of poll ids
 * @param {StayTunedTemplate} params.stayTunedTemplate 
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplatesInDDB = ({
  ids,
  stayTunedTemplate,
  stayTunedBackground = 'none'
}) => Promise.all(ids.map((id) => updateStayTunedTemplateByIdInDDB({ id, stayTunedTemplate, stayTunedBackground })));

export default {
  textReply,
  updateStayTunedTemplatesInDDB
};