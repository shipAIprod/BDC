let handler;
let planId;
let price;
const initPlans = () => {
  $.get('/registration/plans', data => {
    console.log(data);
  });
};

const initPayment = () => {
  planId = 2;
  price = 200;
  handler = StripeCheckout.configure({
    key: 'pk_test_x92KXQbyZ2QdschTVW8h3NAo',
    name: 'ExciteMTV Swift',
    token: function(paymentData) {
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

