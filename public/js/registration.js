let handler;
let planId;
let price;
let selectedPlanId;
let userEmail;
const initPlans = () => {
  $.get(basePath + 'api/v1/registration/plans', data => {
    console.log(data);
  });

};

function getUserByToken (token ){
  $.ajax({
    url: basePath + 'api/v1/users/me',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success(data) {
      if (data && data.email) {
        userEmail = data.email;
      }
    }
  });
}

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
        console.log(data);
        if (data && data.token) {
          localStorage.setItem('token', data.token);
        }
        window.location.href = basePath + 'api/v1/registration/signup-payment' + (selectedPlanId ? '?planId=' + selectedPlanId : '');
      },
      type: 'POST'
    });
  })
};

const initPayment = () => {
  planId = 2;
  price = 200;
  selectedPlanId = getQueryParam('planId');
  const token = localStorage.getItem('token');
  if (!token) {
    return location.href = basePath + 'api/v1/registration/signup';
  }
  getUserByToken(token);


  handler = StripeCheckout.configure({
    key: 'pk_test_x92KXQbyZ2QdschTVW8h3NAo',
    name: 'Swift By ExciteM',
    token: paymentData => {
      console.log(paymentData);
//      $('input#stripeToken').val(token.id);
      let data = {
        paymentData,
        planId
      };
      $.ajax({
        url: basePath + 'api/v1/registration/changePlan',
        data: JSON.stringify(data),
        headers: {
          'Authorization': 'Bearer ' + token
        },
        dataType:"json",
        contentType: "application/json; charset=utf-8",
        success: (data) => {
          window.location.href = basePath + 'api/v1/registration/signup-success';
      },
        type: 'PUT'
      });
    }
  });
  if(selectedPlan && selectedPlan.name) {

    $('#plan-name').text(selectedPlan.name);
    if (selectedPlan.price === null) {
      // $('#selected-plan-price').text('Contact Us');
      $('.amount.selected-plan').text('Contact Us');
    } else {
      $('#selected-plan-price').text(selectedPlan.price);
    }
    $('.amount.selected-plan').removeClass('hide');
  }

  $.get(basePath + 'api/v1/registration/plan' + (selectedPlanId ? '?planId=' + selectedPlanId : '' ), data => {
    console.log(data);

  });


  $.get(basePath + 'api/v1/registration/plans', data => {
    console.log(data);
    if (data && data.length && data instanceof Array) {
      let $samplePlan = $('.samle-plan'), $item,
        $parent = $('.plans-parent');
      $parent.html('');
      data.forEach(plan => {
        $item = $samplePlan.clone();
        $item.find('.select-plan').attr('data-plan-id', plan.id);
        $item.find('.plan-name').text(plan.name);
        if (plan.price === null) {
          $item.find('.amount').text('Contact Us');
        } else {
          $item.find('.plan-price').text(plan.price);
        }
        $item.removeClass('hide');
        $item.removeClass('samle-plan');


        $item.appendTo($parent);
      });
      $('.select-plan').click(event => {
        let planId = event.target.dataset.planId;
        location.href = basePath + 'api/v1/registration/signup-payment?planId=' + planId;
      });
    }
  });



  initPaymentButton();
};

let initPaymentButton = () => {
  $("#doPayment").on('click', (event) => {
    event.preventDefault();
    if (selectedPlan.price) {
      handler.open({
        email: userEmail,
        amount: Math.round(selectedPlan.price * 100),
        allowRememberMe: false
      });
    } else {
      window.location.href = basePath + 'api/v1/registration/signup-success';
    }
    // console.log(event.target);
  })
};


const getQueryParam = (param) => {
  if (location.search && location.search.indexOf(param !== -1 )) {
    let searchArr = location.search.split(param + '=');
    if (searchArr && searchArr.length && searchArr[1]) {
      return searchArr[1];
    }
  }
};

