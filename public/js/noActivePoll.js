// No Active Poll page
let noActivePoll;
var backgrounds = [
        {'name': 'chocolate', 'author': 'Paul Salentiny'},
        {'name': 'geometry', 'author': 'Divya Manian'},
        {'name': 'metal', 'author': 'Atle Mo (design), Lea Verou (code)'},
        {'name': 'plead', 'author': 'Marta Armada'},
        {'name': 'honeyComb', 'author': 'Paul Salentiny'},
        {'name': 'tableCloth', 'author': 'Lea Verou'},
        {'name': 'default', 'author': ''},
    ],
    dynamicBackgrounds = false,
    selected = -1;

function initNoActivePoll() {
    // append the template for the no active poll
    $('body').append($('<div class="noActivePoll ' + backgrounds[selected].name + '"><span class="stayTuned">' + ( $('.templates .no-active-poll').val() || "Please Stay Tuned ...") + '</span><span class="author">' + backgrounds[selected].author + '</span></div>'));
}

function getNewBackground() {
    if(dynamicBackgrounds) {
        selected = Math.floor(Math.random() * (backgrounds.length - 1));
    } else {
        selected = 6;
    }
}

function showNoActivePoll() {
    if(noActivePoll) return;
    noActivePoll = true;
    showNoActiveScreen();
}

function showNoActiveScreen() {
    if(selected !== -1) {
        $('.noActivePoll').removeClass(backgrounds[selected].name);
    }
    getNewBackground();
    if(!$('.noActivePoll').length) {
        initNoActivePoll();
    } else {
        $('.noActivePoll').addClass(backgrounds[selected].name);
        $('.noActivePoll .author').text(backgrounds[selected].author);
    }
    $('.noActivePoll').animate({ 'bottom': '0%' }, 500, 'easeOutBounce');
}

function hideNoActiveScreen() {
    $('.noActivePoll').animate({ 'bottom': '120%' }, 500, 'easeInBack');
}

function hideNoActivePoll() {
    if(!noActivePoll) return;
    noActivePoll = false;
    hideNoActiveScreen();
}
