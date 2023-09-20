import * as whitelistLib from '../../lib/whitelist';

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
    console.log('ENTRE A SEND EMAIL', req.body);
    await whitelistLib.sendLink({ type, id: pollId, whitelistId });
    res.sendStatus(200);
} catch (e) {
    next(e);
  }
};
