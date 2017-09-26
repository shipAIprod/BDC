let selectedPhoneNumber;
let phoneCount = 10;
let phoneNumbers;
let accountNameValid;
let user;
let token;

function createPhoneNumberList (phoneNumbers) {
  let $parent = $('#phone-list');
  $parent.html('');
  let $elm = $('<li><a class="phone-number-item"></a></li>'),
    $item;

  let count = phoneNumbers.length > phoneCount ? phoneCount : phoneNumbers.length;
  for (let i = 0; i < count; i++) {
    $item = $elm.clone();

    $item.find('a').text(phoneNumbers[i].friendlyName)
      .attr('data-phone', phoneNumbers[i].number)
      .attr('data-id', i);
    (function (item) {
      $item.on('click', function(event ) {
        console.log(item);
        $('.phone-number-item').removeClass('active');
        $(event.target).addClass('active');
        selectedPhoneNumber = item;
        updateSelectedPhoneNumber();
      })
    })(phoneNumbers[i]);
    $item.appendTo($parent);
  }
}

function  updateSelectedPhoneNumber () {
  $('#selected-phone-number').text(selectedPhoneNumber.friendlyName);
}

function getPhoneNumbers (areaCode) {
  $.ajax({
    url: basePath + 'api/v1//registration/available-phone-numbers',
    data: {areaCode: areaCode},
    dataType:"json",
    contentType: "application/json; charset=utf-8",
    success: function (data) {
      phoneNumbers = data;
      createPhoneNumberList(phoneNumbers);
    },
    type: 'GET'
  });
}

function initOnboarding () {
  token = localStorage.getItem('token');
  if (!token) {
    return location.href = basePath + 'api/v1/registration/signup';
  }
  getUserByToken(token, function (userData) {
    user = userData;
    updateUserData();
    // userEmail = user.email;
  });
  phoneNumbers = phoneList;
  createPhoneNumberList(phoneNumbers);
  selectedPhoneNumber = phoneNumbers[0];
  updateSelectedPhoneNumber();


  $('.account-available').hide();
  $('.account-unavailable').hide();
}

$('#select-phone-number').on('click', function () {
  let $item = $('.phone-number-item.active');
  if ($item.length) {
    selectedPhoneNumber = phoneNumbers[$item.attr('data-id')];
  }
  console.log($item);
  updateSelectedPhoneNumber();

});

function updateUserData() {
  $('#user-name').text(user.name);
  $('#account-name').val(user.accountName);
}

$('#account-name').on('change textInput input', function (event) {
  let newAccountName = $('#account-name').val();
  const patt = /^[a-zA-Z0-9]*$/;
  $('#select-event-name').addClass('disabled');
  $('.account-available').hide();
  $('.account-unavailable').hide();
  if (newAccountName && !patt.test(newAccountName)) {
    $('#select-event-name').addClass('disabled');
  } else if (newAccountName && newAccountName !== user.accountName) {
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
      error: function (err) {
        $('#select-event-name').addClass('disabled');
        if (err.status === 409) {
          $('.account-unavailable').show();
        }
        accountNameValid = null;
      }
    });
  } else if (newAccountName === user.accountName) {
    $('#select-event-name').removeClass('disabled');
  }

});

$('#show-numbers-button').on('click', function (event) {
  // console.log(event.target);
  getPhoneNumbers($('#area-code-value').val());
});

$('#save-selected-number').on('click', function () {
  let steps = $('.onboarding__steps').data('owlCarousel');
  $('#save-selected-number').addClass('disabled');
  let number = selectedPhoneNumber.number.split('+1')[1];
  $.ajax({
    url: basePath + 'api/v1/registration/changePhoneNumber',
    type: 'PUT',
    data: {
      phoneNumber: number,
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function (data) {

      //steps.next();
      window.location.href = basePath + "poll/create";
      console.log(data);
    },
    error: function () {
      $('#save-selected-number').removeClass('disabled');
    }
  });
});

$('#select-event-name').on('click', function() {
  const accountName = $('#account-name').val();
  if (accountName) {
    $.ajax({
      url: basePath + 'api/v1/registration/changeAccountName',
      type: 'PUT',
      data: {
        accountName: accountName,
      },
      headers: {
        'Authorization': 'Bearer ' + token
      },
      success: function (data) {
        console.log(data);
      }
    });
  }
});

$('#select-start-date').on('click', function() {
  let selectedDate = $('#select-date-input').val();
  if(selectedDate) {
    let date = new Date(selectedDate);
    $.ajax({
      url: basePath + 'api/v1/registration/changeEventDate',
      type: 'PUT',
      data: {
        date: date.getTime(),
      },
      headers: {
        'Authorization': 'Bearer ' + token
      },
      success: function (data) {
        console.log(data);
      }
    });
  }
  console.log(selectedDate);
});


