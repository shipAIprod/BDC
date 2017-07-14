let selectedPlanId;

const initSignUpPage = () => {
  selectedPlanId = getQueryParam('planId');
  $('#create-user-form').submit(function(event) {
    event.preventDefault();
    $.ajax({
      url: basePath + 'api/v1/registration/createUser',
      data: JSON.stringify({
        name: $(event.target).find('[name=accountName]').val(),
        email: $(event.target).find('[name=email]').val(),
        password: $(event.target).find('[name=password]').val(),
      }),
      dataType:"json",
      contentType: "application/json; charset=utf-8",
      success: (data) => {
        if (data && data.token) {
          localStorage.setItem('token', data.token);
        }
        window.location.href = basePath + 'api/v1/registration/signup-payment' + (selectedPlanId ? '?planId=' + selectedPlanId : '');
      },
      type: 'POST'
    });
  })
};
