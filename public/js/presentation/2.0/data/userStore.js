var UserStore = (function($, links, request) {
  'use strict';
  var logo = '';
  var phoneNumber = '';
  var accountName = '';
  var ready;

  function initialize(cb) {
    request.get({
      url: links.userData
    }, function(err, data) {
      if(err || !data) {
        ready = false;
        console.log('initialize err', err);
      } else {
        ready = true;
        console.log('initialize done', data);
        phoneNumber = data.phoneNumber;
        accountName = data.accountName;
        logo = data.logo || '';
      }
      cb(!ready);
    });
  }

  function getAccountName() {
    return accountName;
  }

  function getPhoneNumber() {
    return phoneNumber;
  }

  function getLogo() {
    return logo;
  }

  return {
    init: initialize,
    accountName: getAccountName,
    phoneNumber: getPhoneNumber,
    logo: getLogo
  };
})(jQuery, dataLinks, SecureRequest);