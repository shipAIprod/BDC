let accountSid = process.env.TWILIO_ACCOUNT_SID;
let authToken = process.env.TWILIO_AUTH_TOKEN;
import twilio from 'twilio';
import User from '../../models/user';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier'
const { Op } = require("sequelize");

let client = new twilio(accountSid, authToken);

export default async (req, res) => {
  try {
    const headers = [
      'PhoneNumber',
      'PhoneSID',
      'Friendly Name',
      'UserId',
      'Email',
      'Plan',
      'Tier',
      'Price'
    ];
    const builder = getCSVBuilder(headers);

    let twilioNumbersList = await client.incomingPhoneNumbers.list();
    let users = await User.findAll({
      where: {phoneNumber: { [Op.ne]: null }},
      include: [
        {
          model: Plan,
          include: [{ model: PlanTier }]
        }
      ]
    });
    const getIsUsaNumber = (phoneNumber) => {
      if (phoneNumber.length === 12 && phoneNumber.startsWith('+')) {
        isUsaNumber = true;
      }

      phoneNumber = phoneNumber.replace(/^\+/, '');

      // Special case: For some US numbers, Twilio doesn't send the country code
      // Need to be careful in future as we add more countries (don't want them falling into this case)
      if (phoneNumber.length === 10) {
        phoneNumber = `1${phoneNumber}`;
        isUsaNumber = true;
      }
    };
    users.forEach((user) => {
      const csvData = [];
      // TODO: verify this logic against isUsaNumber one
      const isUsaNumber = getIsUsaNumber(user.phoneNumber.toString());
      const userPhoneNumber = user.phoneNumber.toString();
      const twilioPhoneNumber = twilioNumbersList.find((twilioNumber) => {
        if (isUsaNumber) {
          return twilioNumber.phoneNumber.substring(2) === userPhoneNumber || twilioNumber.phoneNumber.substring(1) === userPhoneNumber;
        }
        return twilioNumber.phoneNumber === userPhoneNumber;
      });
      if (twilioPhoneNumber) {
        // Twilio data
        csvData.push(twilioPhoneNumber.phoneNumber, twilioPhoneNumber.sid, twilioPhoneNumber.friendlyName);
        // User data
        csvData.push(user.userId, user.email, user.planId, user.plan.plan_tier.name, user.plan.price);
        // Add data to CSV
        builder.addLine(csvData);
      }
    });

    res.set({
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="PhoneNumbers.csv"`,
    }).send(builder.getCSV());
  } catch (error) {
    res.status(400).json({ error: 'Failed to get List of Twilio'});
  }
};

const getCSVBuilder = (headers = [], splitter = ',') => {
  const wrapString = (str = '') => `"${str}"`;
  let csv = headers.join(splitter);

  return {
    addLine(values = []) {
      if (headers.length > values.length) {
        values.push(...new Array(headers.length - values.length).fill(''));
      }
      const textLine = values.map(wrapString).join(splitter);
      csv += `\n${textLine}`;
      return this;
    },
    getCSV() {
      return csv.trim();
    }
  };
};
