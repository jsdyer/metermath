"""Keep in-service, mappable City of Vancouver records and all published restrictions."""
from collections import Counter
import re
from city import dataset, publish

FIELDS = ['object_id','meter_id','mobile_payment_number','local_area','vehicle_type','rate_9am_6pm','rate_6pm_10pm','time_limit_9am_6pm','time_limit_6pm_10pm','time_limit_weekend_9am_6pm','time_limit_weekend_6pm_10pm','time_limit_override','am_rush_hours','pm_rush_hours','prohibition_1_days','prohibition_1_time','prohibition_1_zone','prohibition_2_days','prohibition_2_time','prohibition_2_zone','prohibition_override','flat_rate','meter_head']

def meter_rows(source):
    # A source link searches the full city dataset, including inactive meters.
    counts = Counter((r['meter_id'], r['mobile_payment_number']) for r in source)
    rows = []
    for r in source:
        p = r['geo_point_2d']
        if r['service_status'] == 'In Service' and p and r['mobile_payment_number']:
            meter, zone = r['meter_id'], r['mobile_payment_number']
            if (not isinstance(meter, str) or not re.fullmatch(r'[A-Za-z0-9]+', meter)
                    or type(zone) is not int or not 0 < zone < 2**53
                    or counts[meter, zone] != 1):
                raise ValueError('Missing, invalid or ambiguous Vancouver meter and zone')
            rows.append([r[k] for k in FIELDS] + [round(p['lon'],6),round(p['lat'],6)])
    return rows


def main():
    source, date = dataset('parking-meters')
    rows = meter_rows(source)
    if len(rows) < 1000 or len({r[0] for r in rows}) != len(rows):
        raise ValueError('Missing coverage or duplicate source IDs')
    publish({'fields':FIELDS+['lon','lat'],'rows':rows}, {'count':len(rows),'sourceCount':len(source),'latest':date,'zones':len({r[2] for r in rows})})

if __name__ == '__main__':
    main()
