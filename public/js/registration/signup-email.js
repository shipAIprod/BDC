var $emailInput = $('input[name="email"]');
var $formGroup = $emailInput.closest('.form-group');

function validateForm() {
  var addErrorMessage = function (message) {
    $formGroup.addClass('has-error');
    $formGroup.find('.form__error').text(message);
  };

  $('.form-group').removeClass('has-error');

  if (!$emailInput.val()) {
    addErrorMessage('Your email is required to create the account');
    return false;
  }

  var res = $emailInput.val().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);

  if (!res || !res.length) {
    addErrorMessage($formGroup, 'Invalid email address');
    return false;
  }
  return true;
}

function initialize() {
  if ($("[name=email]").val()) {
      $("[name=email]").siblings('label').addClass('active');
  }

  var token = getParameterByName('token');

  if (token) {
    token = token.replace('#_', '');
  } else {
    location.href = basePath + 'api/v1/registration/signup';
    return;
  }

  localStorage.setItem('token', token);

  $('#create-user-form').submit(function (event) {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    $.ajax({
      url: basePath + 'api/v1/registration/change-account-email',
      data: JSON.stringify({
        email: $(event.target).find('[name=email]').val(),
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      headers: { Authorization: 'Bearer ' + token },
      success: function () {
        location.href = '/api/v1/registration/signup-onboarding?token=' + token;
      },
      error: function (err) {
        location.href = '/api/v1/registration/signup';
      },
      type: 'PUT',
    });
  });
}

(function() {
  initialize();
})();
