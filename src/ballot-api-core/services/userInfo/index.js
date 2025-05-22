const User = require('../../../models/user');

const getUserInfoByEmail = async (email) => {
  try {
    const userInfo = await User.findOne({
      where: { email },
    });
    return userInfo ? userInfo.get({ plain: true }) : null;
  } catch (e) {
    console.log('Get_User_Info_By_Email_Error', e);
    return null;
  }
};

module.exports = {
  getUserInfoByEmail,
};
