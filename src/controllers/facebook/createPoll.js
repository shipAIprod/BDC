import request from 'request-promise-native';
import getAccessToken from '../user/getAccessToken';
const fbId = 1;

export default async (userId, data) => {
  const token = await getAccessToken(userId, fbId);

  const fbPageId = data.FB.page;
  let message = encodeURI(data.question + '? To vote, leave a comment here with a hashtag: ');

  if (data.options && data.options.length) {
    let option;
    for (let i in data.options) {
      option = data.options[i];
      message += '%23' + encodeURI(option.hashtag + ' for ' + option.text + ', ');
    }
  }

  const FBHashTagPostURL = `https://graph.facebook.com/v3.2/${fbPageId}/feed?message=${message}&method=post&access_token=${token}`;

  return await request(FBHashTagPostURL).then((res) => JSON.parse(res.body));
};
