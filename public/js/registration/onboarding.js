let selectedPhoneNumber;
let phoneCount = 10;
let phoneNumbers;

function createPhoneNumberList (phoneNumbers) {
  let $parent = $('#phone-list');
  $parent.html('');
  let $elm = $('<li><a href="#" class="phone-number-item"></a></li>'),
    $item;

  let count = phoneNumbers.length > phoneCount ? phoneCount : phoneNumbers.length;
  for (let i = 0; i < count; i++) {
    $item = $elm.clone();

    $item.find('a').text(phoneNumbers[i].friendlyName)
      .attr('data-phone', phoneNumbers[i].number)
      .attr('data-id', i);
    ((item) => {
      $item.on('click', event => {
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
    data: {areaCode},
    dataType:"json",
    contentType: "application/json; charset=utf-8",
    success: (data) => {
      phoneNumbers = data;
      createPhoneNumberList(phoneNumbers);
    },
    type: 'GET'
  });
}

function getUserByToken (token ){
  $.ajax({
    url: basePath + 'api/v1/users/me',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success(data) {
      if (data && data.email) {
        $('#user-name').text(data.accountName);
      }
    }
  });
}

function initOnboarding () {
  const token = localStorage.getItem('token');
  if (!token) {
    return location.href = basePath + 'api/v1/registration/signup';
  }
  getUserByToken(token);
  phoneNumbers = phoneList;
  createPhoneNumberList(phoneNumbers);
  selectedPhoneNumber = phoneNumbers[0];
  updateSelectedPhoneNumber();

}

$('#select-phone-number').on('click', () => {
  let $item = $('.phone-number-item.active');
  if ($item.length) {
    selectedPhoneNumber = phoneNumbers[$item.attr('data-id')];
  }
  console.log($item);
  updateSelectedPhoneNumber();

});

$('#show-numbers-button').on('click', (event) => {
  // console.log(event.target);
  getPhoneNumbers($('#area-code-value').val());
});

$('#save-selected-number').on('click', () => {
  const token = localStorage.getItem('token');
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
    success(data) {
      console.log(data);
    }
  });
});

$('#select-event-name').on('click', () => {
  const accountName = $('#account-name').val();
  const token = localStorage.getItem('token');
  if (accountName) {
    $.ajax({
      url: basePath + 'api/v1/registration/changeAccountName',
      type: 'PUT',
      data: {
        accountName,
      },
      headers: {
        'Authorization': 'Bearer ' + token
      },
      success(data) {
        console.log(data);
      }
    });
  }
});

