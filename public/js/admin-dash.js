const token = localStorage.getItem('token');
var userInfo;
var userId;
let channels = [];
let users = [];

$(".find-user .submit").on('click', function(ev) {
  ev.preventDefault();
  tokenCheck();
  UiNotification.new('Waiting for Data...', {
    type: 'warning',
    timeout: true
  });
  const email = $(".find-user .email").val().trim().toLowerCase();
  if (!email) {
    UiNotification.new('Please enter an email to search', {
      type: 'error',
      timeout: true
    });
    return;
  }
  getUserByEmail(email);
});

const invokeFileDownload = function(data, name) {
  const blob = new Blob([data], { type: 'text/csv' });
  if(window.navigator.msSaveOrOpenBlob) {
    window.navigator.msSaveOrOpenBlob(blob, name);
  } else {
    const a = document.createElement('a');
    const e = document.createEvent('MouseEvents');
    a.download = name;
    a.href = URL.createObjectURL(blob);
    e.initEvent('click', true, false, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    a.dispatchEvent(e);
  }
};

$('.appsumo-users').on('click', function(ev) {
  ev.preventDefault();
  $.ajax({
    url: basePath + 'admin/appsumo/users',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      invokeFileDownload(data, 'appsumo-users.csv');
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
});

$('.twilio-phonenumbers').on('click', function(ev) {
  ev.preventDefault();
  UiNotification.new('Waiting for Data...', {
    type: 'warning',
    timeout: true
  });
  $.ajax({
    url: basePath + 'admin/listPhoneNumbers',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      invokeFileDownload(data, 'twilio-phonenumbers.csv');
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
});

$('.send-notification').on('click', function(ev) {
  ev.preventDefault();
  if(!$('#notification-message').val().length) {
    return UiNotification.new('Message required to send notification', {
      type: 'error',
      timeout: true
    });
  } else if(!$('#notification-recipients').val().length) {
    return UiNotification.new('Recipients required to send notification', {
      type: 'error',
      timeout: true
    });
  }
  var recipients = $('#notification-recipients').val().split(',');
  for(var i = 0; i < recipients.length; ++i) {
    recipients[i] = recipients[i].toLowerCase().trim();
    if(!recipients[i].length) {
      recipients.splice(i, 1);
      --i;
    }
  }
  var data = {
    recipients: JSON.stringify(recipients),
    url: $('#notification-url').val(),
    message: $('#notification-message').val()
  };
  notifyUsers(data);
});

$(".update").on('click', function(ev) {
  ev.preventDefault();
  tokenCheck();
  UiNotification.new('Updating user data', {
    type: 'warning',
    timeout: true
  });
  var collectedNewData = collectNewData();
  var email = getLatestEmail();
  if (collectedNewData.newEmail && !isEmailValid(collectedNewData.newEmail)) {
    UiNotification.new('Email address is not valid', {
      type: 'error',
      timeout: true
    });
    return;
  }
  if (collectedNewData.newNumber && !isPhoneValid(collectedNewData.newNumber)) {
    UiNotification.new('Phone number is not valid', {
      type: 'error',
      timeout: true
    });
    return;
  }
  updateUserData(collectedNewData, email);
});

$(".delete-user").on('click', function(ev) {
  ev.preventDefault();
  tokenCheck();
  if (confirm('Are you sure you would like to remove this user\'s data?')) {
    deleteUser(userId);
  }
});

$('.gamification-csv').on('click', function(e) {
  e.preventDefault();
  getVotersData();
});

$('#change-templates').on('change', function(e) {
  e.preventDefault();
  if(this.value === '1') {
    $('.templates').show();
  } else {
    $('.templates').hide();
  }
});

$(".messaging-service .submit").on('click', function(e) {
  e.preventDefault();
  tokenCheck();
  var phoneNumberCount = $(".no-messaging-service option:selected").val();
  createMessagingServiceWithPhoneNumbers(userId, phoneNumberCount);
});

$(".add-phone-number button").on('click', function(e) {
  e.preventDefault();
  tokenCheck();
  var phoneNumberCount = $(".add-phone-number option:selected").val();
  addPhoneNumbers(userId, phoneNumberCount);
});

$('.phone-number-list').on('click', '.delete-phone-number', function(e) {
  e.preventDefault();
  var $row = $(this).closest('tr'),
      phoneSid = $row.data('phoneSid'),
      serviceSid = $row.data('serviceSid');
  removePhoneNumber(serviceSid, phoneSid, function(isRemoved) {
    isRemoved && $row.hide(300) && $row.remove();
  });
});

$('.service-name button').on('click', function(e) {
  e.preventDefault();
  var serviceSid = $(this).data('serviceId'),
      phoneSid = $(this).data('phoneSid');
  removeMessagingService(serviceSid, phoneSid, userId);
});

$('#upload-phone-numbers').on('click', function (e) {
  const fileInput = $('#file-phone-numbers')[0];
  if (!((fileInput || {}).files || []).length) {
    UiNotification.new('please upload CSV file', {
      type: 'error',
      timeout: true
    });
    return;
  }
  const data = new FormData();
  data.append('filename', fileInput.files[0]);
  uploadInboundPhoneNumbers(data);
});

$('#remove-inbound-phone').on('click', function(e) {
  e.preventDefault();
  const inboundPhoneNumber = $('#inbound-phone').val();
  Number(inboundPhoneNumber) && removeInboundPhoneNumber(inboundPhoneNumber);
});

$('#update-chat-settings-button').on('click', function(e) {
  e.preventDefault();
  updateSettings(userId, JSON.parse($('#chatSettings').val()));
});

$('#add-channel-button').on('click', function(e) {
  e.preventDefault();
  const id = $('#channel-id').val();
  const name = $('#channel-name').val();
  const avatar = $('#channel-avatar')[0].files[0];
  const description = $('#channel-description').val();
  if (!id) {
    return showErrorMessage('Channel Id is required field');
  }
  const data = {
    userId: userId,
    channelId: id,
    name: name,
    avatar: avatar,
    description: description
  };
  addChannel(data, function() {
    data.id = id;
    data.avatar = $('#sampleChannelAvatar').attr('src');
    addChannelRow(data);
    $('#channel-id').val('');
    $('#channel-name').val('');
    $('#channel-avatar').val('');
    $('#channel-description').val('');
  });
});

$('#add-user-button').on('click', function(e) {
  e.preventDefault();
  const name = $('#user-name').val();
  const email = $('#user-email').val();
  const avatar = $('#user-avatar')[0].files[0];
  if (!email || !name) {
    return showErrorMessage('name and email are required fields');
  }
  const data = {
    userId: userId,
    name: name,
    email: email,
    avatar: avatar
  };
  addSponsor(data, function(sponsor) {
    data.id = sponsor.uuid;
    data.custom = {
      avatar: $('#sampleUserAvatar').attr('src'),
      sponsor: true
    };
    addUserRow(data);
    $('#user-name').val('');
    $('#user-email').val('');
    $('#user-avatar').val('');
  });
});

function readURL(input, $target) {
  if (input.files && input.files[0]) {
    var reader = new FileReader();

    reader.onload = function(e) {
      $target.attr('src', e.target.result).removeClass('hide');
    };

    reader.readAsDataURL(input.files[0]);
  }
}

$('#channel-avatar').change(function() {
  readURL(this, $('#sampleChannelAvatar'));
});

$('#user-avatar').change(function() {
  readURL(this, $('#sampleUserAvatar'));
});

$('.channel-list').on('click', '.delete-channel', function (e) {
  const channelId = $(this).data('channelId');
  const $row = $(this).closest('tr');
  removeChannel({ userId: userId, channelId: channelId }, function () {
    $row.remove();
  });
});

$('.channel-list').on('click', '.download-channel', function (e) {
  const channelId = $(this).data('channelId');
  downloadChannelMessages({ userId: userId, channelId: channelId });
});

$('.user-list').on('click', '.delete-chat-user', function (e) {
  const guestId = $(this).data('guestId');
  const $row = $(this).closest('tr');
  removeChatGuest({ userId: userId, guestId: guestId }, function () {
    $row.remove();
  });
});

$('#reset-messages').on('click', function(e) {
  if (!channels.length) {
    UiNotification.new('There is no message to remove', {
      type: 'success',
      timeout: true
    });
    return;
  }
  const channelIds = channels.map(function(channel) {
    return channel.id;
  });
  resetMessages(channelIds);
});

$('#upload-phone-numbers').on('click', function (e) {
  const fileInput = $('#file-phone-numbers')[0];
  if (!((fileInput || {}).files || []).length) {
    UiNotification.new('please upload CSV file', {
      type: 'error',
      timeout: true
    });
    return;
  }
  const data = new FormData();
  data.append('filename', fileInput.files[0]);
  uploadInboundPhoneNumbers(data);
});

$('#remove-inbound-phone').on('click', function(e) {
  e.preventDefault();
  const inboundPhoneNumber = $('#inbound-phone').val();
  Number(inboundPhoneNumber) && removeInboundPhoneNumber(inboundPhoneNumber);
});

$('#remove-all-users').on('click', function(e) {
  deleteAllChatUsers(userId);
});

$('#chat-open').on('click', function(e) {
  window.open(window.location.protocol + '//' + window.location.hostname + '/s/play/chat?group=' + userInfo.user.accountName);
});

const tokenCheck = function() {
  if (!token) {
    window.location.href = redirectPath;
    return;
  }
};

const collectNewData = function() {
  var newTemplates = $('.checkbox input:checked').map(function() {
    return +this.value;
  }).get();
  var newActivateDate = false;
  var newExpiryDate = $('#change-date').val() || false;
  if (newExpiryDate) {
    newActivateDate = new Date(new Date(newExpiryDate).getTime() - 30 * 24 * 60 * 60 * 1000).toUTCString();
  }
  var newPlan = $('#change-plan option:selected').val();
  if (Number(newPlan) === Number(planId)) {
    newPlan = null;
  }
  return {
    userId: userId,
    newEmail: $('#change-email').val().trim().toLowerCase(),
    newEventCode: $('#event-code').val().trim(),
    newLogo: $('#new-logo').val().trim(),
    newResponses: $('#responses').val().trim(),
    newCountryCode: $('#new-countryCode').val().trim(),
    newTimeZone: $('#new-timeZone').val().trim(),
    newNumber: $('#new-number').val().trim(),
    phoneSID: $('#phonesid').val().trim(),
    newActivateDate: newActivateDate,
    resetPaymentData: $('#payment-reset option:selected').val(),
    removeCustomerCard: $('#remove-card-info option:selected').val(),
    newPlan: newPlan,
    newTemplates: ($('#change-templates').val() === '1') ? newTemplates : null,
    gamification: $('#gamification').val(),
    captchaEnabled: $('#captcha').val(),
    textReplyEnabled: $('#text-reply').val(),
    userFeatures: {
      chat: $('#enable-chat').val()
    },
    ctaString: $('#update-cta-string').val()
  };
};

const showErrorMessage = function(message) {
  UiNotification.new(message, {
    type: 'error',
    timeout: true
  });
};

const requestErrorHandler = function(error, message) {
  if (error.status === 401) {
    window.location.href = redirectPath;
  }
  const errorHeader = message || (error.responseJSON || {}).error || '';
  message = (errorHeader ? ' <br> ' : '') + error.responseJSON.message
  showErrorMessage(message);
  console.log(message, error);
};

const notifyUsers = function(data) {
  $.ajax({
    url: basePath + 'admin/notifyUsers',
    type: 'POST',
    data: data,
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Notifying users...', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err, 'Failed to notify users');
    }
  });
};

const getLatestEmail = function() {
  var email = userInfo.user.email.toLowerCase();
  var newEmail = $('#change-email').val().trim().toLowerCase();
  if (newEmail && email !== newEmail) {
    email = newEmail;
  }
  return email;
};

const updateUserData = function(newData, email) {
  $.ajax({
    url: basePath + 'admin/controls',
    type: 'POST',
    data: JSON.stringify(newData),
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully updated user data', {
        type: 'success',
        timeout: true
      });
      $('.user-info').hide();
      $('.update-user').hide();
      getUserByEmail(email);
    },
    error: function(err) {
      var message = '';
      if (err.status === 409) {
        message = 'Account name or email already taken';
      } else {
        message = 'Something went wrong when updating user information. Please check your input fields and try again';
      }
      requestErrorHandler(err, message);
    }
  });
};

const deleteUser = function(userId) {
  $.ajax({
    url: basePath + 'api/v1/user/' + userId,
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Deleting user account, isupport will be emailed when it\'s done', {
        type: 'warning',
        timeout: true
      });
      $('.update-user').hide();
    },
    error: function(err) {
      requestErrorHandler(err, 'Unable to delete user, contact eng');
    }
  });
};

const isPhoneValid = function(number) {
  const pattern = /^\d+$/;
  return pattern.test(number);
};

const isEmailValid = function(email) {
  const pattern = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/;
  return pattern.test(email);
};

const createTemplates = function(userData) {
  $(".templates div").remove();
  var $checkbox;
  for (var i = 0; i < userData.templates.length; i++) {
    $checkbox = $('.template .checkbox').clone();
    $checkbox.find('input').prop('value', userData.templates[i].templateId);
    $checkbox.find('strong').text(userData.templates[i].name);
    $checkbox.find('em').text(userData.templates[i].type);
    $('.templates').append($checkbox);
  }
};

const showUserTemplates = function(userData) {
  for (var i = 0; i < userData.userTemplates.length; i++) {
    $('.templates input[value=' + userData.userTemplates[i].templateId + ']').prop('checked', true);
  }
};

const createMessagingServiceWithPhoneNumbers = function(userId, phoneNumberCount) {
  $.ajax({
    url: basePath + 'admin/messagingService',
    type: 'POST',
    data: {
      userId: userId,
      phoneNumberCount: phoneNumberCount
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully created messaging service with ' + phoneNumberCount + ' phone numbers' , {
        type: 'success',
        timeout: true
      });
      showMessagingService(userId);
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const addPhoneNumbers = function(userId, phoneNumberCount) {
  $.ajax({
    url: basePath + 'admin/messagingService/phoneNumbers',
    type: 'POST',
    data: {
      userId: userId,
      phoneNumberCount: phoneNumberCount
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully added phone numbers to messaging service' , {
        type: 'success',
        timeout: true
      });
      showMessagingService(userId);
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const removePhoneNumber = function(serviceSid, phoneSid, cb) {
  if (!confirm('Are you sure you want to remove phone number from messaging service')) return;
  $.ajax({
    url: basePath + 'admin/messagingService/' + serviceSid + '/phoneNumber/' + phoneSid,
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully removed phone number from messaging service', {
        type: 'success',
        timeout: true
      });
      cb(true);
    },
    error: function(err) {
      requestErrorHandler(err);
      cb(false);
    }
  });
};

const isMainPhoneNumber = function(phoneSID) {
  return userInfo.user.user_setting.phoneSID === phoneSID;
};

const createPhoneNumberData = function(phoneNumber) {
  var phoneSid = phoneNumber.sid;
  var serviceSid = phoneNumber.serviceSid;
  var $phoneItem = $('.template .phone-item').clone();
  $phoneItem.find('.phone-sid-col').text(phoneSid);
  $phoneItem.find('.phone-number-col').text(phoneNumber.phoneNumber);
  isMainPhoneNumber(phoneSid) && $phoneItem.find('td button').closest('td').html('<i>Main</i>');
  $phoneItem.data('phoneSid', phoneSid);
  $phoneItem.data('serviceSid', serviceSid);
  return $phoneItem;
};

const showMessagingServicePhoneNumbers = function(phoneNumbers) {
  var $phoneItem;
  $('.phone-number-list tr').remove();
  for (var i = 0; i < phoneNumbers.length; i++) {
    $phoneItem = createPhoneNumberData(phoneNumbers[i]);
    $('.phone-number-list table').append($phoneItem);
  }
};

const getMessagingService = function(userId, cb) {
  $.ajax({
    url: basePath + 'admin/messagingService',
    type: 'GET',
    data: {
      userId: userId
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      cb(data);
    },
    error: function(err) {
      requestErrorHandler(err, 'Messaging Service not found');
    }
  });
};

const removeMessagingService = function(serviceSid, phoneSID, userId) {
  if (!confirm('Are you sure you want to remove the messaging service')) return;
  $.ajax({
    url: basePath + 'admin/messagingService/' + serviceSid,
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully removed messaging service', {
        type: 'success',
        timeout: true
      });
      showMessagingService(userId);
    },
    error: function(err) {
      requestErrorHandler(err, 'Failed to remove messaging service');
    }
  });
};

const showMessagingService = function(userId) {
  getMessagingService(userId, function(data) {
    data.friendlyName ? $('.service-friendly-name').html('Messaging Service - <b>' + data.friendlyName + '</b>') : $('.service-friendly-name').text('');
    if (data.phoneNumbers && data.phoneNumbers.length) {
      $('.messaging-service .no-messaging-service').hide();
      $('.messaging-service .available-messaging-service').show();
      $('.service-name button').data('serviceId', data.sid);
      $('.service-name button').data('phoneSid', userInfo.user.user_setting.phoneSID);
      showMessagingServicePhoneNumbers(data.phoneNumbers);
    } else {
      !data.sid && $('.messaging-service .no-messaging-service').show();
      $('.messaging-service .available-messaging-service').hide();
    }
    $('.messaging-service').show();
  });
};

const getUserByEmail = function(email) {
  $.ajax({
    url: basePath + 'admin/user/' + email,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      console.log(data);
      UiNotification.new('Loading user data...', {
        type: 'success',
        timeout: true
      });
      fillUserData(data.userData);
    },
    error: function(err) {
      requestErrorHandler(err, 'User not found');
      $('.user-info').hide();
    }
  });
};

const chatEnabled = function(features) {
  const data = features.find(function(feature) {
    return feature.name === 'chat'
  });
  return data && data.enabled === 'true';
};

const isWebOnly = function(mediums) {
  return mediums.web && !mediums.sms && !mediums.twitter;
};

const fillUserData = function(userData) {
  $(".update-user input").val('');
  $('#payment-reset').val(0);
  $('#remove-card-info').val(0);
  userId = userData.user.id;
  planId = userData.user.plan.id;
  userInfo = userData;
  var createdDate = new Date(userData.user.date_created).toUTCString();
  var expireDate = new Date(new Date(userData.user.user_setting.activatingDate).getTime() + 30 * 24 * 60 * 60 * 1000).toUTCString();
  $('.current-email').text(userData.user.email);
  $('.event-code').text(userData.user.eventCode);
  $('.current-country-code').text(userData.user.countryCode);
  $('.current-phone-number').text(userData.user.phoneNumber);
  $('.current-plan').text('ID: ' + userData.user.plan.id + ', Price: $' + userData.user.plan.price + ' (recurring: $' + userData.user.plan.recurringPrice + '), Name: [' + userData.user.plan.name + '][' + userData.user.plan.location + '][' + userData.user.plan.userStatus + '][' + userData.user.plan.length + ']');
  var spent = Number(userData.user.userPollResponsesCount) || 0;
  var planLimit = Number(userData.user.planLimit) || 0;
  var available = Math.max(0, planLimit - spent);
  $('.current-responses').text('Plan Limit: ' + planLimit + ', Available: ' + available + ', Spent: ' + spent);
  $('.current-logo').text(userData.user.logo);
  $('.creation-date').text(createdDate);
  $('.expiry-date').text(expireDate);
  $('.cta-string').text(userData.user.user_setting.ctaString);
  $('.user-info').show();
  $('.templates').show();
  createTemplates(userData);
  showUserTemplates(userData);
  $('#change-templates').val('0').change();
  $('#captcha').val(+(userData.user.user_setting.captchaEnabled));
  $('#gamification').val(+(userData.user.endpoint_settings || {}).canGamify);
  $('#text-reply').val(userData.user.user_setting.textReplyEnabled);
  $('#enable-chat').val(chatEnabled(userData.user.features) ? 1 : 0);
  $('.update-user').show();
  $('#change-plan').empty();
  for(var i = 0; i < userData.plans.length; ++i) {
    var webOnly = isWebOnly(userData.plans[i].plan_medium_config) ? '[web]' : ''
    $('#change-plan').append($("<option value='" + userData.plans[i].id + "'>[" + userData.plans[i].name + "][" + userData.plans[i].location + "][" + userData.plans[i].userStatus + "][" + userData.plans[i].length + "]" + webOnly + "</option>"));
  }
  $('#change-plan').val(userData.user.plan.id);
  showMessagingService(userId);
  fillChannelList(userData.user.accountName || null);
  fillUserList(userData.user.accountName || null);
  initSettings(userData.user.accountName || null);
};

const getVotersData = function() {
  $.ajax({
    url: basePath + 'admin/user/endpoint/voters',
    type: 'GET',
    data: {
      userId: userId
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      UiNotification.new('Voters data will be emailed to support[at]excitem[dot]tv', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const addChannelRow = function (data) {
  const row = $('.template .channel-item').clone();
  row.find('.channel-id').text(data.id);
  row.find('.channel-name').text(data.name);
  if (data.avatar) {
    row.find('.channel-avatar').find('img').attr('src', data.avatar);
  } else {
    row.find('.channel-avatar').find('img').remove();
  }
  row.find('.channel-description').text(data.description);
  row.find('button').data('channelId', data.id);
  $('.channel-list table').append(row);
};

const addUserRow = function (data) {
  const row = $('.template .user-item').clone();
  row.find('.user-uuid').text(data.id);
  row.find('.user-name').text(data.name);
  if ((data.custom || {}).avatar) {
    row.find('.user-avatar').find('img').attr('src', (data.custom || {}).avatar);
  } else {
    row.find('.user-avatar').find('img').remove();
  }
  row.find('.user-role').text((data.custom || {}).sponsor ? 'Sponsor' : 'Guest');
  !(data.custom || {}).sponsor && row.find('.sponsor-action button').hide();
  row.find('.user-email').text(data.email);
  row.find('button').data('guestId', data.id);
  $('.user-list table').append(row);
};

const initSettings = function(accountName) {
  if (!accountName) return;
  getSettings(accountName, function(data) {
    $('#chatSettings').val(JSON.stringify(data));
  });
};

const fillChannelList = function(accountName) {
  if (!accountName) return;
  getChannelList(accountName, function(data) {
    $('.channel-list table tr:gt(0)').remove();
    if (!data.length) {
      $('.channel-list table').append($('.template .empty-channel-list').clone());
      $('.message-reset-block').hide();
      return;
    }
    $('.message-reset-block').show();
    data.forEach((row) => addChannelRow(row));
    channels = data;
  });
};

const fillUserList = function(accountName) {
  if (!accountName) return;
  getUserList(accountName, function(data) {
    $('.user-list table tr:gt(0)').remove();
    $('#chatUserCount').text(data.length);
    if (!data.length) {
      $('.user-list table').append($('.template .empty-user-list').clone());
      return;
    }
    data.forEach((row) => addUserRow(row));
    users = data;
  });
};

const getSettings = function(accountName, cb) {
  $.ajax({
    url: baseGWPath + '/api/user/' + accountName +  '/chat/settings',
    type: 'GET',
    success: function(data) {
      cb(data);
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const getChannelList = function(accountName, cb) {
  $.ajax({
    url: baseGWPath + '/api/user/' + accountName +  '/chat/channels',
    type: 'GET',
    success: function(data) {
      cb(data);
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const getUserList = function(accountName, cb) {
  $.ajax({
    url: baseGWPath + '/api/user/' + accountName +  '/chat/guests',
    type: 'GET',
    success: function(data) {
      cb(data);
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const removeChannel = function(data, cb) {
  $.ajax({
    url: basePath + 'api/v1/user/' + data.userId +  '/chat/channel/' + data.channelId,
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      cb();
      UiNotification.new('Successfully removed the channel', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
}

const deleteAllChatUsers = function(userId) {
  $.ajax({
    url: basePath + 'api/v1/user/' + userId + '/chat/guest',
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Removing all users. Refresh in a bit', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err, 'Unable to delete users, contact eng');
    }
  });
};

const downloadChannelMessages = function(data) {
  $.ajax({
    url: basePath + 'api/v1/user/' + data.userId +  '/chat/channel/' + data.channelId  + '/messages/download',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      console.log(data);
      window.open(data.url);
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
}

const updateSettings = function(userId, data, cb) {
  $.ajax({
    url: basePath + 'api/v1/user/' + userId +  '/chat/settings',
    type: 'POST',
    data: JSON.stringify(data),
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      cb();
      UiNotification.new('Settings updated successfully', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
}

const removeChatGuest = function(data, cb) {
  $.ajax({
    url: basePath + 'api/v1/user/' + data.userId +  '/chat/guest/' + data.guestId,
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      cb();
      UiNotification.new('Successfully removed the user', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
}

const addChannel = function(data, cb) {
  const formData = new FormData();
  formData.append('channelId', data.channelId);
  formData.append('name', data.name);
  formData.append('avatar', data.avatar);
  formData.append('description', data.description);

  $.ajax({
    url: basePath + 'api/v1/user/' + data.userId +  '/chat/channel',
    type: 'POST',
    data: formData,
    processData: false,
    contentType: false,
    cache: false,
    headers: {
      'Authorization': 'Bearer ' + token,
    },
    success: function() {
      cb();
      UiNotification.new('Successfully added a channel to channel group', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const resetMessages = function(channelIds) {
  $.ajax({
    url: basePath + 'api/v1/user/' + userId +  '/chat/messages',
    type: 'DELETE',
    data: {
      channels: JSON.stringify(channelIds)
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully reset all the messages for the channel group', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err);
    }
  });
};

const addSponsor = function(data, cb) {
  const formData = new FormData();
  formData.append('email', data.email);
  formData.append('name', data.name);
  formData.append('avatar', data.avatar);
  formData.append('sponsor', true);

  $.ajax({
    url: basePath + 'api/v1/user/' + data.userId +  '/chat/guest',
    type: 'POST',
    data: formData,
    processData: false,
    contentType: false,
    cache: false,
    headers: {
      'Authorization': 'Bearer ' + token,
    },
    success: function(data) {
      cb(data);
      UiNotification.new('Successfully added a sponsor', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      showErrorMessage('Failed to create a sponsor');
    }
  });
};

const uploadInboundPhoneNumbers = function(data) {
  $.ajax({
    url: basePath + 'admin/' + userId + '/inboundPhoneNumbers',
    type: 'POST',
    data: data,
    processData: false,
    contentType: false,
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Successfully imported phoneNumbers', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      requestErrorHandler(err, 'Failed to upload the file');
    }
  });
}

const removeInboundPhoneNumber = function(phoneNumber) {
  $.ajax({
    url: basePath + 'admin/'+ userId +'/inboundPhoneNumber/' + phoneNumber,
    type: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new('Failed to remove phone number', {
        type: 'success',
        timeout: true
      });
    },
    error: function(err) {
      showErrorMessage('Failed to remove phone number');
    }
  });
}
