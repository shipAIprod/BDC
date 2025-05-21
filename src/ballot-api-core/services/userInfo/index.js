const connection = require('../../lib/ddb');

const getUserInfoByEmail = async (email) => {
  try {
    const userInfo =  await connection.query({
      TableName: 'user-info',
      KeyConditionExpression: 'email = :email',
      IndexName: 'email',
      ExpressionAttributeValues: {
        ':email': email
      }
    }).promise();
    return ((userInfo || {}).Items || [null])[0];
  } catch (e) {
    console.log('Get_User_Info_By_Email_Error', e);
    return null;
  }
};


module.exports = {
  getUserInfoByEmail
};

