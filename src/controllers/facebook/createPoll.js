import request from 'request';
import getAccessToken from '../user/getAccessToken';
const fbId = 1;

export default async (userId, data, callback) => {
  let token;
  try {
    token = await getAccessToken(userId, fbId);
  } catch(e) {
    console.log('Failed to getAccessToken', e);
    return callback(true);
  }

  let fbPageId = data.FB.page;
  let message = data.question + '? To vote, leave a comment here with a hashtag: ';
  message = encodeURI(message);

  if (data.options && data.options.length) {
    let option;
    for (let i in data.options) {
      option = data.options[i];
      message += '%23' + encodeURI(option.hashtag + ' for ' + option.text + ', ');
    }
  }

  const FBHashTagPostURL = `https://graph.facebook.com/v10.0/${fbPageId}/feed?message=${message}&method=post&access_token=${token}`;
  request(FBHashTagPostURL, (error, response, body) => {
    const respBody = response && response.body && JSON.parse(response.body);
    if (respBody && respBody.error) {
      console.log('Failed to post hashtag poll to FB', respBody.error.message);
      callback(true);
    } else {
      callback(false);
    }
  });
};
