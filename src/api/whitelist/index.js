import * as whitelistLib from '../../lib/whitelist';

export const get = async (req, res, next) => {
  try {
    const {
      params: {
        id: id,
        type: type
      }
    } = req;
 
    res.send(await whitelistLib.get({
      type,
      id
    }));
    next();
  } catch (e) {
    next(e);
  }
};

export const save = async (req, res, next) => {
  try {
    const {
      params: {
        id: id,
        type: type
      },
      body: {
        whitelist
      }
    } = req;

    const data = {
      type,
      id,
      whitelist
    };   
    await whitelistLib.save(data);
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
