let handler;
let selectedPlanId;
let userEmail;
let selectedCoupon;
let token;
let percentOff = 0;
let amountOff = 0;
let selectedPlan;
let currentPage;

function initPayment () {
  selectedPlanId = getQueryParam('planId');
  token = localStorage.getItem('token');
  if (!token) {
    return location.href = basePath + 'api/v1/registration/signup';
  }
  const urlArray = window.location.href.split('upgrade');
  if (urlArray.length > 1) {
    currentPage = 'upgrade';
  } else {
    currentPage = 'payment';
  }

  getUserByToken(token, function (user) {
    userEmail = user.email;
  });

  initPlansData(allPlans);
  definePaymentHandler();
  initPaymentButton();
};

function getFinalAmount (amount) {
  if (percentOff) {
    amount -= (amount * percentOff) / 100;
  } else if (amountOff) {
    amount -= amountOff;
  }
  amount = amount < 0 ? 0 : amount;
  return +amount.toFixed(2);
};

function initPaymentButton () {
  $('#doPayment').on('click', function (event) {
    event.preventDefault();
    if (selectedPlan.price) {
      let amount = getFinalAmount(selectedPlan.price)*100;
      if (amount > 0) {
        handler.open({
          email: userEmail,
          amount: amount,
          allowRememberMe: false,
        });
      } else {
        updateUserData({});
      }
    } else {
      updateUserData({});
      // window.location.href = basePath + 'api/v1/registration/signup-success';
    }
  });
};

function initPlansData (plans) {
  if (plans && plans.length && plans instanceof Array) {
    let $samplePlan = $('.sample-plan'),
      $item,
      $parent = $('.plans-parent');
    $parent.html('');
    let planCount = 0;
    plans.forEach(function(plan) {
      if (plan.name === 'Free'  && currentPage === 'upgrade') return;
      if (plan.name === 'Conference Plus') return;
      if (selectedPlanId && plan.id == selectedPlanId) {
        selectedPlan = plan;
      } else if (!selectedPlanId && plan.price === 0) {
        selectedPlan = plan;
      }

      $item = $samplePlan.clone();
      $item.find('.select-plan').attr('data-plan-id', plan.id);
      $item.find('.plan-name').text(plan.name);


      $item.find('.plan-response-amount').text(plan.plan_limits[0].value);
      if (plan.price === null) {
        $item.find('.amount').text('Contact Us');
      } else {
        $item.find('.plan-price').text(plan.price);
      }
      $item.removeClass('hide');
      $item.removeClass('sample-plan');

      if (plan.plan_features && plan.plan_features.length) {
        let $li;
        for (let i = 0; i < plan.plan_features.length; i++) {
          $li = $('<li>');
          $li.text(plan.plan_features[i].feature.displayName);
          $li.addClass(plan.plan_features[i].isEnabled ? 'list-planfeats__in' : 'list-planfeats__out');
          $item.find('.list-planfeats').append($li);
        }
      }
      planCount++;
      $item.appendTo($parent);
    });
    $('#planCount').text(planCount);
    $('.select-plan').click(function (event) {
      const planId = event.target.dataset.planId;
      if (currentPage === 'upgrade') {
        location.href = basePath + 'api/v1/registration/upgrade?planId=' + planId;
      } else {
        location.href = basePath + 'api/v1/registration/signup-payment?planId=' + planId;
      }
    });
    selectedPlanId = selectedPlan.id;
    initSelectedPlan(selectedPlan);
  }
}

function initSelectedPlan (selectedPlan) {
  if (selectedPlan && selectedPlan.name) {
    // selectedPlanId = selectedPlan.id;
    $('#plan-name').text(selectedPlan.name);
    if (selectedPlan.price === null) {
      $('.selected-plan .amount').text('Contact Us');
    } else {
      $('#selected-plan-price').text(selectedPlan.price);
    }
    $('.selected-plan .list-planfeats__val').text(selectedPlan.plan_limits[0].value);
    if (selectedPlan.price === 0) {
      $('#doPayment').text('Continue');
    }
    if (selectedPlan.plan_features && selectedPlan.plan_features.length) {
      let $li;
      for (let i = 0; i < selectedPlan.plan_features.length; i++) {
        $li = $('<li>');
        $li.text(selectedPlan.plan_features[i].feature.displayName);
        $li.addClass(selectedPlan.plan_features[i].isEnabled ? 'list-planfeats__in' : 'list-planfeats__out');
        $('.selected-plan .list-planfeats').append($li);
      }
    }
    $('.selected-plan .amount').removeClass('hide');
  }
}

function updateUserData (paymentData) {
  const data = {
    paymentData: paymentData  ,
    planId: selectedPlanId,
    coupon: selectedCoupon,
  };
  $.ajax({
    url: basePath + 'api/v1/registration/changePlan',
    data: JSON.stringify(data),
    headers: {
      Authorization: 'Bearer ' + token,
    },
    dataType: 'json',
    contentType: 'application/json; charset=utf-8',
    success: function (data) {
      if (currentPage === 'upgrade') {
        window.location.href = basePath + '../';
      } else if (selectedPlan.price) {
        window.location.href = basePath + 'api/v1/registration/purchase-success';
      } else {
        window.location.href = basePath + 'api/v1/registration/signup-success';
      }
    },
    error: function (error) {
      console.log(error);
    },
    type: 'PUT',
  });
}

function definePaymentHandler () {
  handler = StripeCheckout.configure({
    key: StripeKey,
    name: 'Swift By ExciteM',
    token: function (paymentData) {
      console.log(paymentData);
      updateUserData(paymentData);
    },
  });
}

function checkCoupon () {
  if (selectedCoupon) {
    $.ajax({
      url: basePath + 'api/v1/registration/check-coupon',
      data: {
        coupon: selectedCoupon,
      },
      headers: {
        Authorization: 'Bearer ' + token,
      },
      dataType: 'json',
      contentType: 'application/json; charset=utf-8',
      success: function (data) {
        if (data && (data.percent_off || data.amount_off)) {
          percentOff = data.percent_off;
          amountOff = data.amount_off/100;
          $('.promo-code-status').text('Your promo code was successfully applied').addClass('text-success');
          let amount = getFinalAmount(selectedPlan.price);
          $('#selected-plan-price').text(amount);
        } else {
          $('.promo-code-status').text('Your promo code is not valid').addClass('text-danger');
          percentOff = 0;
          amountOff = 0;
        }
      },
      error: function () {
        percentOff = 0;
        amountOff = 0;
      },
      type: 'GET',
    });
  }
}

$('#submit-coupon-data').on('click', function(event) {
  selectedCoupon = $('#promo-code').val();
  if (!selectedCoupon) {
    percentOff = 0;
    amountOff = 0;
  } else {
    checkCoupon();
  }
});
