import request from 'request';
import randtoken from 'rand-token';
import MediumToken from '../../models/medium_token';

let fbId = 1;

const FACEBOOK_APP_ID = "773563192653801";
const FACEBOOK_APP_SECRET = "48fc5825ae71d8c7ec765bd36071b46c";

let getState = (req, res) => {
  let userId = req.user.id;

  MediumToken.findOrCreate({where: { userId, mediumId: fbId}})
    .then(media_tokens => {
      let now = new Date();
      let media_token = media_tokens[0];
      if(media_token && media_token.token && (!media_token.expiryDate
        || media_token.expiryDate - now > 7*24*60*60*1000)) {
         res.send({status: true});
      } else {
        let tmpToken = randtoken.generate(16);
        let url = 'https://www.facebook.com/dialog/oauth?client_id=' + FACEBOOK_APP_ID + '&state=' + tmpToken;
        url += '&scope=publish_pages,manage_pages,publish_actions,user_events';
        media_token.updateAttributes({
          secret: tmpToken,
        }).then(() => {
          res.send({state: false, url});
        }).catch(err => {
          console.log('Error when updating the database',err);
          return res.status(400);
        });
      }
  });
  // saveTmpTokenInUser

};


let confirm = (req, res) => {
  let userId = req.user.id;
  let redirect_uri = req.query.redirect_uri;
  let code = req.query.code;
  let state = req.query.state;
  let now = new Date();

  MediumToken.findOne({where: { userId, mediumId: fbId}})
    .then(mediumToken => {
      if (mediumToken && mediumToken.secret && mediumToken.secret === state) {
        let url = 'https://graph.facebook.com/v2.9/oauth/access_token?';
        url += 'client_id=' + FACEBOOK_APP_ID;
        url += '&redirect_uri=' + redirect_uri;
        url += '&client_secret=' + FACEBOOK_APP_SECRET;
        url += '&code=' + code;
        // url += '&scope=publish_pages,manage_pages,publish_actions,user_events';
        request(url, (error, response, body) => {
          let respBody = response && response.body && JSON.parse(response.body);
          if (respBody && respBody.error) {
            console.log("respBody.error.message", respBody.error.message);
          } else if (respBody.access_token){
            if (respBody.expires_in) {
              now.setSeconds(now.getSeconds() + respBody.expires_in);
            } else {
              now = null;
            }

            mediumToken.updateAttributes({
              token: respBody.access_token,
              expiryDate: now,
            }).then(()=> {
              res.send();
            })
          }
        });
      }
  });


};

export default {
  getState: getState,
  confirm: confirm
};

