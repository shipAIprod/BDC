'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

	queryInterface.bulkInsert('assets',
        [
          {uri : '/add97a654388084c7a473d7a20ca323657d7831c03d966.41886503.jpg', type: 'background', label: 'Generic Light'},
          {uri : '/06bb61d310a82135b77828e193018b5657d7837be165f3.11169676.jpg', type: 'background', label: 'Politics White House'},
          {uri : '/0beb5117d4b3ec427c65c2197ea6896c57d7834575b222.35783529.jpg', type: 'background', label: 'Politics Squares'},
          {uri : '/a53a8dcc628c8626af5be143af249e0257d7839eb263c2.01988519.jpg', type: 'background', label: 'Sports Light'},
          {uri : '/32331df20d3a66f27a3c0e066ff0528b57d783b3869bf2.53596009.jpg', type: 'background', label: 'Sports Dark'},
          {uri : '/c9bf4f26ca65883fa9a4e848ff4c127d57d873d8c24a15.73717255.jpg', type: 'background', label: 'Generic Grid Light'},
          {uri : '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg', type: 'background', label: 'Generic Waves'},
          {uri : '/06d2b5781dd2ca45827ddb72179499a857d87467afea67.76777328.jpg', type: 'background', label: 'Generic Bubbles'},
          {uri : '/ff0b0338fd2d69988bb220da51242e3757d8dbcd484e08.53802273.jpg', type: 'background', label: 'American Flag Light'},
          {uri : '/1f50c872d990581ba1f1fa892fb25dfd581004776629d1.84493745.png', type: 'background', label: 'American Flag Dark'},
          {uri : '/21b81cc97bcc85d53d9d662c48c28c83581004d8774799.85953842.jpg', type: 'background', label: 'Blue NBC'},
          {uri : '/d85944975aff1890d1c6e6abd829225358c0be257f10e3.59470674.jpg', type: 'background', label: 'Hearst General'},
          {uri : '/60f7b2969aa4bbc8c8b6caf13e50381158f7e32098d3f3.67961280.jpg', type: 'background', label: 'Red Aurora'},
          {uri : '/eafcb99dba88d2627807e51dd9d810df59491943569de7.68191425.png', type: 'background', label: 'Parchment'},
          {uri : '/5e9b11322a44ce694947e379489d775959499c9860d0f8.70112452.png', type: 'background', label: 'Dark Blue'},
          {uri : '/HTV_HCF_bckgrnd.jpg', type: 'background', label: 'High School Football'}
        ]);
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
