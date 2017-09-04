'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.bulkInsert('payment_logs',
      [
      {userId : 9  , planId: 2, customerId: 'cus_BAU8j4zUZrCQ2W', chargeId: 'ch_1Ao9AHHAs1smfjbvVatwPsCT', amount: 7.20, cardId: 'card_1Ao9ABHAs1smfjbvsOAF1hqh', brand: 'Visa debit card', last4: '0562', fingerprint: 'lNrqj3ZMxyb6LLM5 ', expMonth: 8, expYear: 2019, createdAt: '2017/08/07 4:12',updatedAt: new Date()},
      {userId : 192,  planId: 3, customerId: 'cus_B5hMjPuABoDx8s', chargeId: 'ch_1AjVy9HAs1smfjbvPupp7W6S', amount: 5.80 , cardId: 'card_1AjVy4HAs1smfjbvfpIIbcO2', brand: 'Visa credit card', last4: '0563', fingerprint: 'lNrqj3ZMxyb6LLM6 ', expMonth: 9, expYear: 2018, createdAt: '2017/08/08 4:12',updatedAt: new Date()},
      {userId : 198,  planId: 3, customerId: 'cus_B7vKGnXt9VeHl3', chargeId: 'ch_1AlfU7HAs1smfjbv83iP3V0y', amount: 29.00, cardId: 'card_1AlfU3HAs1smfjbvPm2v0vtb', brand: 'MasterCard credit card', last4: '0564', fingerprint: 'lNrqj3ZMxyb6LLM7 ', expMonth: 3, expYear: 2019, createdAt: '2017/08/09 4:12',updatedAt: new Date()},
      {userId : 200,  planId: 2, customerId: 'cus_AUhERbgCSuZeKN', chargeId: '', amount: 0, cardId: '', brand: '', last4: '0565', fingerprint: 'lNrqj3ZMxyb6LLM8 ', expMonth:  0, expYear: 0   , createdAt: '2017/08/10 4:12',updatedAt: new Date()},
      {userId : 205,  planId: 3, customerId: 'cus_B5kH6Pak0dOqMj', chargeId: 'ch_1AjYnPHAs1smfjbvexydyn9b', amount: 23.20, cardId: 'card_1AjYnKHAs1smfjbvSCPlwOdw', brand: 'Visa credit card', last4: '0566', fingerprint: 'lNrqj3ZMxyb6LLM9 ', expMonth: 9, expYear: 2018, createdAt: '2017/08/11 4:12',updatedAt: new Date()},
      {userId : 206,  planId: 3, customerId: 'cus_B5kShJz8orw7yV', chargeId: 'ch_1AjYxdHAs1smfjbvPchA9jGf', amount: 23.20, cardId: 'card_1AjYxYHAs1smfjbvJuYn9V2H', brand: 'MasterCard credit card', last4: '0567', fingerprint: 'lNrqj3ZMxyb6LLM10', expMonth: 2, expYear: 2019, createdAt: '2017/08/12 4:12',updatedAt: new Date()},
      {userId : 209,  planId: 4, customerId: 'cus_B5mGWQWsitrlG2', chargeId: 'ch_1AjahfHAs1smfjbvJ9fohLcA', amount: 79.00, cardId: 'card_1AjahbHAs1smfjbvgquVNl5Y', brand: 'Visa credit card', last4: '0568', fingerprint: 'lNrqj3ZMxyb6LLM11', expMonth: 9, expYear: 2018, createdAt: '2017/08/13 4:12',updatedAt: new Date()},
      {userId : 211,  planId: 2, customerId: 'cus_B64Cih9NyroPoh', chargeId: 'ch_1Ajs4MHAs1smfjbvM64Ziv0A', amount: 9.00 , cardId: 'card_1Ajs4GHAs1smfjbvjbBXJYGI', brand: 'American Express credit card', last4: '0569', fingerprint: 'lNrqj3ZMxyb6LLM12', expMonth: 6, expYear: 2019, createdAt: '2017/08/14 4:12',updatedAt: new Date()},
      {userId : 216,  planId: 4, customerId: 'cus_B61XmQpeNpsUu5', chargeId: 'ch_1AjpUBHAs1smfjbvYbsEGLFy', amount: 79.00, cardId: 'card_1AjpU6HAs1smfjbvYTfuTwvW', brand: 'Visa credit card', last4: '0570', fingerprint: 'lNrqj3ZMxyb6LLM13', expMonth: 9, expYear: 2018, createdAt: '2017/08/15 4:12',updatedAt: new Date()},
      {userId : 221,  planId: 2, customerId: 'cus_B64neRdLrkyb5m', chargeId: 'ch_1AjsdRHAs1smfjbv98has1pD', amount: 9.00 , cardId: 'card_1AjsdNHAs1smfjbvsCu25PL8', brand: 'American Express credit card', last4: '0571', fingerprint: 'lNrqj3ZMxyb6LLM14', expMonth: 6, expYear: 2019, createdAt: '2017/08/16 4:12',updatedAt: new Date()},
      {userId : 222, planId: 4, customerId: 'cus_B6AiWZCaZKhopO', chargeId: 'ch_1AjyMzHAs1smfjbvaAYs1ahh', amount: 79.00 , cardId: 'card_1AjyMuHAs1smfjbvXI2KAzA6', brand: 'Visa credit card', last4: '0572', fingerprint: 'lNrqj3ZMxyb6LLM15', expMonth: 8, expYear: 2018, createdAt: '2017/08/17 4:12',updatedAt: new Date()},
      {userId : 240,  planId: 3, customerId: 'cus_B6oRrmoTxvLzml', chargeId: 'ch_1AkaoHHAs1smfjbvL5izripE', amount: 29.00, cardId: 'card_1AkaoDHAs1smfjbvJJacF9sP', brand: 'Visa credit card', last4: '0573', fingerprint: 'lNrqj3ZMxyb6LLM16', expMonth: 9, expYear: 2018, createdAt: '2017/08/18 4:12',updatedAt: new Date()},
      {userId : 243,  planId: 3, customerId: 'cus_B70hsmLZpt56of', chargeId: 'ch_1AkmgaHAs1smfjbvFxiql9vj', amount: 29.00, cardId: 'card_1AkmgVHAs1smfjbvaRsOQipZ', brand: 'Visa credit card', last4: '0574', fingerprint: 'lNrqj3ZMxyb6LLM17', expMonth: 8, expYear: 2019, createdAt: '2017/08/19 4:12',updatedAt: new Date()},
      {userId : 245, planId: 2, customerId: 'cus_B9RjMoFd6Tha6j', chargeId: 'ch_1An8pjHAs1smfjbvp3SvruBb', amount: 7.20  , cardId: 'card_1An8peHAs1smfjbvmRzzq6Bx', brand: 'Discover credit card        ', last4: '0575', fingerprint: 'lNrqj3ZMxyb6LLM18', expMonth: 9, expYear: 2021, createdAt: '2017/08/20 4:12',updatedAt: new Date()},
      {userId : 274, planId: 3, customerId: 'cus_B8rvgGOzURXNUo', chargeId: 'ch_1AmaBnHAs1smfjbvoK642UTc', amount: 29.00 , cardId: 'card_1AmaBiHAs1smfjbvFuusPUVB', brand: 'Visa credit card', last4: '0576', fingerprint: 'lNrqj3ZMxyb6LLM19', expMonth: 4, expYear: 2020, createdAt: '2017/08/21 4:12',updatedAt: new Date()},
      {userId : 281, planId: 2, customerId: 'cus_B9AslENoyhqlXl', chargeId: 'ch_1AmsWYHAs1smfjbvITD39Jtu', amount: 9.00  , cardId: 'card_1AmsWUHAs1smfjbvhTjxuQXw', brand: 'Visa credit card', last4: '0577', fingerprint: 'lNrqj3ZMxyb6LLM20', expMonth: 5, expYear: 2021, createdAt: '2017/08/22 4:12',updatedAt: new Date()},
      {userId : 285, planId: 3, customerId: 'cus_B9Tg5fiyKdqGEO', chargeId: 'ch_1AnAjPHAs1smfjbv9kLfPiQh', amount: 29.00 , cardId: 'card_1AnAjLHAs1smfjbvimbOvgxr', brand: 'Visa credit card', last4: '0578', fingerprint: 'lNrqj3ZMxyb6LLM21', expMonth: 1, expYear: 2019, createdAt: '2017/08/23 4:12',updatedAt: new Date()},
      {userId : 306, planId: 3, customerId: 'cus_BAkJaRxDFXUKon', chargeId: 'ch_1AoOojHAs1smfjbvYDwdgagX', amount: 29.00 , cardId: 'card_1AoOofHAs1smfjbvm6dFQl2Q', brand: 'MasterCard credit card      ', last4: '0579', fingerprint: 'lNrqj3ZMxyb6LLM22', expMonth: 5, expYear: 2020, createdAt: '2017/08/24 4:12',updatedAt: new Date()},
      {userId : 307, planId: 2, customerId: 'cus_BCd7EGr0M3C99G', chargeId: 'ch_1AqDrfHAs1smfjbvq38Us7kY', amount: 9.00  , cardId: 'card_1AqDraHAs1smfjbvN6pCJYlT', brand: 'Visa credit card', last4: '0580', fingerprint: 'lNrqj3ZMxyb6LLM23', expMonth: 9, expYear: 2018, createdAt: '2017/08/25 4:12',updatedAt: new Date()},
      {userId : 311, planId: 4, customerId: 'cus_BAyj7IQ7E8AlIf', chargeId: 'ch_1AocmTHAs1smfjbvaQffk1ry', amount: 79.00 , cardId: 'card_1AocmPHAs1smfjbvaE5GHs9S', brand: 'Visa debit card', last4: '0581', fingerprint: 'lNrqj3ZMxyb6LLM24', expMonth: 3, expYear: 2021, createdAt: '2017/08/26 4:12',updatedAt: new Date()},
      {userId : 347, planId: 4, customerId: 'cus_BBfEkniBGXhddF', chargeId: 'ch_1ApHtvHAs1smfjbvRInMYbng', amount: 79.00 , cardId: 'card_1ApHtqHAs1smfjbvhpICrfz4', brand: 'MasterCard credit card', last4: '0582', fingerprint: 'lNrqj3ZMxyb6LLM25', expMonth: 5, expYear: 2019, createdAt: '2017/08/27 4:12',updatedAt: new Date()},
      {userId : 352, planId: 4, customerId: 'cus_BBkCrjzvup2lpx', chargeId: 'ch_1ApMiFHAs1smfjbvOgq1X6VS', amount: 59.25 , cardId: 'card_1ApMiAHAs1smfjbvZZqF2ryD', brand: 'MasterCard credit card', last4: '0583', fingerprint: 'lNrqj3ZMxyb6LLM26', expMonth: 1, expYear: 2020, createdAt: '2017/08/28 4:12',updatedAt: new Date()},
      {userId : 362, planId: 5, customerId: 'cus_BCnQwdejmYMApW', chargeId: 'ch_1AqNpdHAs1smfjbvaJiPXYLo', amount: 199.00, cardId: 'card_1AqNpYHAs1smfjbvx6lONk7W', brand: 'Visa credit card', last4: '0584', fingerprint: 'lNrqj3ZMxyb6LLM27', expMonth: 9, expYear: 2018, createdAt: '2017/08/29 4:12',updatedAt: new Date()},
      {userId : 363, planId: 3, customerId: 'cus_BCnULAC4t8sRaK', chargeId: 'ch_1AqNtUHAs1smfjbvTr3hFO6j', amount: 29.00 , cardId: 'card_1AqNtPHAs1smfjbv2hgnbz7v', brand: 'Visa credit card', last4: '0585', fingerprint: 'lNrqj3ZMxyb6LLM28', expMonth: 9, expYear: 2018, createdAt: '2017/08/30 4:12',updatedAt: new Date()},
      {userId : 403, planId: 3, customerId: 'cus_BEeIoE9X4tShCX', chargeId: 'ch_1AsB02HAs1smfjbvyYtF9rjw', amount: 29.00 , cardId: 'card_1AsAzxHAs1smfjbvwXJfOT6L', brand: 'MasterCard credit card', last4: '4094', fingerprint: 'e5Jo5x7M5oXd5TOe', expMonth: 12, expYear: 2019, createdAt: '2017/08/30 4:12',updatedAt: new Date()},
      {userId : 405, planId: 4, customerId: 'cus_BEhLmib27Gunnq', chargeId: 'ch_1AsDx4HAs1smfjbvRYxTfl8p', amount: 79.00 , cardId: 'card_1AsDx0HAs1smfjbvDm8NZlu9', brand: 'MasterCard credit card', last4: '7185', fingerprint: 'ruV7tEB9DAzW1sGE', expMonth: 11, expYear: 2020, createdAt: '2017/08/30 4:12',updatedAt: new Date()},
      ]
    );
    /*
      Add altering commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.createTable('users', { id: Sequelize.INTEGER });
    */
  },

  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
