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
/* CAP OUEST - Bouton Dossier Partage */

(function () {
  "use strict";

  const url =
    "https://capouest.girofle.cloud/s/p3sBSXWeX2CcgcT?path=/";

  function ajouterBouton() {
    const barre = document.querySelector(".dhx_cal_navline");

    if (!barre || document.getElementById("capouest-partage")) {
      return;
    }

    const bouton = document.createElement("a");

    bouton.id = "capouest-partage";
    bouton.href = url;
    bouton.target = "_blank";
    bouton.rel = "noopener noreferrer";
    bouton.textContent = "📁 Dossier partagé";

    bouton.style.cssText = `
      display:inline-flex;
      align-items:center;
      padding:5px 10px;
      border:1px solid #0046c8;
      border-radius:4px;
      color:#0046c8;
      background:#fff;
      font:12px Arial,sans-serif;
      text-decoration:none;
      white-space:nowrap;
      margin-left:8px;
    `;

    const agenda = barre.querySelector(
      ".dhx_cal_tab[name='agenda_tab']"
    );

    if (agenda) {
      agenda.insertAdjacentElement("afterend", bouton);
    } else {
      barre.appendChild(bouton);
    }
  }

  const observation = new MutationObserver(ajouterBouton);

  observation.observe(document.body, {
    childList: true,
    subtree: true
  });

  ajouterBouton();
})();
