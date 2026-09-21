# Zavion Booking Calendar & Time-Slot Availability

## What was added

- Receptionist/admin dashboard page: `/admin/calendar`
- Seven-day space-by-space availability matrix
- Per-date controls: **Open all day**, **Exact slots**, or **Closed**
- Exact time slots with start time, end time, Available/Blocked status, and staff notes
- Overlap validation for time slots
- Unique date configuration per space
- Reset-to-normal-schedule action
- Public customer availability on `/spaces` with a date selector
- Public customer time-slot availability on `/spaces/:id`
- Existing active/reserved bookings prevent staff from changing that date's availability
- Developer-managed `backend/data/spacesCatalog.js` remains the source of truth for core space details

## How the schedule works

1. **Open all day**: the space is available for the selected date unless its global operational `available` flag is false or there is an active/reserved booking.
2. **Closed**: the space is unavailable for the whole date.
3. **Exact slots**: only slots marked `available` are displayed as bookable time windows. Slots marked `unavailable` are blocked. Slots may not overlap.
4. **Reset date**: removes the date-specific override and returns the space to the normal open schedule.

## Staff workflow

1. Sign in to the dashboard.
2. Open **Booking Calendar**.
3. Use the arrows or **This week** to select the week.
4. Click the cell for a particular space and date.
5. Select the day status.
6. For **Exact slots**, add one or more time ranges.
7. Mark each range Available or Blocked and optionally add a note.
8. Save.
9. The customer pages read the same backend availability data automatically.

## API

- `GET /api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD` — calendar records
- `GET /api/availability?date=YYYY-MM-DD` — all space records for a date
- `GET /api/availability?spaceId=<id>&date=YYYY-MM-DD` — one space's public schedule
- `PUT /api/availability` — protected staff update
- `DELETE /api/availability` — protected staff reset

The availability collection stores date keys as `YYYY-MM-DD` strings so timezone conversion cannot silently move a date to the previous/next day.

## Important deployment note

This feature requires MongoDB because the date/time availability is persisted in a new `SpaceAvailability` collection. No additional environment variable is required.
