var isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

function backgroundUpdate() {
  var backgroundBasePath = 'https://s3.amazonaws.com/ballot-web-backgrounds';
  if (!pollInfo || !pollInfo.poll_setting) return;
  switch (pollInfo.poll_setting.WEBBackgroundName) {
    case 'Generic Grid Dark':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg)' });
      break;
    case 'White House':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/7f89d4dbd854fc2c625a89f4760bc2a859cf6a68006219.56126015.png)' });
      break;
    case 'Generic Light':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/add97a654388084c7a473d7a20ca323657d7831c03d966.41886503.jpg)' });
      break;
    case 'Generic Grid Light':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/c9bf4f26ca65883fa9a4e848ff4c127d57d873d8c24a15.73717255.jpg)' });
      break;
    case 'Generic Waves':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg)' });
      break;
    case 'Generic Bubbles':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/06d2b5781dd2ca45827ddb72179499a857d87467afea67.76777328.jpg)' });
      break;
    case 'Politics White House':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/06bb61d310a82135b77828e193018b5657d7837be165f3.11169676.jpg)' });
      break;
    case 'Politics Squares':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/0beb5117d4b3ec427c65c2197ea6896c57d7834575b222.35783529.jpg)' });
      break;
    case 'Sports Light':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/a53a8dcc628c8626af5be143af249e0257d7839eb263c2.01988519.jpg)' });
      break;
    case 'Sports Dark':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/32331df20d3a66f27a3c0e066ff0528b57d783b3869bf2.53596009.jpg)' });
      break;
    case 'American Flag Light':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/ff0b0338fd2d69988bb220da51242e3757d8dbcd484e08.53802273.jpg)' });
      break;
    case 'American Flag Dark':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/1f50c872d990581ba1f1fa892fb25dfd581004776629d1.84493745.png)' });
      break;
    case 'Blue NBC':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/21b81cc97bcc85d53d9d662c48c28c83581004d8774799.85953842.jpg)' });
      break;
    case 'Red Aurora':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/60f7b2969aa4bbc8c8b6caf13e50381158f7e32098d3f3.67961280.jpg)' });
      break;
    case 'Parchment':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/eafcb99dba88d2627807e51dd9d810df59491943569de7.68191425.png)' });
      break;
    case 'Dark Blue':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/5e9b11322a44ce694947e379489d775959499c9860d0f8.70112452.png)' });
      break;
    case 'High School Football':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/HTV_HCF_bckgrnd.jpg)' });
      break;
    case 'Big Game':
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/362533d78b7e04121aaad5537395b42b599f4329ca5fe7.98159729.jpg)' });
      break;
    default:
      $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + '/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg)' });
      break;
  }
}

/*function generalInit() {
    if(!pollInfo.length) return;
    if(!isNaN(parseInt(pollInfo[0].widgetCaptcha)) && parseInt(pollInfo[0].widgetCaptcha) === 0) {
        $('#captcha').remove();
    }
}

$(document).ready(function() {
    generalInit();
});*/
