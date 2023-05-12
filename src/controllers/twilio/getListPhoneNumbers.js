let accountSid = process.env.TWILIO_ACCOUNT_SID;
let authToken = process.env.TWILIO_AUTH_TOKEN;
import twilio from 'twilio';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';
const { Op } = require("sequelize");

let client = new twilio(accountSid, authToken);

export default async (req, res) => {
  try {
    let csvData = ["PhoneNumber", "PhoneSID", "Friendly Name", "UserId", "Email" ].join(",") + "\r\n";

    let listNumbers = await client.incomingPhoneNumbers.list();
    let users = await User.findAll({where: {phoneNumber: { [Op.ne]: null }}});
    console.log('users', users);
    listNumbers.forEach(
      (element) => {
        const result = users.filter(obj => {
          return obj.phoneNumber === +element.phoneNumber.substring(1)
        });
        console.log(result);
        if (result.length > 0) {
          result.forEach(e => {
            csvData += [element.phoneNumber, element.sid, element.friendlyName, e.userId, e.email].join(",") + "\r\n";
          });  
        } else {
          csvData += [element.phoneNumber, element.sid, element.friendlyName, "", ""].join(",") + "\r\n";
        }        
      }
    );  
    res.set({
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="PhoneNumbers.csv"`,
    }).send(csvData)    
  } catch (error) {
    res.status(400).json({ error: 'Failed to get List of Twilio'});
  }
};