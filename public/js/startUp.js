var isIE11 = !!window.MSInputMethodContext && !!document.documentMode;

function backgroundUpdate() {
  var backgroundBasePath = 'https://static.excitem.com';
  if (!pollInfo || !pollInfo.poll_setting) return;
  $('.bg').css({ 'background-image': 'url(' + backgroundBasePath + pollInfo.poll_setting.WEBBackgroundURI + ')' });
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
