from icalendar import Calendar, Event
from datetime import datetime, timezone, date as Date

def json_to_ics(deadlines):
    cal = Calendar()
    cal.add('prodid', '-//Syllabus Parser//Syllabus to ICS//EN')
    cal.add('version', '2.0')

    for item in deadlines:
        event = Event()
        event.add("uid", f"{item["title"]}@syllabus-parser")
        event.add("dtstamp", datetime.now(timezone.utc))
        event.add("summary", item["title"])
        event.add("dtstart", item["due_date"])
        event.add("description", generate_description(item))

        cal.add_component(event)

    return cal.to_ical()

def generate_description(item):
    description = ""

    if item["is_extra_credit"]:
        description += "Extra Credit "

    type = item["type"].capitalize()
    description += type

    if item["weight"] > 0:
        description += f" worth {item["weight"]}%"

    return description

test_thing = [{
    "title": "Big Homework Assignment",
    "due_date": Date(2026, 12, 20),
    "type": "exam",
    "is_extra_credit": False,
    "weight": 0
}]

print(json_to_ics(test_thing))