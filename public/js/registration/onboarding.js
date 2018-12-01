var selectedPhoneNumber;
var phoneCount = 10;
var phoneNumbers;
var accountNameValid;
var user;
var token;
var checkAccountNameUniqueness = debounce(_checkAccountNameUniqueness, 500);

function createPhoneNumberList(phoneNumbers) {
  var $parent = $('#phone-list');
  $parent.html('');
  var $elm = $('<li><a class="phone-number-item"></a></li>');
  var $item;

  var count = phoneNumbers.length > phoneCount ? phoneCount : phoneNumbers.length;
  for (var i = 0; i < count; i++) {
    $item = $elm.clone();
    $item.find('a').text(phoneNumbers[i].friendlyName)
      .attr('data-phone', phoneNumbers[i].number)
      .attr('data-id', i);
    $item.appendTo($parent);
  }
}

function _checkAccountNameUniqueness(newAccountName) {
  $.ajax({
    url: basePath + 'api/v1/registration/checkAccountName',
    type: 'GET',
    data: {
      accountName: newAccountName,
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      accountNameValid = newAccountName;
      $('.account-available').show();
      $('.account-unavailable').hide();
      $('#select-event-name').removeClass('disabled');
    },
    error: function(err) {
      $('#select-event-name').addClass('disabled');
      if (err.status === 409) {
        $('.account-unavailable').show();
      }
      accountNameValid = null;
    }
  });
}

function updateSelectedPhoneNumber(index) {
  if(typeof index !== 'number' || !phoneNumbers || !phoneNumbers.length) return;
  selectedPhoneNumber = phoneNumbers[index];
  $('#selected-phone-number').text(selectedPhoneNumber.friendlyName);
}

function getPhoneNumbers(areaCode, cb) {
  $.ajax({
    url: basePath + 'api/v1/registration/available-phone-numbers',
    data: {
      areaCode: areaCode,
      countryCode: $(".form-int").intlTelInput("getSelectedCountryData").iso2
    },
    dataType: "json",
    contentType: "application/json; charset=utf-8",
    success: function(data) {
      phoneNumbers = data;
      phoneNumbers.length && createPhoneNumberList(phoneNumbers);
      typeof cb === 'function' && cb();
    },
    type: 'GET'
  });
}

function initOnboarding() {
  token = BrowserStorage.get('token');
  if (!token) {
    token = getParameterByName('token');

    if (token) {
      token = token.replace('#_', '');
      BrowserStorage.set('token', token);
    } else {
      location.href = basePath + 'api/v1/registration/signup';
      return;
    }
  }
  getUserByToken(token, function(userData) {
    user = userData;
    updateUserData();
    // userEmail = user.email;
  });
  phoneNumbers = phoneList;
  createPhoneNumberList(phoneNumbers);
  updateSelectedPhoneNumber(0);

  $('.account-available').hide();
  $('.account-unavailable').hide();
}

$('#select-phone-number').on('click', function() {
  var $item = $('.phone-number-item.active');
  $item.length && updateSelectedPhoneNumber(+$item.attr('data-id'));
});

$('#phone-list').on('click', '.phone-number-item', function() {
  $('.phone-number-item').removeClass('active');
  $(this).addClass('active');
});

function updateUserData() {
  $('#user-name').text(user.name);
  $('#account-name').val(user.accountName);
}

function createDemoPoll() {
  $.ajax({
    url: basePath + 'api/v1/poll',
    type: 'POST',
    data: {
      "question": "Demo Poll: How's your day going?",
      "scheduled": false,
      "scheduledStart": null,
      "scheduledStop": null,
      "options": [{ "text": "Getting lots done!" }, { "text": "I'm hanging in there" }, { "text": "...it's going" }],
      "textReply": "Thank you for your vote. Powered by swiftpolling.com",
      "sources": { "SMS": true, "WEB": true },
      "voteLimit": 1,
      "WEB": { "selectedTemplate": "generalActionnews", "selectedBackground": "none", "widgetVoting": true, "includeStoryLink": false, "includeNextPollLink": false, "storyLinkURL": null, "storyLinkText": null, "storyLinkImage": null, "resultsEnabled": true, "showCorrectOption": false, "nextLinkButtonTitle": null, "nextType": "none", "nextPollId": null, "correctOptionId": null, "correctOptionPoints": null, "resultPageText": "Results", "onPollClosing": null, "callToActionText": "", "callToActionSelectedBackground": "none" },
      "sideEffects": [],
      "isActive": true,
      "type": "poll"
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    complete: function(data) {
      routeToPollsPage();
    }
  });
}

function onSignInPPT(userInfo) {
  if(userInfo && userInfo.phoneNumber) {
    location.href = basePath + 'api/v1/ppt/authorization';
  }
}

function routeToPollsPage() {
  var origin = BrowserStorage.get('origin');
  if (!origin || origin === 'web') {
    location.href = '/poll/list';
  } else {
    location.href = basePath + 'api/v1/ppt/authorization';
  }
}

$('#account-name').on('input paste', function(event) {
  const newAccountName = $('#account-name').val();
  const pattern = /^[a-zA-Z0-9]*$/;
  $('#select-event-name').addClass('disabled');
  $('.account-available').hide();
  $('.account-unavailable').hide();

  if (!newAccountName) return;
  if (newAccountName === user.accountName) {
    $('#select-event-name').removeClass('disabled');
  } else if (!pattern.test(newAccountName)) {
    $('#select-event-name').addClass('disabled');
  } else {
    checkAccountNameUniqueness(newAccountName);
  }
});

$('#show-numbers-button').on('click', function(event) {
  getPhoneNumbers($('#area-code-value').val());
});

$('#save-selected-number').on('click', function(e) {
  e.preventDefault();
  var steps = $('.onboarding__steps').data('owlCarousel');
  $('#save-selected-number').addClass('disabled');
  var number = selectedPhoneNumber.number;
  $.ajax({
    url: basePath + 'api/v1/registration/changePhoneNumber',
    type: 'PUT',
    data: {
      phoneNumber: number,
      countryCode: $(".form-int").intlTelInput("getSelectedCountryData").iso2
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      routeToPollsPage();
    },
    error: function() {
      $('#save-selected-number').removeClass('disabled');
    }
  });
});

$('#select-start-date').on('click', function() {
  var selectedDate = $('#select-date-input').val();
  if (selectedDate) {
    var date = new Date(selectedDate);
    $.ajax({
      url: basePath + 'api/v1/registration/changeEventDate',
      type: 'PUT',
      data: {
        date: date.getTime(),
      },
      headers: {
        'Authorization': 'Bearer ' + token
      },
      success: function(data) {
        //
      }
    });
  }
});

$(".form-int").on("countrychange", function(e, countryData) {
  if(['US', 'CA'].indexOf(countryData.iso2.toUpperCase()) === -1) {
    $('.change-number-cta').text("please enter a pattern of digits");
  } else {
    $('.change-number-cta').text("please enter your preferred area code");
  }
  getPhoneNumbers(null, function() {
    updateSelectedPhoneNumber(0);
  });
});
