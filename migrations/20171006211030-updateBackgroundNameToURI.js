'use strict';

const records = [
      {name: 'Generic Grid Dark', uri: '/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg'},
      {name: 'White House', uri: '/7f89d4dbd854fc2c625a89f4760bc2a859cf6a68006219.56126015.png'},
      {name: 'Generic Light', uri: '/add97a654388084c7a473d7a20ca323657d7831c03d966.41886503.jpg'},
      {name: 'Generic Grid Light', uri: '/c9bf4f26ca65883fa9a4e848ff4c127d57d873d8c24a15.73717255.jpg'},
      {name: 'Generic Waves', uri: '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg'},
      {name: 'Generic Bubbles', uri: '/06d2b5781dd2ca45827ddb72179499a857d87467afea67.76777328.jpg'},
      {name: 'Politics White House', uri: '/06bb61d310a82135b77828e193018b5657d7837be165f3.11169676.jpg'},
      {name: 'Politics Squares', uri: '/0beb5117d4b3ec427c65c2197ea6896c57d7834575b222.35783529.jpg'},
      {name: 'Sports Light', uri: '/a53a8dcc628c8626af5be143af249e0257d7839eb263c2.01988519.jpg'},
      {name: 'Sports Dark', uri: '/32331df20d3a66f27a3c0e066ff0528b57d783b3869bf2.53596009.jpg'},
      {name: 'American Flag Light', uri: '/ff0b0338fd2d69988bb220da51242e3757d8dbcd484e08.53802273.jpg'},
      {name: 'American Flag Dark', uri: '/1f50c872d990581ba1f1fa892fb25dfd581004776629d1.84493745.png'},
      {name: 'Blue NBC', uri: '/21b81cc97bcc85d53d9d662c48c28c83581004d8774799.85953842.jpg'},
      {name: 'Red Aurora', uri: '/60f7b2969aa4bbc8c8b6caf13e50381158f7e32098d3f3.67961280.jpg'},
      {name: 'Parchment', uri: '/eafcb99dba88d2627807e51dd9d810df59491943569de7.68191425.png'},
      {name: 'Dark Blue', uri: '/5e9b11322a44ce694947e379489d775959499c9860d0f8.70112452.png'},
      {name: 'High School Football', uri: '/HTV_HCF_bckgrnd.jpg'},
      {name: 'Big Game', uri: '/362533d78b7e04121aaad5537395b42b599f4329ca5fe7.98159729.jpg'},
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE poll_settings
      SET WEBBackgroundURI = :uri
      WHERE WEBBackgroundURI = :name
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },
  down: function (queryInterface, Sequelize) {}
};
