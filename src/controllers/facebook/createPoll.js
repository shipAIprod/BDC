import request from 'request';
import getAccessToken from '../user/getAccessToken';
const fbId = 1;

let createPoll = (userId, data, callback) => {
  getAccessToken(userId, fbId, (err, accessToken) => {
    if(err) {
      console.log('dont have the access token');
      callback(true);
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

    let $url = "https://graph.facebook.com/v2.5/" + fbPageId + "/feed";

    let $post_question_url = $url + "?message=" + message +
      "&method=post&access_token=" + accessToken;
    console.log("$post_question_url", $post_question_url);
    request($post_question_url, (error, response, body) => {
      let respBody = response && response.body && JSON.parse(response.body);
      if (respBody && respBody.error) {
        console.log("respBody.error.message", respBody.error.message);
        callback(true);
      } else {
        callback(false);
      }
    });
  });
};

export default createPoll();
