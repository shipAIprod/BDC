import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';
import { sendEmail } from '../../api/email/email.controller';
import * as pollGroupLib from '../pollGroup';
import * as pollLib from '../poll';
import { v4 as uuidv4 } from 'uuid';
const jwt = require("jsonwebtoken");

const TableName = 'whitelist';

export const getAll = async ({ userId }) => {
  try {
    const { Items:  whitelistItems  }  = await ddb.query({
      TableName,
      KeyConditionExpression: 'userId = :userId',
      IndexName: 'whitelist-userId-index',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    }).promise();
    return whitelistItems;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WHITELIST' });
  }
};

export const getById = async ({ id }) => {
  try {
    const { Items:  [ whitelistItem ] }  = await ddb.query({
      TableName,
      KeyConditionExpression: 'id = :id',
      IndexName: 'whitelist-id-index',
      ExpressionAttributeValues: {
        ':id': id
      }
    }).promise();
    return whitelistItem;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WHITELIST' });
  }
};

export const create = async ({ whitelist }) => {
  try {
    const id = uuidv4();
    await ddb.put({
      TableName,
      Item: {
        id,
        userId: whitelist.userId.toString(),
        dateCreated: new Date().toUTCString(),
        dateModified: new Date().toUTCString(),
        name: whitelist.name,
        participants: JSON.stringify(whitelist.participants)
      }
    }).promise();
    return id;
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_WHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

export const update = async ({ whitelist }) => {
  try {
    const id = whitelist.id;
    await ddb.update({
      Key: {
        id: id.toString(),
        userId: whitelist.userId.toString()
      },
      TableName,
      UpdateExpression: 'set dateModified = :newDate, #name = :whitelistName, participants = :participants',
      ExpressionAttributeValues: {
        ':newDate': new Date().toUTCString(),
        ':whitelistName': whitelist.name,
        ':participants': JSON.stringify(whitelist.participants)
      },
      ExpressionAttributeNames: {
        "#name": "name"
      },
      ReturnValues: 'ALL_NEW',
    }).promise();
    return id;
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_WHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

export const remove = async ({ id , userId }) => {
  try {
    await ddb.delete({
      TableName,
      Key: {
        id: id.toString(),
        userId: userId.toString()
      }
    }).promise();
  } catch (err) {
    throw new BallotError({
      id: 'REMOVE_WHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

export const sendLink = async ({ type, id, whitelistId }) => {
  try {
    const isPollgroup = type === 'pollgroup';
    const pollId = isPollgroup ? id : id.toString();
    const label = await getPollLabel(type, id);
    const whitelist = await getById({ id: whitelistId });
    const participants = JSON.parse(whitelist.participants);
    participants.forEach(p => {
      const email = p.email;
      const token = GenerateToken(email, whitelistId, whitelist.userId, type, pollId);
      const view = isPollgroup ? 'pollGroups' : 'poll';
      const link = `${process.env.NEXTGEN_CDN_ORIGIN}/${view}/${whitelist.userId}${isPollgroup ? `/pollgroup/${id}` : ''}?extToken=${token}`;
      const body = `Hello ${p.name},<br/>You have been invited to take part in the ${label}.<br/>Please click <a href="${link}">here</a> to participate. <br/><br/>Thank you, <br/>Digital Joy Team`; 
      sendEmail({
        subject: `Invitation to participate in the ${label}`,
        body,
        email
      });
    });
    
      
  } catch (err) {
    throw new BallotError({
      id: 'SEND_LINKWHITELIST',
      message: err,
      statusCode: 500
    });
  }
};

const GenerateToken = (email, whitelistId , accountName, pollType, pollId ) => {
  try {
    const token = jwt.sign(
      {
        whitelistId,
        userEmail: email,
        accountName,
        pollType,
        pollId
      },
      'secret',
    );
    return token;
  } catch (e) {
    console.log(e);
    console.error('Failed to generate token - ', email);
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

