/* CAP OUEST - Open Web Calendar */

(function () {
  "use strict";

  function installerCapOuest() {

    if (
      typeof scheduler === "undefined" ||
      !scheduler.templates
    ) {
      return false;
    }

    /* EMOJIS SELON LES CATEGORIES */

    function emojiEvenement(ev) {

      const cats = (ev.categories || [])
        .map(c => String(c)
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase());

      if (cats.includes("voyage")) return "⛵";
      if (cats.includes("education")) return "🔧";
      if (cats.includes("reunion")) return "📅";

      return "";
    }

    function titreAvecEmoji(ev) {

      const emoji = emojiEvenement(ev);
      const titre = String(ev.text || "");

      return emoji ? emoji + " " + titre : titre;
    }

    /* TITRES DU CALENDRIER */

    scheduler.templates.event_bar_text =
      function(start, end, ev) {
        return titreAvecEmoji(ev);
      };

    scheduler.templates.event_text =
      function(start, end, ev) {
        return titreAvecEmoji(ev);
      };

    console.log("CAP OUEST : JavaScript installé");

    return true;
  }

  /* ATTENDRE LE CHARGEMENT DU CALENDRIER */

  let tentatives = 0;

  const attente = setInterval(function () {

    tentatives++;

    if (installerCapOuest() || tentatives >= 30) {
      clearInterval(attente);
    }

  }, 500);

})();
