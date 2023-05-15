let accountSid = process.env.TWILIO_ACCOUNT_SID;
let authToken = process.env.TWILIO_AUTH_TOKEN;
import twilio from 'twilio';
import User from '../../models/user';
import Plan from '../../models/plan';
import UserSettings from '../../models/user_settings';
const { Op } = require("sequelize");

let client = new twilio(accountSid, authToken);

export default async (req, res) => {
  // try {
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

    let listNumbers = await client.incomingPhoneNumbers.list();
    console.log(listNumbers);
    let users = await User.findAll({
      where: {phoneNumber: { [Op.ne]: null }},
      include: [
        {
          model: UserSettings
        },
        {
          model: Plan
        }
      ]
    });
    console.log(users);
    listNumbers.forEach(
      (element) => {
        const csvData = [element.phoneNumber, element.sid, element.friendlyName];
        const user = users.find(obj => {
          return (obj.user_settings || {}).phoneSID  === element.sid
        });

        if (user) {
          csvData.push(user.userId, user.email, user.planId, user.plan.tierId, user.plan.price);
        } 
        builder.addLine(csvData);        
      }
    );  
    res.set({
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="PhoneNumbers.csv"`,
    }).send(builder.getCSV())    
  // } catch (error) {
  //   res.status(400).json({ error: 'Failed to get List of Twilio'});
  // }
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
