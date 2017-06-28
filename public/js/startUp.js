
function backgroundUpdate() {
    if(pollInfo[0].background) {
        $('.bg').css({'background-image': 'url(' + pollInfo[0].background + ')'});
    } else {
        switch(pollInfo[0].activeHTMLWidgetType) {
            case 'general':
                $('.bg').css({'background-image': 'url(../img/bg-generic3.jpgg)'});
            break;
            case 'high5Game':
                $('.bg').css({'background-image': 'url(../img/high5-gameoftheweek.jpg)'});
            break;
            case 'high5Team':
                $('.bg').css({'background-image': 'url(../img/high5-gameoftheweek.jpg)'});
            break;
            case 'highSchoolFootball':
                $('.bg').css({'background-image': 'url(../img/high5-gameoftheweek.jpg)'});
            break;
            case 'nbc5-big-game-of-the-week':
                $('.bg').css({'background-image': 'url(../img/nbc5-GameOfWeek.jpg)'});
            break;
            case 'pepSchoolOfTheWeek':
                $('.bg').css({'background-image': 'url(../img/WTVTPepRallyBackground_edited-1.jpg)'});
            break;
            case 'sports':
                $('.bg').css({'background-image': 'url(../img/bg-sports.jpg)'});
            break;
            case 'election':
                $('.bg').css({'background-image': 'url(../img/bg-elections.jpg)'});
            break;
            case '2bars':
                $('.bg').css({'background-image': 'url(../img/bg-generic3.jpg)'});
            break;
        }
    }
}

function generalInit() {
    if(!pollInfo.length) return;
    if(!isNaN(parseInt(pollInfo[0].widgetCaptcha)) && parseInt(pollInfo[0].widgetCaptcha) === 0) {
        $('#captcha').remove();
    }
}

$(document).ready(function() {
    generalInit();
});