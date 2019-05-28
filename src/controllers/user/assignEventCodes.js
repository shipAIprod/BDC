import sequelize from 'sequelize';
import User from '../../models/user';
import hashGen from 'hash.js';

const assignEventCodes = async (req, res) => {
  const { password } = req.query;
  if(hashGen.sha256().update(password).digest('hex') !== process.env.MASTER_PASSWORD_HASH) {
    return res.status(401).end();
  }
  try {
    await User.update({
      eventCode: sequelize.col('accountName')
    }, {
      where: {
        planId: {
          $ne: 8 // Web Only
        }
      }
    });
    res.status(200).end();
  } catch(e) {
    console.log('Failed assignEventCodes', e);
    res.status(500).end();
  }
};

export default {
  assign: assignEventCodes
};
