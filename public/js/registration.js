let handler;
let planId;
let price;
let selectedPlanId;
const initPlans = () => {
  $.get('/registration/plans', data => {
    console.log(data);
  });

};


const initSignUpPage = () => {
  selectedPlanId = getQueryParam('planId');
  $('#create-user-form').submit(function(event) {
    event.preventDefault();
    $.ajax({
      url: '/registration/createUser',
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
        window.location.href = '/registration/signup-payment' + (selectedPlanId ? '?planId=' + selectedPlanId : '');
      },
      type: 'POST'
    });
  })
};

const initPayment = () => {
  planId = 2;
  price = 200;
  selectedPlanId = getQueryParam('planId');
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
        url: '/registration/changePlan',
        data: JSON.stringify(data),
        dataType:"json",
        contentType: "application/json; charset=utf-8",
        success: (data) => {
          window.location.href = '/registration/signup-success';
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

  $.get('/registration/plan' + (selectedPlanId ? '?planId=' + selectedPlanId : '' ), data => {
    console.log(data);

  });


  $.get('/registration/plans', data => {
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
        location.href = '?planId=' + planId;
      });
    }
  });



  initPaymentButton();
};

let initPaymentButton = () => {
  $("#doPayment").on('click', (event) => {
    handler.open({
      email: 'some@email.com',
      // name: 'ExciteM Alyve',
      // description: 'Excelent Plan',
      amount: Math.round(price * 100),
      allowRememberMe: false
    });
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

