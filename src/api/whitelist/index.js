import * as whitelistLib from '../../lib/whitelist';
import * as userLib from '../../lib/users';
import inboundVotersLib from '../../lib/inboundVoters';

export const getAll = async (req, res, next) => {
  try {
    const {
      params: {
        id: userId
      }
    } = req;
    res.send(await whitelistLib.getAll({
      userId
    }));
    next();
  } catch (e) {
    next(e);
  }
};

export const getById = async (req, res, next) => {
  try {
    const {
      params: {
        id: id
      }
    } = req;
    res.send(await whitelistLib.getById({
      id
    }));
    next();
  } catch (e) {
    next(e);
  }
};

export const create = async (req, res, next) => {
  try {
    const {
      body: {
        whitelist
      }
    } = req;
    const data = {
      whitelist
    };   
    const id = await whitelistLib.create(data);
    //For Twilio Add PhoneNumbers
    const phoneNumbers = data.whitelist.participants.map(p => parseInt(p.phone));
    
    if (phoneNumbers.lenght) {
      const user = await userLib.getUserByAccountNameAsync(data.whitelist.userId);
      await inboundVotersLib.batchAdd(parseInt(user.dataValues.userId), phoneNumbers);
    }
    
    res.send({id: id});
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    const {
      body: {
        whitelist
      }
    } = req;
    const data = {
      whitelist
    };   
    const id = await whitelistLib.update(data);
    //For Twilio Add PhoneNumbers
    const phoneNumbers = data.whitelist.participants.map(p => p.phone);
    const user = await userLib.getUserByAccountNameAsync(data.whitelist.userId);
    if (phoneNumbers.some(num => !!num)) 
      await inboundVotersLib.batchAdd(parseInt(user.dataValues.userId), parseInt(phoneNumbers));
    res.send({id: id});
  } catch (e) {
    next(e);
  }
};

export const remove = async (req, res, next) => {
  try {
    const {
      user: {
        accountName: userId
      },
      params: {
        id: id,
      }
    } = req;
    await whitelistLib.remove({ id, userId });
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const sendLink = async (req, res, next) => {
  try {
    const {
      body: {
        pollId,
        whitelistId,
        type
      }
    } = req;
    await whitelistLib.sendLink({ type, id: pollId, whitelistId });
    res.sendStatus(200);
} catch (e) {
    next(e);
  }
};
