import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';
import utils from '../../helpers/utils';
import { sendEmail } from '../../api/email/email.controller';
import axios from 'axios';
import * as pollGroupLib from '../pollGroup';
import * as pollLib from '../poll';
import { v4 as uuidv4 } from 'uuid';

const TableName = 'poll-whitelist';

export const get = async ({ type, id }) => {
  try {
    const params = {
      TableName,
      IndexName: "poll-whitelist-type-id-index",
      KeyConditionExpression: 'itemType = :itemType and itemId = :itemId',
      ExpressionAttributeValues: {
        ':itemType': type,
        ':itemId': id
      },      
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

export const save = async ({ type, id, whitelist }) => {
  try {
    const itemsArray = [];
    if (!whitelist.length) return res.json({ id });
    const toDelete = whitelist.filter(item => item.status == 'deleted');
    while(toDelete.length) {
      const batch = toDelete.splice(0,25);
      await ddb.batchWrite({
        RequestItems: {
          'poll-whitelist': batch.map(( item ) => {
            return {
              DeleteRequest: {
                Key: {
                  id: item.id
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
          'poll-whitelist': batch.map(( item ) => {
            return {
              PutRequest: {
                Item: {
                  id: item.status === 'new' ? uuidv4() : item.id,
                  itemType: type,
                  itemId: id,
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

export const sendLink = async ({ type, id, accountName }) => {
  try {
    const pollId = type === 'pollgroup' ? id : id.toString();
    const label = await getPollLabel(type, id);

    const params = {
      TableName,
      IndexName: "poll-whitelist-type-id-index",
      KeyConditionExpression: 'itemType = :itemType and itemId = :itemId',
      ExpressionAttributeValues: {
        ':itemType': type,
        ':itemId': pollId
      },      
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
      const token = await getPersonalToken(email, name, accountName);
      if (!token) continue;

      const link = `${process.env.NEXTGEN_CDN_ORIGIN}${accountName}/${type === 'pollgroup' ? `pollgroup/${id}` : ``}?extToken=${token}`;
      const body = `Hello ${name},<br/>You have been invited to take part in the ${label}.<br/>Please click <a href="${link}">here</a> to participate. <br/><br/>Thank you, <br/>Digital Joy Team`;
      
      console.log('email', email);
      await sendEmail({
        subject: `Invitation to participate in the ${label}`,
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

const getPersonalToken = async (email, name, accountName) => {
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
    return token;
  } catch (e) {
    console.log(e);
    console.error('Failed to create an account - ', email);
    return null;
  }
};

const getPollLabel = async (type, id) => {
  try {
    if (type === 'pollgroup') {
      const {
        label
      } = await pollGroupLib.getOne(id);
      return label;
    }
    else {
      const {
        poll_questions
      } = await pollLib.get.byId(id);
      return poll_questions[0].question;
    }
    return '';
  } catch (e) {
    console.log(e);
    console.error('Failed to get the poll');
    return null;
  }
};

