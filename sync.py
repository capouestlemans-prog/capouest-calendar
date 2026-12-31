
import json
import urllib.request
import datetime
import time
from pathlib import Path

from icalendar import Calendar
import recurring_ical_events


URL = "https://capouest.girofle.cloud/remote.php/dav/public-calendars/6FGTKYbi42EjPT6A?export"

UTC = datetime.timezone.utc


# --------------------------------------------------
# TELECHARGEMENT DU CALENDRIER NEXTCLOUD
# --------------------------------------------------

request = urllib.request.Request(
    URL,
    headers={"User-Agent": "CAP-OUEST-calendar/1.0"}
)

data = None

for attempt in range(3):
    try:
        print(f"Tentative de téléchargement {attempt + 1}/3")

        with urllib.request.urlopen(request, timeout=40) as response:
            data = response.read()

        print("Téléchargement réussi :", len(data), "octets")
        break

    except Exception as ex:
        print(f"Erreur réseau : {ex}")

        if attempt < 2:
            delay = 10 * (attempt + 1)
            print(f"Nouvelle tentative dans {delay} secondes...")
            time.sleep(delay)

if data is None:
    raise RuntimeError(
        "Impossible de télécharger le calendrier Nextcloud après 3 tentatives"
    )


# --------------------------------------------------
# LECTURE DU CALENDRIER ICS
# --------------------------------------------------

calendar = Calendar.from_ical(data)


# Date actuelle
today = datetime.datetime.now(UTC).date()


# Convertir une date ou date-heure en datetime UTC
def to_datetime(value):

    if isinstance(value, datetime.datetime):
        if value.tzinfo is None:
            return value.replace(tzinfo=UTC)

        return value.astimezone(UTC)

    return datetime.datetime.combine(
        value,
        datetime.time.min,
        tzinfo=UTC
    )


# --------------------------------------------------
# RECHERCHE DU PREMIER EVENEMENT
# --------------------------------------------------

first_date = None

for component in calendar.walk("VEVENT"):

    try:
        begin = component.decoded("DTSTART")
        event_date = to_datetime(begin)

        if first_date is None or event_date < first_date:
            first_date = event_date

    except Exception as ex:
        print("Date ignorée :", ex)


# Début : premier événement connu
if first_date is not None:
    start = first_date - datetime.timedelta(days=1)

else:
    start = datetime.datetime.combine(
        today,
        datetime.time.min,
        tzinfo=UTC
    )


# Fin : conserver 400 jours de visibilité future
end = datetime.datetime.combine(
    today + datetime.timedelta(days=400),
    datetime.time.min,
    tzinfo=UTC
)


# --------------------------------------------------
# EXTRACTION DES EVENEMENTS
# --------------------------------------------------

items = []


def iso(value):
    return value.isoformat()


# Développer les événements, y compris les récurrences
for ev in recurring_ical_events.of(calendar).between(start, end):

    try:
        begin = ev.decoded("DTSTART")

        finish = (
            ev.decoded("DTEND")
            if ev.get("DTEND")
            else None
        )

        if finish is None:

            if isinstance(begin, datetime.date) and not isinstance(
                begin,
                datetime.datetime
            ):
                finish = begin + datetime.timedelta(days=1)

            else:
                finish = begin + datetime.timedelta(hours=1)


        # Catégorie
        categories = ev.get("CATEGORIES")
        category = ""

        if categories:

            cats = (
                categories.cats
                if hasattr(categories, "cats")
                else [str(categories)]
            )

            category = str(cats[0]) if cats else ""


        # Titre
        title = str(ev.get("SUMMARY", "Sans titre"))


        # Construction de l'événement JSON
        items.append({

            "id": str(ev.get("UID", "")) + "-" + iso(begin),

            "title": title,

            "start": iso(begin),

            "end": iso(finish),

            "allDay": not isinstance(
                begin,
                datetime.datetime
            ),

            "category": category,

            "extendedProps": {

                "description": str(
                    ev.get("DESCRIPTION", "")
                ),

                "location": str(
                    ev.get("LOCATION", "")
                )
            }
        })


    except Exception as ex:
        print("Skipped malformed event:", ex)


# --------------------------------------------------
# TRI CHRONOLOGIQUE
# --------------------------------------------------

items.sort(key=lambda x: x["start"])


# --------------------------------------------------
# GENERATION DU FICHIER JSON
# --------------------------------------------------

Path("events.json").write_text(

    json.dumps(
        items,
        ensure_ascii=False,
        indent=2
    ),

    encoding="utf8"
)


# --------------------------------------------------
# BILAN
# --------------------------------------------------

print("-----------------------------------")
print("Synchronisation CAP OUEST terminée")
print("-----------------------------------")

print("Nombre d'événements :", len(items))
print("Début :", start.isoformat())
print("Fin :", end.isoformat())
print("Fichier généré : events.json")
