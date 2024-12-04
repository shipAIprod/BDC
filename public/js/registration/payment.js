var handler;
var selectedPlanId;
var userEmail;
var selectedCoupon;
var token;
var percentOff = 0;
var amountOff = 0;
var selectedPlan;
var currentPage;
var recurring = 0;
var env = '';
var links = {
  localhost: {
    signup: 'http://localhost:9000/api/v1/registration/signup',
    pricing: 'http://localhost:3000/pricing.html',
    pricingEdu: 'http://localhost:3000/pricing-edu.html'
  },
  pollqa: {
    signup: 'https://engageqa.digitaljoy.media/s/api/v1/registration/signup',
    pricing: 'https://swiftqa.excitem.com/pricing.html',
    pricingEdu: 'https://swiftqa.excitem.com/pricing-edu.html'
  },
  poll: {
    signup: 'https://engage.digitaljoy.media/s/api/v1/registration/signup',
    pricing: 'https://swift.excitem.com/pricing.html',
    pricingEdu: 'https://swift.excitem.com/pricing-edu.html'
  }
};
var $samplePlan = $('.sample-plan');

function getUrlParameter(sParam) {
  var sPageURL = decodeURIComponent(window.location.search.substring(1)),
      sURLVariables = sPageURL.split('&'),
      sParameterName,
      i;

  for (i = 0; i < sURLVariables.length; i++) {
      sParameterName = sURLVariables[i].split('=');

      if (sParameterName[0] === sParam) {
          return sParameterName[1] === undefined ? true : sParameterName[1];
      }
  }
}

function initPayment () {
  selectedPlanId = getUrlParameter('planId');
  if(selectedPlanId) {
    selectedPlanId = selectedPlanId.split('r');
    if(selectedPlanId.length === 2) {
      recurring = 1;
    }
    selectedPlanId = selectedPlanId[0];
  }

  token = BrowserStorage.get('token');
  if (!token) {
    token = getUrlParameter('token');
  }
  if (!token) {
    return location.href = basePath + 'api/v1/registration/signup';
  } else {
    BrowserStorage.set('token', token);
  }

  if(recurring === 1) {
    $('.no-monthly').hide();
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

  for(var host in links) {
    if(window.location.hostname.indexOf(host) !== -1) {
      env = host;
      break;
    }
  }

  initPlansData(allPlans);
  definePaymentHandler();
  initPaymentButton();
  initListeners();
}

function initListeners() {
  $('.btn-changeplan').click(function(e) {
    e.preventDefault();
    if(selectedPlan.userStatus === 'edu') {
      window.location.href = links[env].pricingEdu;
    } else {
      window.location.href = links[env].pricing;
    }
  });
}

function getFinalAmount(amount, length) {
  var discountedPrice = amount;
  length = length || 'month';
  if(length === 'year') {
    discountedPrice *= 12;
  }
  if(percentOff) {
    discountedPrice *= (1 - (percentOff / 100));
  } else if(amountOff) {
    discountedPrice -= amountOff;
  }
  discountedPrice = (discountedPrice < 0) ? 0 : discountedPrice;
  if(length === 'year') {
    discountedPrice /= 12;
  }
  return +discountedPrice.toFixed(2);
}

function initPaymentButton () {
  $('#doPayment').on('click', function (event) {
    event.preventDefault();
    if (selectedPlan.price) {
      var amount = getFinalAmount(selectedPlan.price, selectedPlan.length) * 100;
      if (amount > 0 &&
          typeof handler === 'object' &&
          typeof handler.open === 'function') {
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
}

function initPlansData (plans) {
  if (plans && plans.length && plans instanceof Array) {
    processPlansList(plans);
    if(recurring === 1) {
      selectedPlan.price = selectedPlan.recurringPrice * 12;
    }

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

function processPlansList(plans) {
  var $item,
      $parent = $('.plans-parent'),
      planCount = 0;
  $parent.html('');

  plans.forEach(function(plan) {
    if (plan.name === 'Free' && currentPage === 'upgrade') return;
    if (plan.name === 'Conference Plus') return;
    if (selectedPlanId && plan.id == selectedPlanId) {
      selectedPlan = plan;
    } else if (!selectedPlanId && plan.price === 0) {
      selectedPlan = plan;
    }

    //$item = getPlanItem(plan);
    //$item.appendTo($parent);
    planCount++;
  });
  $('#planCount').text(planCount);
}

function getPlanItem(plan) {
  var $item = $samplePlan.clone();
  $item.addClass('plan-id-' + plan.id);
  $item.find('.select-plan').attr('data-plan-id', plan.id);
  $item.find('.plan-name').text(plan.name);
  $item.find('.plan-response-amount').text(plan.responses);
  if (plan.price === null) {
    $item.find('.amount').text('Contact Us');
  } else {
    $item.find('.plan-price').text(plan.price);
  }
  $item.removeClass('hide sample-plan');

  if (plan.features && plan.features.length) {
    var $li;
    for (var i = 0; i < plan.features.length; i++) {
      if(plan.features[i].extra) continue;
      $li = $('<li>');
      $li.text(plan.features[i].displayName);
      $li.addClass(plan.features[i].isEnabled ? 'list-planfeats__in' : 'list-planfeats__out');
      $item.find('.list-planfeats').append($li);
    }
  }
  return $item;
}

function initSelectedPlan (selectedPlan) {
  if (selectedPlan && selectedPlan.name) {
    $('#plan-name').text(selectedPlan.name);
    if(selectedPlan.length === 'year') {
      if(recurring === 1) {
        $('.plan-length').text('$' + selectedPlan.recurringPrice + '/month, billed annually');
      } else {
        $('.plan-length').text('one time, 12 months');
      }
    } else {
      if(recurring === 1) {
        $('.plan-length').text('$' + selectedPlan.recurringPrice + '/month');
      } else if (selectedPlan.price === 0) {
        $('.plan-length').text('30 days');
      } else {
        $('.plan-length').text('one time, 30 days');
      }
    }

    if (selectedPlan.price === null) {
      $('.selected-plan .amount').text('Contact Us');
    } else {
      $('#selected-plan-price').text(selectedPlan.price);
    }
    $('.selected-plan .list-planfeats__val').text((selectedPlan.length === 'year') ? 12 * selectedPlan.responses : selectedPlan.responses);
    if (selectedPlan.price === 0) {
      $('#doPayment').text('Continue');
      $('.add-promo-code').addClass('hidden');
    }
    if (selectedPlan.features && selectedPlan.features.length) {
      var $li;
      for (var i = 0; i < selectedPlan.features.length; i++) {
        if(selectedPlan.features[i].extra || !selectedPlan.features[i].isEnabled) continue;
        $li = $('<li>');
        $li.text(selectedPlan.features[i].displayName);
        $('.selected-plan .list-planfeats').append($li);
      }
    }
    $('.selected-plan .amount').removeClass('hide');
  }
}

function updateUserData (paymentData) {
  const data = {
    paymentData: paymentData,
    planId: selectedPlanId,
    coupon: selectedCoupon,
    recurring: recurring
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
      } else {
        // window.location.href = basePath + 'api/v1/registration/signup-onboarding';
        // window.location.href = '/poll/list';
        window.location.href = '/';
      }
    },
    error: function (data) {
      if(data.responseJSON && data.responseJSON.error) {
        new Noty({
          type: 'error',
          theme: 'relax',
          text: data.responseJSON.error,
          timeout: 7500
        }).show();
      }
    },
    type: 'PUT',
  });
}

function definePaymentHandler () {
  handler = StripeCheckout.configure({
    key: StripeKey,
    name: 'Digital Joy Engage',
    token: function (paymentData) {
      console.log(paymentData);
      updateUserData(paymentData);
    },
  });
}

function applyCouponToPlans () {
  var $item;
  allPlans.forEach(function(plan) {
    $item = $('.plans-parent .plan-id-' + plan.id);
    if (!plan.price) {
      $item.find('.old-price').addClass('hide');
      return;
    }

    var amount = getFinalAmount(plan.price, plan.length);
    $item.find('.old-price .plan-price').text(plan.price);
    $item.find('.amount .plan-price').text(amount);
  });
  $('.plans-parent').addClass('discounted');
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
          $('.promo-code-status').text('Your promo code was successfully applied').removeClass('text-danger').addClass('text-success');
          var amount = getFinalAmount(selectedPlan.price, selectedPlan.length);
          $('#selected-plan-price').text(amount);
          if(amount !== selectedPlan.price) {
            $('.amount .old-price').text('$' + selectedPlan.price).removeClass('hidden');
          } else {
            $('.amount .old-price').addClass('hidden');
          }
          applyCouponToPlans();
        } else {
          $('.promo-code-status').text('Your promo code is not valid').removeClass('text-success').addClass('text-danger');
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
