import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';
import utils from '../../helpers/utils';
import { sendEmail } from '../../api/email/email.controller';
import axios from 'axios';
import * as pollLib from '../../lib/poll';
const TableName = 'polls-whitelist';

export const getByPoll = async ({ pollId }) => {
  try {
    const params = {
      TableName,
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': +pollId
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
    } while (params.ExclusiveStartKey);
    return result;
  } catch (err) {
    throw new BallotError({
      id: 'GET_WHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

export const save = async ({ pollId, whitelist }) => {
  try {
    const itemsArray = [];
    if (!whitelist.length) return res.json({ pollId });
    const toDelete = whitelist.filter(item => item.status == 'deleted');
    while (toDelete.length) {
      const batch = toDelete.splice(0,25);
      await ddb.batchWrite({
        RequestItems: {
          'polls-whitelist': batch.map(( item ) => {
            return {
              DeleteRequest: {
                Key: {
                  pollId: +pollId,
                  name: item.name
                }
              }
            };
          })
        }
      }).promise();
    }
    const toInsertUpdate = whitelist.filter(item => [ 'new', 'edited' ].find(x => x === item.status));
    while (toInsertUpdate.length) {
      const batch = toInsertUpdate.splice(0,25);
      await ddb.batchWrite({
        RequestItems: {
          'polls-whitelist': batch.map(( item ) => {
            return {
              PutRequest: {
                Item: {
                  pollId: +pollId,
                  name: item.name,
                  email: item.email,
                  phone: item.phone,
                }
              }
            };
          })
        }
      }).promise();
    }
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_WHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

export const sendLink = async ({ pollId, accountName }) => {
  try {
    const poll = await pollLib.get.byId(
      pollId
    );
    
    const params = {
      TableName,
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': pollId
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
    } while (params.ExclusiveStartKey);
    while (result.length) {
      const {
        email,
        name
      } = result.shift();
      if (!email) continue;
      const link = await getPersonalLink(email, name, accountName);
      if (!link) continue;
      const body = `Hello ${name},<br/>You have been invited to take part in the ${poll.poll_questions[0].question}.<br/>Please click <a href="${link}">here</a> to participate. <br/><br/>Thank you, <br/>Digital Joy Team`;
  
      console.log('email', email);
      await sendEmail({
        subject: `Invitation to participate in the ${poll.poll_questions[0].question}`,
        body,
        email
      });
    }
  } catch (err) {
    throw new BallotError({
      id: 'SEND_LINKWHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

const getPersonalLink = async (email, name, accountName) => {
  try {
    const {
      data: {
        token
      }
    } = await axios.post(`${process.env.AWS_API_GW_CTRL_API_URL}/user/signup/token`, {
      name,
      email,
      password: `pass-${utils.uuidv4()}`,
      birthday: '1970-01-01',
      accountName
    });
    console.log('token', token);
    if (!token) {
      console.error('Failed to create an account - ', email);
      return null;
    }
    return `${process.env.NEXTGEN_CDN_ORIGIN}${accountName}/?extToken=${token}`;
  } catch (e) {
    console.log(e);
    console.error('Failed to create an account - ', email);
    return null;
  }
};