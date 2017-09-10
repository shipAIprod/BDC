var isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

function backgroundUpdate() {
  var backgroundBasePath = 'https://s3.amazonaws.com/ballot-web-backgrounds';
  if(!pollInfo || !pollInfo.poll_setting) return;
  switch(pollInfo.poll_setting.WEBBackgroundName) {
    case 'Generic Grid Dark':
    $('.bg').css({'background-image': 'url(' + backgroundBasePath + '/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg)'});
    break;
    case 'Generic Light':
    $('.bg').css({'background-image': 'url(' + backgroundBasePath + '/add97a654388084c7a473d7a20ca323657d7831c03d966.41886503.jpg)'});
    break;
    case 'Generic Grid Light':
    $('.bg').css({'background-image': 'url(' + backgroundBasePath + '/c9bf4f26ca65883fa9a4e848ff4c127d57d873d8c24a15.73717255.jpg)'});
    break;
    case 'Generic Waves':
    $('.bg').css({'background-image': 'url(' + backgroundBasePath + '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg)'});
    break;
    case 'Generic Bubbles':
    $('.bg').css({'background-image': 'url(' + backgroundBasePath + '/06d2b5781dd2ca45827ddb72179499a857d87467afea67.76777328.jpg)'});
    break;
    default:
    $('.bg').css({'background-image': 'url(' + backgroundBasePath + '/9f82113b31d8f431b9dc3c7f6e177fa557d782b65a39d2.57211847.jpg)'});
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
