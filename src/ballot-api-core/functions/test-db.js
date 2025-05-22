const User = require('../../models/user');
const response = require('../lib/response');
const publishToSNS = require('../publishToSNS');
const { checkResponseCount } = require('../publishToSNS');

exports.handler = async (event, res) => {
  try {
    console.log('Testing monthly count implementation...');

    // Find specific user by email
    const testUser = await User.findOne({
      where: {
        email: 'julian.test.billing.6@gmail.com',
      },
    });

    if (!testUser) {
      return res.json(response.failure({ message: 'Test user not found' }));
    }

    console.log('testUser', testUser.get({ plain: true }));

    // Test checkResponseCount
    const mockUserInfo = {
      userInfo: {
        userId: testUser.id,
        email: testUser.email,
        planLimit: testUser.planLimit || 100, // Default value if not set
        notification: testUser.notification || {},
        planActivatingDate: testUser.planActivatingDate || new Date().toISOString(),
        planLengthName: testUser.planLengthName || 'monthly',
      },
    };
    const checkResponseCountResult = await new Promise((resolve) => {
      checkResponseCount(mockUserInfo, (atLimit) => {
        resolve({
          atLimit,
        });
      });
    });

    console.log('checkResponseCount result:', checkResponseCountResult);

    const publishToSNSResult = await new Promise((resolve) => {
      const testMessage = {
        type: ['Vote'], // This is required by publishToSNS
        ...mockUserInfo.userInfo, // Spread the user info directly
      };

      publishToSNS(testMessage, null, (err) => {
        resolve({
          err,
        });
      });
    });

    return res.json(
      response.success({
        message: 'Test completed successfully',
        data: {
          userId: testUser.id,
          email: testUser.email,
          responseLimit: checkResponseCountResult,
          publishResult: publishToSNSResult,
        },
      }),
    );
  } catch (err) {
    console.error('Test failed:', err);
    return res.json(response.failure(err));
  }
};
