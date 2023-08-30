import * as whitelistLib from '../../lib/whitelist';

export const get = async (req, res, next) => {
  try {
    const {
      params: {
        id: userId
      }
    } = req;
    res.send(await whitelistLib.get({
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
      params: {
        type: type
      },      
      body: {
        id,
        accountName
      }
    } = req;
 
    await whitelistLib.sendLink({ type, id, accountName });
    res.sendStatus(200);
} catch (e) {
    next(e);
  }
};
