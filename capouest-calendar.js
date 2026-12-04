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
