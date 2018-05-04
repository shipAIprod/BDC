import request from 'request';
import randtoken from 'rand-token';
import MediumToken from '../../models/medium_token';

const facebookMediumId = 1;

const FACEBOOK_APP_ID = '773563192653801';
const FACEBOOK_APP_SECRET = '48fc5825ae71d8c7ec765bd36071b46c';

const getState = (req, res) => {
  const userId = req.user.id;

  MediumToken.findOrCreate({ where: { userId, mediumId: facebookMediumId } })
    .then((media_tokens) => {
      const now = new Date();
      const media_token = media_tokens[0];
      if (media_token && media_token.token && (!media_token.expiryDate ||
          media_token.expiryDate - now > 7 * 24 * 60 * 60 * 1000)) {
        checkPermissions(media_token.token, (permissionsGranted) => {
          if (permissionsGranted) {
            res.send({ status: true });
          } else {
            getNewToken(media_token, res);
          }
        });
      } else {
        getNewToken(media_token, res);
      }
    });
};

function getNewToken(media_token, res) {
  const tmpToken = randtoken.generate(16);
  let url = `https://www.facebook.com/dialog/oauth?client_id=${FACEBOOK_APP_ID}&state=${tmpToken}`;
  url += '&scope=publish_pages,manage_pages,publish_actions,user_events';
  media_token.updateAttributes({
    secret: tmpToken,
  }).then((resp) => {
    res.send({ status: false, url });
  }).catch((err) => {
    console.log('Error when updating the database', err);
    return res.status(400);
  });
}

function checkPermissions(token, callback) {
  const permissionUrl = `https://graph.facebook.com/me/permissions?access_token=${token}`;
  const permissions = ['user_events', 'public_profile', 'publish_actions', 'publish_pages', 'manage_pages'];
  request(permissionUrl, (error, response, body) => {
    body = body && JSON.parse(body);
    if (!body || body.error || !body.data || !body.data.length) {
      callback(false);
    } else {
      let grantedPermissionCounter = 0;
      body.data.forEach((elm) => {
        if (permissions.indexOf(elm.permission) !== -1 && elm.status === 'granted') {
          grantedPermissionCounter++;
        }
      });
      if (grantedPermissionCounter < permissions.length) {
        callback(false);
      } else {
        callback(true);
      }
    }
  });
}

const confirm = (req, res) => {
  const userId = req.user.id;
  const redirect_uri = req.query.redirect_uri;
  const code = req.query.code;
  const state = req.query.state;
  let now = new Date();

  MediumToken.findOne({
    where: {
      userId,
      mediumId: facebookMediumId
    }
  })
  .then((mediumToken) => {
    if (!mediumToken || !mediumToken.secret || mediumToken.secret !== state) {
      console.log('FB dont have mediumToken', mediumToken);
      return res.status(400).end();
    }
    let url = 'https://graph.facebook.com/v2.9/oauth/access_token?';
    url += `client_id=${FACEBOOK_APP_ID}`;
    url += `&redirect_uri=${redirect_uri}`;
    url += `&client_secret=${FACEBOOK_APP_SECRET}`;
    url += `&code=${code}`;

    request(url, (error, response, body) => {
      const respBody = response && response.body && JSON.parse(response.body);
      console.log('FB access_token', respBody);
      if (respBody && respBody.error) {
        console.log('respBody.error.message', respBody.error.message);
      } else if (respBody.access_token) {
        if (respBody.expires_in) {
          now.setSeconds(now.getSeconds() + respBody.expires_in);
        } else {
          now = null;
        }

        mediumToken.updateAttributes({
          token: respBody.access_token,
          expiryDate: now,
        }).then(() => {
          res.send({});
        }).catch((err) => {
          console.log('error', err);
          res.status(400).end();
        });
      } else {
        res.status(400).end();
      }
    });
  })
  .catch((err) => {
    console.log('FB failed to get mediumToken', err);
    res.status(500).end();
  });
};

function reset(req, res) {
  const userId = req.user.id;
  MediumToken.update({ token: '' }, { where: { userId, mediumId: facebookMediumId } }).then((data) => {
    if (data) {
      res.send({});
    } else {
      res.status(400);
    }
  });
}

export default {
  getState,
  confirm,
  reset,
};
