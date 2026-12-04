/* CAP OUEST - Open Web Calendar */

(function () {
    "use strict";

    function installerCapOuest() {

        if (typeof scheduler === "undefined" ||
            !scheduler.templates) {
            console.error("CAP OUEST : Scheduler indisponible");
            return;
        }

        function escapeHTML(text) {
            const div = document.createElement("div");
            div.textContent = String(text ?? "");
            return div.innerHTML;
        }

        function formatHeure(date) {
            return String(date.getHours()).padStart(2, "0")
                + ":"
                + String(date.getMinutes()).padStart(2, "0");
        }

        function categories(ev) {
            return (ev.categories || [])
                .map(c => String(c).normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .toLowerCase());
        }

        function emojiEvenement(ev) {
            const cats = categories(ev);

            if (cats.includes("voyage")) return "⛵";
            if (cats.includes("education")) return "🔧";
            if (cats.includes("reunion")) return "📅";

            return "";
        }

        function titreAvecEmoji(ev) {
            const emoji = emojiEvenement(ev);
            const titre = escapeHTML(ev.text || "");

            return emoji ? emoji + " " + titre : titre;
        }

        function evenementAvecHoraires(ev) {
            if (!ev.ical) return false;

            if (/DTSTART;VALUE=DATE:/i.test(ev.ical)) {
                return false;
            }

            return ev.start_date instanceof Date &&
                ev.end_date instanceof Date;
        }

        function extraireDescription(ev) {
            if (!ev.ical) return "";

            const ical = ev.ical.replace(/\r?\n[ \t]/g, "");

            const match = ical.match(
                /(?:^|\r?\n)DESCRIPTION(?:;[^:\r\n]*)?:([^\r\n]*(?:\r?\n[ \t][^\r\n]*)*)/i
            );

            if (!match) return "";

            return match[1]
                .replace(/\\n/gi, "\n")
                .replace(/\\,/g, ",")
                .replace(/\\;/g, ";")
                .replace(/\\\\/g, "\\");
        }

        function formaterDescription(ev) {
            let description = extraireDescription(ev);

            if (!description) return "";

            description = escapeHTML(description);

            description = description.replace(
                /^(SKIPPER\s*:.*)$/gmi,
                "<strong>$1</strong>"
            );

            return description.replace(/\n/g, "<br>");
        }

        /* GRILLE MENSUELLE */

        scheduler.templates.event_bar_date = function () {
            return "";
        };

        scheduler.templates.event_bar_text = function(start, end, ev) {
            return titreAvecEmoji(ev);
        };

        scheduler.templates.event_text = function(start, end, ev) {
            return titreAvecEmoji(ev);
        };

        /* VUE AGENDA */

        scheduler.templates.agenda_text = function(start, end, ev) {
            return titreAvecEmoji(ev);
        };

        /* POPUP : TITRE */

        scheduler.templates.quick_info_title = function(start, end, ev) {
            return '<span style="font-size:16px;font-weight:600;">'
                + titreAvecEmoji(ev)
                + "</span>";
        };

        /* POPUP : MASQUER DATE STANDARD */

        scheduler.templates.quick_info_date = function() {
            return "";
        };

        /* POPUP : CONTENU */

        scheduler.templates.quick_info_content = function(start, end, ev) {
            let html = "";

            if (evenementAvecHoraires(ev)) {
                html += "<strong>Horaire :</strong> "
                    + formatHeure(ev.start_date)
                    + " - "
                    + formatHeure(ev.end_date)
                    + "<br>";
            }

            const lieu = typeof ev.location === "string"
                ? ev.location
                : ev.location?.text || "";

            if (lieu) {
                html += "<strong>Lieu :</strong> "
                    + escapeHTML(lieu)
                    + "<br><br>";
            }

            html += formaterDescription(ev);

            return html;
        };

        scheduler.updateView();

        console.log("CAP OUEST : personnalisation installée");
    }

    /* Installation différée validée précédemment */
    setTimeout(installerCapOuest, 1500);

})();
