PROTOTYPE CAP OUEST - BRANCHE fullcalendar-test
1. Ajouter index.html et sync.py a la racine de fullcalendar-test.
2. Ajouter sync.yml sous .github/workflows/sync.yml.
3. Conserver logo-capouest.png a la racine (ou adapter son chemin).
4. Dans GitHub Actions, lancer manuellement Synchroniser calendrier CAP OUEST (workflow_dispatch).
   Attention : GitHub detecte les workflows planifies sur la branche par defaut. Tant que la branche reste fullcalendar-test, le lancement planifie peut ne pas se declencher.
5. Pour tester GitHub Pages sans toucher au site actuel, utiliser un depot de test separe, ou un apercu local.
LIMITES DE CE PREMIER PROTOTYPE : vue Agenda 12 mois, mais alignement exact au jour courant a verifier ; la recurrence et les dates exclusives doivent etre controlees sur les donnees reelles. Pas de mise en production avant validation.
