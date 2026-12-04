/* CAP OUEST - DESIGN MARITIME */

/* Fond */
.dhx_cal_container {
    background: #FAFBFC !important;
    font-family: Arial, sans-serif !important;
}

/* Evenements */
.event {
    border-radius: 6px !important;
    border: none !important;
    font-size: 13px !important;
    font-weight: 600 !important;
    line-height: 1.4 !important;
    cursor: pointer;
}

/* Ateliers - Vert sauge */
.CATEGORY-Éducation,
.CATEGORY-Éducation .dhx_body,
.CATEGORY-Éducation .dhx_title {
    background: #527D68 !important;
    color: white !important;
    border-color: #527D68 !important;
}

/* Reunions - Terracotta */
.CATEGORY-Réunion,
.CATEGORY-Réunion .dhx_body,
.CATEGORY-Réunion .dhx_title {
    background: #B77B50 !important;
    color: white !important;
    border-color: #B77B50 !important;
}

/* Sorties - Bleu ardoise */
.CATEGORY-Voyage,
.CATEGORY-Voyage .dhx_body,
.CATEGORY-Voyage .dhx_title {
    background: #416C85 !important;
    color: white !important;
    border-color: #416C85 !important;
}

/* Pastilles : couleur identique */
.CATEGORY-Éducation .dhx_event_icon,
.CATEGORY-Éducation::before {
    background: #527D68 !important;
    border-color: #527D68 !important;
}
.CATEGORY-Réunion .dhx_event_icon,
.CATEGORY-Réunion::before {
    background: #B77B50 !important;
    border-color: #B77B50 !important;
}
.CATEGORY-Voyage .dhx_event_icon,
.CATEGORY-Voyage::before {
    background: #416C85 !important;
    border-color: #416C85 !important;
}

/* Survol */
.event:hover {
    filter: brightness(0.94);
}

/* Annulations */
.STATUS-CANCELLED {
    opacity: 0.45 !important;
    text-decoration: line-through !important;
}

/* Grille */
.dhx_month_body {
    background: white !important;
    border-color: #E4E9ED !important;
}

/* En-tete */
.dhx_cal_header {
    background: #F4F7F9 !important;
}

.dhx_scale_bar {
    color: #34495E !important;
    font-size: 13px !important;
    font-weight: 600 !important;
}

/* Popup */
.dhx_cal_qi .dhx_qi_content {
    font-size: 14px !important;
    line-height: 1.6 !important;
    color: #263746 !important;
}

.dhx_cal_qi a {
    color: #416C85 !important;
}

/* Mobile */
@media (max-width: 600px) {
    .event {
        font-size: 12px !important;
    }
    .dhx_scale_bar {
        font-size: 11px !important;
    }
}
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
