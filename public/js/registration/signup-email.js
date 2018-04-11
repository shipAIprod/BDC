const $emailInput = $('input[name="email"]');
const $formGroup = $emailInput.closest('.form-group');

function validateForm() {
  const addErrorMessage = (message) => {
    $formGroup.addClass('has-error');
    $formGroup.find('.form__error').text(message);
  };

  $('.form-group').removeClass('has-error');

  if (!$emailInput.val()) {
    addErrorMessage('This field is required');
    return false;
  }

  const res = $emailInput.val().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);

  if (!res || !res.length) {
    addErrorMessage($formGroup, 'Invalid email address');
    return false;
  }
  return true;
}

function getQueryParams() {
  const vars = [];
  const hashes = location.href.slice(location.href.indexOf('?') + 1).split('&');
  for (let i = 0; i < hashes.length; i++) {
    const hash = hashes[i].split('=');
    vars.push(hash[0]);
    vars[hash[0]] = hash[1];
  }
  return vars;
}

function initialize() {
  let token = getQueryParams()['token'];

  if (token && token.includes('#_')) {
    token = token.replace('#_', '');
  }

  localStorage.setItem('token', token);

  $('#create-user-form').submit((event) => {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    $.ajax({
      url: basePath + 'api/v1/registration/chnage-account-email',
      data: JSON.stringify({
        email: $(event.target).find('[name=email]').val(),
      }),
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      headers: { Authorization: `Bearer ${token}` },
      success: function () {
        localStorage.setItem('token', token);
        location.href = `/api/v1/registration/signup-onboarding?token=${token}`;
      },
      error: function (err) {
        location.href = '/api/v1/registration/signup';
      },
      type: 'PUT',
    });
  });
}

(function() {
  if ($("[name=email]").val()) {
    $("[name=email]").siblings('label').addClass('active');
  }
  initialize();
})();
