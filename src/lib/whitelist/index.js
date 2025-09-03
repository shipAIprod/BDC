import Whitelist from '../../models/whitelist';
import BallotError from '../errors/BallotError';
import * as pollGroupLib from '../pollGroup';
import * as pollLib from '../poll';
import { v4 as uuidv4 } from 'uuid';
const jwt = require('jsonwebtoken');
import * as sendGrid from '../../ballot-api-core/lib/providers/email/sendgrid';


const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const getAll = async ({ userId }) => {
  try {
    const whitelistItems = await Whitelist.findAll({
      where: {
        userId: userId.toString(),
      },
    });
    return whitelistItems.map((item) => item.get({ plain: true }));
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WHITELIST' });
  }
};

export const getById = async (id) => {
  if (!id) {
    throw new BallotError({
      message: 'Whitelist ID is required',
      id: 'GET_WHITELIST_INVALID_ID',
    });
  }
  try {
    const whitelistItem = await Whitelist.findByPk(id);
    return whitelistItem ? whitelistItem.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WHITELIST' });
  }
};

export const parseToken = async (token) => {
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.decode(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    throw new BallotError({
      message: 'Invalid or expired token',
      id: 'PARSE_TOKEN_ERROR',
      originalError: error,
    });
  }
};

export const create = async ({ whitelist }) => {
  try {
    const id = uuidv4();
    await Whitelist.create({
      id,
      userId: whitelist.userId.toString(),
      dateCreated: new Date(),
      dateModified: new Date(),
      name: whitelist.name,
      participants: whitelist.participants,
    });
    return id;
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_WHITELIST',
      message: err,
      statusCode: 500,
    });
  }
};

export const update = async ({ whitelist }) => {
  try {
    const id = whitelist.id;
    await Whitelist.update(
      {
        dateModified: new Date(),
        name: whitelist.name,
        participants: whitelist.participants,
      },
      {
        where: {
          id: id.toString(),
          userId: whitelist.userId.toString(),
        },
      }
    );
    return id;
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_WHITELIST',
      message: err,
      statusCode: 500,
    });
  }
};

export const remove = async ({ id, userId }) => {
  try {
    await Whitelist.destroy({
      where: {
        id: id.toString(),
        userId: userId.toString(),
      },
    });
  } catch (err) {
    throw new BallotError({
      id: 'REMOVE_WHITELIST',
      message: err,
      statusCode: 500,
    });
  }
};

export const sendLink = async ({ type, id, whitelistId }) => {
  try {
    const isPollgroup = type === 'pollgroup';
    const pollId = isPollgroup ? id : id.toString();
    const label = await getPollLabel(type, id);
    const whitelist = await getById(whitelistId);
    const participants = whitelist.participants;
    participants.forEach((p) => {
      const email = p.email;
      const token = GenerateToken(
        email,
        whitelistId,
        whitelist.userId,
        type,
        pollId
      );
      const view = isPollgroup ? 'pollGroups' : 'poll';
      const link = `${process.env.NEXTGEN_CDN_ORIGIN}/${view}/${
        whitelist.userId
      }${isPollgroup ? `/pollgroup/${id}` : ''}?extToken=${token}`;
      const unsubscribeLink = `${process.env.NEXTGEN_CDN_ORIGIN}/${view}/${
        whitelist.userId}${isPollgroup ? `/pollgroup/${id}` : ''}?extToken=${token}`;
      const bodyStart = `Hello ${p.name},<br/>You have been invited to take part in the ${label}.` +
        `<br/>Please click <a href="${link}">here</a> to participate. ` +
        '<br/><br/>Thank you, <br/>Digital Joy Team<br/><br/>';
      const body = bodyStart +
        '<small>If you no longer wish to receive these emails, you can ' +
        `<a href="${unsubscribeLink}">unsubscribe here</a>.</small>`;
      
      sendGrid.email({
        to: email,
        subject: `Invitation to participate in the ${label}`,
        body,
        headers: {
          'List-Unsubscribe': `<${unsubscribeLink}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
        }
      });
    });
  } catch (err) {
    throw new BallotError({
      id: 'SEND_LINKWHITELIST',
      message: err,
      statusCode: 500,
    });
  }
};

const GenerateToken = (email, whitelistId, accountName, pollType, pollId) => {
  try {
    const token = jwt.sign(
      {
        whitelistId,
        userEmail: email,
        accountName,
        pollType,
        pollId,
      },
      'secret'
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
      const { label } = await pollGroupLib.getOne(id);
      return label;
    } else {
      const { poll_questions } = await pollLib.get.byId(id);
      return poll_questions[0].question;
    }
    return '';
  } catch (e) {
    console.log(e);
    console.error('Failed to get the poll');
    return null;
  }
};
