# Meter Math

[Open Meter Math](https://coolcode.ca/metermath/) to estimate the parking charge for a whole visit. Vancouver supports nearby meter searches by landmark or coordinates. Seven other municipalities have published schedules you can compare for the same local times.

<!-- coolcode:guide -->
Try 90 minutes on Saturday in Halifax. Downtown zones B, C and H charge $1 for that visit and require registration even during the free first hour. Change the stay to 45 minutes and open the note about who can see a free HotSpot session. Open the seven-city comparison to carry those times into another city. In St. John’s, search by street or zone number. In Vancouver, choose a landmark and expand a nearby meter for its price breakdown.
<!-- /coolcode:guide -->

## Seven municipal schedules

Choose a city to load a worked example. Change the type of day and local times for a single day. Open any price to inspect the arithmetic. The comparison bars cover the lowest to highest estimates across the listed schedules after removing stays that exceed known limits within paid hours. Select a bar to keep the same visit. Returning to a city from the main selector loads its example again. Only the city is included in the URL.

* [Victoria](https://coolcode.ca/metermath/?city=victoria) compares the five [downtown zones](https://www.victoria.ca/getting-around/parking/street-parking), including the Sunday changes to prices and limits.
* [Halifax and Dartmouth](https://coolcode.ca/metermath/?city=halifax) use the [municipality’s July 2026 rates](https://www.halifax.ca/transportation/parking/street-parking) for A through H. Purchases round up in 15-minute steps within paid hours. The Saturday credit assumes the first registered session. The posted weekday daily totals match all ten hourly bands. The [Saturday registration rules](https://downtownhalifax.ca/lowdown/parking-updates) apply even when the meter charge is zero. In December 2026, HotSpot confirmed that municipal staff and enforcement officers can view HotSpot sessions on file and that physical pay stations operate separately. The [general privacy terms](https://www.htsp.ca/privacy) give no specific retention period for a free Halifax session. A separate municipal copy remains unconfirmed.
* [St. John’s](https://coolcode.ca/metermath/?city=st-johns) includes 43 [listed locations](https://www.stjohns.ca/resident-services/parking/paid-on-street-parking/), excluding two marked inactive. Churchill Square has a separate price.
* [Fredericton](https://coolcode.ca/metermath/?city=fredericton) compares [single-space meter types](https://www.fredericton.ca/resident-services/parking/and-street-parking) by their posted time limits.
* [Regina](https://coolcode.ca/metermath/?city=regina) compares [ordinary downtown zones A and B](https://www.regina.ca/transportation-roads-parking/parking/). Actual time limits vary by sign.
* [Saskatoon](https://coolcode.ca/metermath/?city=saskatoon) compares a pay station with the [Parkedin app](https://www.saskatoon.ca/moving-around/parking/public-pay-parking), including minimums and app fees. Longer app visits assume consecutive purchases of up to three hours, subject to posted limits and any required moves.
* [Winnipeg](https://coolcode.ca/metermath/?city=winnipeg) compares [usual downtown and hospital rates](https://theparkingstore.winnipeg.ca/theparkingstore/parkingInfo/onStreetParking.stm) with [Saturday free time](https://theparkingstore.winnipeg.ca/theparkingstore/parkingInfo/PaidParkingPaymentMethods.stm) and flags a possible separately paid weekday extension.

These are estimates for regular passenger spaces. Always check signs, payment increments, optional fees, permits and closures. Limits can apply outside paid hours. Select a free holiday only after confirming the municipality waives payment that day. The comparison is hidden for holidays because the dates vary by city. No coordinates or availability are inferred for these schedules.

**Manual review, December 6, 2026.** To update the seven schedules, check the linked municipal pages for changes to prices, fees, hours, holidays and limits. Edit `web/rates.mjs`, `web/st-johns.mjs` and the corresponding tests, review sample totals, then update the review date in `web/index.html`, this guide and `tool.json`. The existing daily collector covers Vancouver only. No added service or credentials are required.

## Vancouver meter estimates

Select a landmark or enter latitude and longitude. Choose a vehicle, date, arrival, departure and search distance. Compare the estimates, then expand a meter for its rate periods and original city record.

Zone 60223 charges $6.50 per hour before 6 p.m. and $4 afterward in the launch snapshot. Half an hour plus one hour costs $7.25. Zone 67682 charges $2 per hour in both periods, or $3 for the same 90 minutes. The difference is $4.25. These examples change when the City changes its rates.

Distances run directly from the selected coordinates to record points. Vancouver reports rates at block level. A walking route, exact stall location and live availability require additional information. The regular estimates use the city's daily 9 a.m.–10 p.m. metered period, including holidays. Overnight visits can cross midnight. Charges are prorated and rounded once per visit. Payment increments, transaction fees and temporary signs can change a payment. The calculator uses local civil clock times and cannot resolve ambiguous clock-change hours.

The site compares regular spaces and applicable dedicated vehicle spaces. Gas motorcycles paying through PayByPhone receive the half-rate for regular spaces. Dedicated motorcycle spaces require confirmation of the app price. Other motorcycle payment modes and zero-emission motorcycle discounts are outside this calculator. Vehicles with a valid accessibility permit may use either regular or designated accessible spaces.

Weekday and weekend duration limits are evaluated separately. A stay that exceeds the recorded limit in a single band is ruled out. A continuous visit spanning different limits goes to sign review when it exceeds only the shorter limit. Effective timed prohibitions, including overnight restrictions carried in from the prior day, rule out a visit. Incomplete rules, time-limit and prohibition overrides, a matching rush-hour time, and optional flat rates require sign review. Flat-rate terms are absent from the export. A 650 m radius around the stadium centres flags possible event rates or stopping controls. The radius is a screening area and the actual signed event area can differ. Results never infer event dates. Source rows with identical rules and payment-zone numbers are represented by their nearest point.

## Vancouver data and development

Meter links look up the displayed `meter_id` and `mobile_payment_number` together. Several meters can share a payment zone, and the City's `object_id` can point to a different meter after a refresh. Each published pair must identify one row in the full export. A later city lookup can return no match if a meter was removed or reassigned.

Contains information licensed under the [Open Government Licence – Vancouver](https://opendata.vancouver.ca/pages/licence/). The [parking-meter export](https://opendata.vancouver.ca/explore/dataset/parking-meters/) supplies coordinates, rates, limits, vehicle designations and restrictions. The City publishes [meter and event guidance](https://vancouver.ca/streets-transportation/metered-parking.aspx), [metered hours](https://vancouver.ca/streets-transportation/driving.aspx), [motorcycle rates](https://vancouver.ca/streets-transportation/motorcycles-and-scooters.aspx) and [Parking Meter By-law 2952](https://bylaws.vancouver.ca/2952c.pdf). Seven landmark coordinates use the City's [public washroom points](https://opendata.vancouver.ca/explore/dataset/public-washrooms/). The two arena centres are approximate.

The daily import checks the row count against catalogue metadata and retains in-service, mappable entries with a payment zone. It records the City's modification date and the retrieval date separately. Coordinates and visit inputs stay in browser memory. The site builds offline from the committed snapshot. Run `python3 scripts/refresh.py`, `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests`, and `python3 scripts/build.py`. Run `python3 tests/browser_smoke.py` with Chromium and the test dependencies installed.

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [refresh.yml](.github/workflows/refresh.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/metermath/actions) with the [published freshness data](https://coolcode.ca/metermath/status.json).
<!-- /schedule-reliability -->
