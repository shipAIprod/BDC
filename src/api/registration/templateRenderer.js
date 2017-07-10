
let renderSignUpTemplate = (req, res) => {
  res.render('registration/signup', {
    // pollInfo: 'some data',
  });
};

let renderPlansPage = (req, res) => {
  console.log('in rendering function');
  res.render('registration/signup-plans', {
  });
};

let renderPaymentPage = (req, res) => {
  res.render('registration/signup-payment', {
  });
};

let renderSuccessPage = (req, res) => {
  res.render('registration/signup-success', {
  });
};

let renderOnBoardingPage = (req, res) => {
  res.render('registration/signup-onboarding', {
  });
};

export default {
  renderSignUpTemplate,
  renderPlansPage,
  renderPaymentPage,
  renderSuccessPage,
  renderOnBoardingPage,
}

