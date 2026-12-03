console.log("CAP OUEST JS : fichier execute");

window.onCalendarInitialized = function() {

    console.log("CAP OUEST JS : onCalendarInitialized execute");

    scheduler.templates.quick_info_content = function(start, end, ev) {
        return "TEST CAP OUEST POPUP";
    };
};
