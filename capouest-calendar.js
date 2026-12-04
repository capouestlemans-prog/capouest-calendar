/* =========================================================
   CAP OUEST - Personnalisation Open Web Calendar
   ========================================================= */

(function () {
    "use strict";

    function installerCapOuest() {

        // Vérification du Scheduler
        if (typeof scheduler === "undefined" || !scheduler.templates) {
            console.error("CAP OUEST : Scheduler indisponible");
            return;
        }

        /* =====================================================
           1. OUTILS
           ===================================================== */

        // Sécurise le texte avant insertion dans du HTML.
        function escapeHTML(text) {
            const div = document.createElement("div");
            div.textContent = String(text ?? "");
            return div.innerHTML;
        }

        // Format HH:mm.
        function formatHeure(date) {
            return String(date.getHours()).padStart(2, "0")
                + ":"
                + String(date.getMinutes()).padStart(2, "0");
        }

        // Identifie les événements avec horaires.
        function evenementAvecHoraires(ev) {
            if (!ev.ical) {
                return false;
            }

            // Les sorties enregistrées en journée entière
            // possèdent DTSTART;VALUE=DATE.
            if (/DTSTART;VALUE=DATE:/i.test(ev.ical)) {
                return false;
            }

            return ev.start_date instanceof Date
                && ev.end_date instanceof Date;
        }

        /* =====================================================
           2. DESCRIPTION NEXTCLOUD
           ===================================================== */

        function extraireDescription(ev) {
            if (!ev.ical) {
                return "";
            }

            // Extraire DESCRIPTION du VEVENT.
            const match = ev.ical.match(
                /DESCRIPTION:([\s\S]*?)(?:\r?\n[A-Z-]+[:;])/
            );

            if (!match) {
                return "";
            }

            return match[1]
                // Supprimer les coupures techniques iCalendar.
                .replace(/\r?\n[ \t]/g, "")

                // Restaurer les caractères échappés.
                .replace(/\\n/gi, "\n")
                .replace(/\\,/g, ",")
                .replace(/\\;/g, ";")
                .replace(/\\\\/g, "\\");
        }

        function formaterDescription(ev) {
            let description = extraireDescription(ev);

            if (!description) {
                return "";
            }

            // Sécuriser le texte.
            description = escapeHTML(description);

            // Mettre toute la ligne SKIPPER en gras.
            description = description.replace(
                /^(SKIPPER\s*:.*)$/gmi,
                "<strong>$1</strong>"
            );

            // Préserver les retours à la ligne.
            return description.replace(/\n/g, "<br>");
        }

        /* =====================================================
           3. GRILLE MENSUELLE
           ===================================================== */

        // Supprimer l'heure devant les événements.
        scheduler.templates.event_bar_date = function () {
            return "";
        };

        // Afficher uniquement le titre.
        scheduler.templates.event_bar_text = function (start, end, ev) {
            return escapeHTML(ev.text || "");
        };

        scheduler.templates.event_text = function (start, end, ev) {
            return escapeHTML(ev.text || "");
        };

        /* =====================================================
           4. POPUP : TITRE
           ===================================================== */

        scheduler.templates.quick_info_title = function (start, end, ev) {
            return '<span style="font-size:16px;font-weight:600;">'
                + escapeHTML(ev.text || "")
                + "</span>";
        };

        /* =====================================================
           5. POPUP : SUPPRESSION DE LA DATE/HEURE STANDARD
           ===================================================== */

        scheduler.templates.quick_info_date = function () {
            return "";
        };

        /* =====================================================
           6. POPUP : CONTENU
           ===================================================== */

        scheduler.templates.quick_info_content = function (start, end, ev) {
            let html = "";

            // Horaires : ateliers et réunions uniquement.
            // Les sorties multi-jours en journée entière
            // n'affichent pas d'horaires.
            if (evenementAvecHoraires(ev)) {
                html += "<strong>Horaire :</strong> "
                    + formatHeure(ev.start_date)
                    + " - "
                    + formatHeure(ev.end_date)
                    + "<br>";
            }

            // Lieu.
            const lieu = typeof ev.location === "string"
                ? ev.location
                : ev.location?.text || "";

            if (lieu) {
                html += "<strong>Lieu :</strong> "
                    + escapeHTML(lieu)
                    + "<br><br>";
            }

            // Description Nextcloud.
            html += formaterDescription(ev);

            return html;
        };

        /* =====================================================
           7. ACTUALISATION
           ===================================================== */

        scheduler.updateView();

        console.log("CAP OUEST : personnalisation installée");
    }

    /* =========================================================
       INSTALLATION DIFFÉRÉE
       ========================================================= */

    // Laisser Open Web Calendar terminer son initialisation.
    setTimeout(installerCapOuest, 1500);

})();
