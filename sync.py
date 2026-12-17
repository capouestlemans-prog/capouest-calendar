import json
import urllib.request
import datetime
from pathlib import Path

from icalendar import Calendar
import recurring_ical_events


URL = "https://capouest.girofle.cloud/remote.php/dav/public-calendars/6FGTKYbi42EjPT6A?export"

UTC = datetime.timezone.utc


# Télécharger le calendrier Nextcloud
request = urllib.request.Request(
    URL,
    headers={"User-Agent": "CAP-OUEST-calendar/1.0"}
)

with urllib.request.urlopen(request, timeout=40) as response:
    data = response.read()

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


# Rechercher le début du plus ancien événement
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
# Un jour supplémentaire évite d'exclure un événement
# situé exactement à la borne de début.
if first_date is not None:
    start = first_date - datetime.timedelta(days=1)
else:
    start = datetime.datetime.combine(
        today,
        datetime.time.min,
        tzinfo=UTC
    )


# Fin : conserver la période future existante
end = datetime.datetime.combine(
    today + datetime.timedelta(days=400),
    datetime.time.min,
    tzinfo=UTC
)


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
                begin, datetime.datetime
            ):
                finish = begin + datetime.timedelta(days=1)
            else:
                finish = begin + datetime.timedelta(hours=1)

        categories = ev.get("CATEGORIES")
        category = ""

        if categories:
            cats = (
                categories.cats
                if hasattr(categories, "cats")
                else [str(categories)]
            )

            category = str(cats[0]) if cats else ""

        title = str(ev.get("SUMMARY", "Sans titre"))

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


# Trier chronologiquement
items.sort(key=lambda x: x["start"])


# Enregistrer le fichier JSON
Path("events.json").write_text(
    json.dumps(
        items,
        ensure_ascii=False,
        indent=2
    ),
    encoding="utf8"
)


print("Exported", len(items), "events")
print("Start:", start.isoformat())
print("End:", end.isoformat())
