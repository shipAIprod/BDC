var selectedPlanId;
var inviteCode;
var appsumoCode;

var $emailInput = $('input[name="email"]');
var $signUpSubmitBtn = $('#create-user-form').find('input[type=submit]');
var $passwordInput = $('input[name="password"]');
var $formGroup = $emailInput.closest('.form-group');
var env = 'web';
var reRouting = false;
const isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

function addErrorMessage($formGroup, message) {
  $formGroup.addClass('has-error');
  $formGroup.find('.form-input-error').text(message);
}

function deleteErrorMessage($formGroup) {
  $formGroup.removeClass('has-error');
}

function getAppsumoCode() {
  const pathParam = '/appsumo/';
  return window.location.href.indexOf(pathParam) === -1 ? null :
  window.location.href.substring(window.location.href.indexOf(pathParam) + pathParam.length);
}

function validatePasswordField(target) {
  var element = $(target).closest('.form-group');
  var isValid = true;
  const passwordStrengthMetrics = zxcvbn(target.value);

  $('.password-strength').addClass('hidden');
  const lengthCheck = isCorrectLength(target.value);
  const symbolCheck = hasSpecialCharacter(target.value);
  $('.password-guide .length-check')[lengthCheck ? 'removeClass' : 'addClass' ]('not');
  $('.password-guide .symbol-check')[symbolCheck ? 'removeClass' : 'addClass' ]('not');
  if (lengthCheck && symbolCheck) {
    if (passwordStrengthMetrics.score === 3) {
      $('#valid-ok-password').removeClass('hidden');
    } else if (passwordStrengthMetrics.score === 4) {
      $('#valid-strong-password').removeClass('hidden');
    } else {
      $('#valid-weak-password').removeClass('hidden');
    }
  } else {
    isValid = false;
  }

  $('#submit-btn').attr('disabled', !isValid);
  return isValid;
}

function browserCheck() {
  if (!isIE11) return;
  UiNotification.new('This browser is not supported. For the best experience, use Chrome or Firefox', {
    timeout: -1
  });
}

function initSignUpPage(officeReady) {
  selectedPlanId = getQueryParam('planId');
  if (selectedPlanId) {
    BrowserStorage.set('planId', selectedPlanId);
  }
  inviteCode = getQueryParam('code');
  appsumoCode = getAppsumoCode();
  const email = getQueryParam('email');

  $passwordInput[0].oninvalid = function(event) {
    event.target.setCustomValidity('Must contain at least one symbol (!@#$%^&*=) and at least 8 characters');
  };
  if(email) {
    $emailInput
    .val(email)
    .attr('disabled', true);
  }
  if (officeReady) {
    env = 'ppt';
  } else {
    perpetualLogin();
  }
  setAuthorizationParameters('self', 'signup', env);
  $('input[name="accountName"]').focus();
  browserCheck();
  $('#create-user-form').submit(function(event) {
    $signUpSubmitBtn.button('loading');
    event.preventDefault();
    if (!checkValidity()) {
      $signUpSubmitBtn.button('reset');
      return;
    }
    // Set identity early
    grecaptcha.ready(function() {
      grecaptcha.execute(grecaptchaClientId, {
        action: 'signup'
      })
      .then(function(token) {
        requestCreateUser($(event.target), token);
      });
    });
  });

  $('#facebook-btn').on('click', function(e) {
    e.preventDefault();
    inviteCode && BrowserStorage.set('inviteCode', inviteCode);
    appsumoCode && BrowserStorage.set('appsumoCode', appsumoCode);
    if (env === 'ppt') {
      Authentication.facebookAuth(true);
    } else {
      setAuthorizationParameters('facebook', 'signup', env);
      window.location.href = socialAuthLinks.facebook;
    }
  });

  $('#google-btn').on('click', function(e) {
    e.preventDefault();
    inviteCode && BrowserStorage.set('inviteCode', inviteCode);
    appsumoCode && BrowserStorage.set('appsumoCode', appsumoCode);
    if (env === 'ppt') {
      Authentication.googleAuth(true);
    } else {
      setAuthorizationParameters('google', 'signup', env);
      window.location.href = socialAuthLinks.google;
    }
  });

  $('#microsoft-btn').on('click', function(e) {
    e.preventDefault();
    inviteCode && BrowserStorage.set('inviteCode', inviteCode);
    appsumoCode && BrowserStorage.set('appsumoCode', appsumoCode);
    if (env === 'ppt') {
      Authentication.microsoftAuth(true);
    } else {
      setAuthorizationParameters('microsoft', 'signup', env);
      window.location.href = socialAuthLinks.microsoft;
    }
  });

  $('.login-button').on('click', function(e) {
    e.preventDefault();
    if (env === 'ppt') {
      window.location.href = basePath + 'api/v1/ppt/authorization';
    } else {
      window.location.href = '/auth/login';
    }
  });

  $('#Akqtp').on('keyup', function(e) {
    var target = e.target;
    $passwordInput[0].setCustomValidity('');
    if (validatePasswordField(target)) {
      $('.password-guide').removeClass('visible');
    } else {
      $('.password-guide').addClass('visible');
    }
  });
}

function hasSpecialCharacter(password) {
  return /[~`!#@$%\^&*+=\-\[\]\\';,/{}|\\":<>\?]/g.test(password);
}

function isCorrectLength(password) {
  return password.length >= 8 && password.length <= 72;
}

function requestCreateUser($form, recaptchaToken) {
  var group = window.location.host.split('.')[0].substring(0,4);
  $.ajax({
    url: basePath + 'api/v1/registration/createUser',
    data: JSON.stringify({
      name: $form.find('[name=accountName]').val(),
      email: $form.find('[name=email]').val(),
      password: $form.find('[name=password]').val(),
      extra: {
        recaptchaToken: recaptchaToken
      },
      inviteCode: inviteCode,
      appsumoCode: appsumoCode,
      group: undefined
    }),
    dataType: "json",
    contentType: "application/json; charset=utf-8",
    success: function(data) {
      if (data && data.token) {
        BrowserStorage.set('token', data.token);
      }
      dataLayer.push({
        event: 'signup',
        authProvider: 'email'
      });
      onSignIn(data, group);
    },
    error: function(err) {
      console.log('some error here', err);
      $signUpSubmitBtn.button('reset');
      if (err.status === 409) {
        addErrorMessage($formGroup, 'This email is taken');
      }

      if ((err.responseJSON || {}).id === 'API_VALIDATION_FAILED') {
        addErrorMessage($formGroup, 'Invalid email format');
      }

      if (err.status === 400) {
        addErrorMessage($('input[name="password"]').closest('.form-group'), err.responseText);
      }
    },
    type: 'POST'
  });
}

function onSignIn(userInfo, group) {
  if (reRouting) return;
  reRouting = true;

  if (env === 'ppt') {
    Authentication.emailSignIn(userInfo);
    AddIn.next(urls.mainPage);
  } else if (group === 'chat') {
    window.location.href = '/home';
  } else {
    window.location.href = urls.homePage;
  }
}

function checkAuthorization(cb) {
  var token = BrowserStorage.get('token');
  $.ajax({
    url: urls.authCheck,
    type: 'GET',
    contentType: 'application/json',
    headers: {
      "Authorization": 'bearer ' + token
    },
    success: function(response) {
      cb(null, response);
    },
    error: function(err) {
      cb(err);
    }
  });
}

function attemptLogin(errCb) {
  checkAuthorization(function(err, data) {
    if (err) {
      return errCb && errCb(err);
    }
    onSignIn(data);
  });
}

function perpetualLogin() {
  attemptLogin(function(err) {
    setTimeout(perpetualLogin, 2500);
  });
}

function setAuthorizationParameters(provider, type, origin) {
  BrowserStorage.set('provider', provider);
  BrowserStorage.set('type', type);
  BrowserStorage.set('origin', origin);
}

function checkValidity() {
  $('.form-group').removeClass('has-error');
  var isValid = validatePasswordField($('#Akqtp')[0]);

  // user name validity
  if (!$('input[name="accountName"]').val()) {
    addErrorMessage($('input[name="accountName"]').closest('.form-group'), 'This field is required');
    isValid = false;
  }

  //check email validity
  if (!$emailInput.val()) {
    addErrorMessage($formGroup, 'This field is required');
    isValid = false;
  }
  return isValid;
}

// check if the input fields are prefield
(function() {
  if ($("[name=accountName]").val()) {
    $("[name=accountName]").siblings('label').addClass('active');
  }
  if ($("[name=email]").val()) {
    $("[name=email]").siblings('label').addClass('active');
  }
})();
