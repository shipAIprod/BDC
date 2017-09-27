import User from '../../models/user';

function usingToken (token, successClb, errClb ) {
  if (!token || !successClb || typeof successClb !== "function") {
      return typeof errClb === "function" && errClb();
  }

  User.findOne({where: {externalToken: token}}).then(user => {
    if (user) {
      return successClb(user);
    }
    typeof errClb === "function" && errClb();
  }).catch(() => {
    console.log('no user was found with the token', token);
    typeof errClb === "function" && errClb();
  });
}


export default {
  usingToken
}
