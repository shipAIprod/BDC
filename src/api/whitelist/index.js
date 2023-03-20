import * as whitelistPollGroupsLib from '../../lib/whitelist/pollGroups';
import * as whitelistPollsLib from '../../lib/whitelist/polls';

export const get = async (req, res, next) => {
  try {
    const {
      params: {
        id: id,
        type: type
      }
    } = req;

    const resource = type === 'pollgroup' ? whitelistPollGroupsLib : whitelistPollsLib; 
    res.send(await resource.getById({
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

    const resource = type === 'pollgroup' ? whitelistPollGroupsLib : whitelistPollsLib; 
    const data = {
      id,
      whitelist
    };   
    await resource.save(data);
    res.sendStatus(200);
  } catch (e) {
    next(e);
  }
};

export const sendLink = async (req, res, next) => {
  try {
    const {
      body: {
        id,
        accountName
      }
    } = req;

    const resource = type === 'pollgroup' ? whitelistPollGroupsLib : whitelistPollsLib; 
    await resource.sendLink({ id, accountName });
    res.sendStatus(200);
} catch (e) {
    next(e);
  }
};
