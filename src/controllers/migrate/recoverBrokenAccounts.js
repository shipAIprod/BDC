import User from '../../models/user';
const { Op } = require('sequelize');

export const getTheFirstAccount = async (req, res, next) => {
  try {
    const dateCreated = new Date('2020-01-01');
    const user = await User.findOne({
      where: {
        date_created: {
          [Op.gte]: dateCreated
        },
        eventCode: {
          [Op.eq]: null
        }
      }
    });
    if (user) {
      req.body = {
        userId: user.id,
        email: user.email,
        name: user.name
      };
      next();
    } else {
      res.json({ message: 'No user found' });
    }
  } catch (e) {
    e.status = 500;
    next(e);
  }
};

export const sendReply = (req, res) => {
  res.json({ message: `all required data is inserted for ${req.body.email}` });
};