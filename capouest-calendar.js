(function () {

    function installCapOuestPopup() {

        if (typeof scheduler === "undefined" || !scheduler.templates) {
            setTimeout(installCapOuestPopup, 100);
            return;
        }

        scheduler.templates.quick_info_content = function(start, end, ev) {
            if (!ev.ical) return "";

            const match = ev.ical.match(
                /DESCRIPTION:([\s\S]*?)(?:\r?\n[A-Z-]+[:;])/
            );

            if (!match) return "";

            let description = match[1]
                .replace(/\r?\n[ \t]/g, "")
                .replace(/\\n/g, "\n")
                .replace(/\\,/g, ",")
                .replace(/\\;/g, ";")
                .replace(/\\\\/g, "\\");

            const div = document.createElement("div");
            div.textContent = description;
            description = div.innerHTML;

            description = description.replace(
                /^(SKIPPER\s*:.*)$/gmi,
                "<strong>$1</strong>"
            );

            return description.replace(/\n/g, "<br>");
        };

        console.log("CAP OUEST : popup installee");
    }

    /* Laisser Open Web Calendar terminer son initialisation */
    setTimeout(installCapOuestPopup, 1000);

})();
