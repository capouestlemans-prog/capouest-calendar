import json, urllib.request, datetime, os
from pathlib import Path
from icalendar import Calendar
import recurring_ical_events
URL = "https://capouest.girofle.cloud/remote.php/dav/public-calendars/6FGTKYbi42EjPT6A?export"
with urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent":"CAP-OUEST-calendar/1.0"}),timeout=40) as response:
    data=response.read()
calendar=Calendar.from_ical(data)
today=datetime.datetime.now(datetime.timezone.utc).date()
start=datetime.datetime.combine(today-datetime.timedelta(days=7),datetime.time.min,tzinfo=datetime.timezone.utc)
end=datetime.datetime.combine(today+datetime.timedelta(days=400),datetime.time.min,tzinfo=datetime.timezone.utc)
items=[]
def iso(v):
    if isinstance(v,datetime.datetime):return v.isoformat()
    return v.isoformat()
for ev in recurring_ical_events.of(calendar).between(start,end):
    try:
        begin=ev.decoded('DTSTART');finish=ev.decoded('DTEND') if ev.get('DTEND') else None
        if finish is None:finish=begin+datetime.timedelta(days=1) if isinstance(begin,datetime.date) and not isinstance(begin,datetime.datetime) else begin+datetime.timedelta(hours=1)
        categories=ev.get('CATEGORIES');category=''
        if categories:
            cats=categories.cats if hasattr(categories,'cats') else [str(categories)]
            category=str(cats[0]) if cats else ''
        title=str(ev.get('SUMMARY','Sans titre'))
        items.append({'id':str(ev.get('UID',''))+'-'+iso(begin),'title':title,'start':iso(begin),'end':iso(finish),'allDay':not isinstance(begin,datetime.datetime),'category':category,'extendedProps':{'description':str(ev.get('DESCRIPTION','')),'location':str(ev.get('LOCATION',''))}})
    except Exception as ex: print('Skipped malformed event:',ex)
items.sort(key=lambda x:x['start'])
Path('events.json').write_text(json.dumps(items,ensure_ascii=False,indent=2),encoding='utf8')
print('Exported',len(items),'events')
