const User = require('../../models/user');
const response = require('../lib/response');
const { publishToSNS, checkResponseCount } = require('../services/publishToSNS');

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
      res.send(response.failure({ message: 'Test user not found' }));
      return;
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
    const checkResponseCountResult = await checkResponseCount(mockUserInfo);

    console.log('checkResponseCount result:', checkResponseCountResult);
    const testMessage = {
      type: ['Vote'], // This is required by publishToSNS
      ...mockUserInfo.userInfo, // Spread the user info directly
    };
    const publishToSNSResult = await publishToSNS(testMessage, null);

    res.send(
      response.success({
        message: 'Test completed successfully',
        data: {
          userId: testUser.userId,
          email: testUser.email,
          responseLimit: checkResponseCountResult,
          publishResult: publishToSNSResult,
        },
      }),
    );
  } catch (err) {
    console.error('Test failed:', err);
    res.send(response.failure(err));
  }
};
