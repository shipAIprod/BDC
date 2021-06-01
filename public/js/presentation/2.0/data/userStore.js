var UserStore = (function($, links, request, assetsBase, storage) {
  'use strict';
  var logo = '';
  var phoneNumber = '';
  var formattedPhoneNumber = '';
  var accountName = '';
  var eventCode = '';
  var ready;
  var sizeLimit = 5;
  var uploadInProgress = false;

  function initialize(cb) {
    request.get({
      url: links.userData
    }, function(err, data) {
      if (err || !data) {
        ready = false;
        console.log('initialize err', err);
      } else {
        ready = true;
        phoneNumber = data.phoneNumber;
        formattedPhoneNumber = data.formattedPhoneNumber;
        accountName = data.accountName;
        eventCode = data.eventCode;
        logo = data.logo || '';
        storage.set('logo', logo);
      }
      cb(!ready);
    });
  }

  function getAccountName() {
    return accountName;
  }

  function getEventCode() {
    return eventCode;
  }

  function getPhoneNumber() {
    return phoneNumber;
  }

  function getFormattedPhoneNumber() {
    return formattedPhoneNumber;
  }

  function getLogo() {
    return storage.get('logo');
  }

  function getUploadFileSizeLimit() {
    return sizeLimit;
  }

  function isUploading() {
    return uploadInProgress;
  }

  function uploadLogo(file, progressCb, finalCb) { // @todo: update this to be more generic, or bring in a new one for the background image
    var formData = new FormData();
    if (file.size / Math.pow(1024, 2) >= sizeLimit) {
      return finalCb({
        code: 'SIZE_LIMIT'
      });
    }
    formData.append('filename', file);
    uploadInProgress = true;

    request.upload(links.uploadImageLink + 'logo', formData, function(progress) {
      progressCb(progress);
    }, function(err, data) {
      uploadInProgress = false;
      if(err || !data) {
        return finalCb(err || true);
      }
      logo = assetsBase + data.uploadedFile;
      assignUserLogo(finalCb);
    });
  }

  function assignUserLogo(cb) {
    request.put({
      url: links.userLogo,
      data: {
        logo: logo
      }
    }, function(err, data) {
      if(err) {
        return cb(err);
      }
      storage.set('logo', logo);
      cb(null);
    });
  }

  return {
    init: initialize,
    eventCode: getEventCode,
    accountName: getAccountName,
    phoneNumber: getPhoneNumber,
    formattedPhoneNumber: getFormattedPhoneNumber,
    logo: getLogo,
    newLogo: uploadLogo,
    getUploadFileSizeLimit: getUploadFileSizeLimit,
    uploading: isUploading
  };
})(jQuery, templateLinks, SecureRequest, assetsLink, BrowserStorage);
