const docClient = require('../lib/ddb');
const response = require('../lib/response');
const publishToSNS = require('../publishToSNS');
const { checkResponseCount } = require('../publishToSNS');

exports.handler = async (event, res) => {
  try {
    console.log('Testing monthly count implementation...');

    // Find specific user by email
    const userResult = await docClient.query({
      TableName: 'user-info',
      IndexName: 'email',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': 'julian.test.billing.6@gmail.com'
      }
    }).promise();

    if (!userResult.Items || !userResult.Items.length) {
      return res.json(response.failure({ message: 'Test user not found' }));
    }

    const testUser = userResult.Items[0];

    console.log("testUser", testUser);

    // Test checkResponseCount
    const mockUserInfo = {
      userInfo: {
        userId: testUser.userId,
        email: testUser.email,
        planLimit: testUser.planLimit || 100, // Default value if not set
        notification: testUser.notification || {},
        planActivatingDate: testUser.planActivatingDate || new Date().toISOString(),
        planLengthName: testUser.planLengthName || 'monthly'
      }
    };
    const checkResponseCountResult = await new Promise((resolve) => {
      checkResponseCount(mockUserInfo, (atLimit) => {
        resolve({
          atLimit
        });
      });
    });

    console.log('checkResponseCount result:', checkResponseCountResult);

    const publishToSNSResult = await new Promise((resolve) => {
      const testMessage = {
        type: ['Vote'], // This is required by publishToSNS
        ...mockUserInfo.userInfo // Spread the user info directly
      };

      publishToSNS(testMessage, null, (err) => {
        resolve({
          err
        });
      });
    });

    return res.json(response.success({
      message: 'Test completed successfully',
      data: {
        userId: testUser.userId,
        email: testUser.email,
        responseLimit: checkResponseCountResult,
        publishResult: publishToSNSResult
      }
    }));
  } catch (err) {
    console.error('Test failed:', err);
    return res.json(response.failure(err));
  }
};
