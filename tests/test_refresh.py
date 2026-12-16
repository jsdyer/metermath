from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from refresh import FIELDS, meter_rows


class MeterIdentityTests(unittest.TestCase):
    def setUp(self):
        self.meter = dict.fromkeys(FIELDS)
        self.meter.update(object_id='5', meter_id='090305', mobile_payment_number=66233,
                          service_status='In Service', geo_point_2d={'lon': -123.1, 'lat': 49.2})

    def test_zones_and_meter_numbers_can_each_repeat(self):
        other_zone = dict(self.meter, object_id='20', mobile_payment_number=66234)
        other_meter = dict(self.meter, object_id='19', meter_id='6C25EPB')
        self.assertEqual(len(meter_rows([self.meter, other_zone, other_meter])), 3)

    def test_distinct_export_ids_cannot_hide_an_ambiguous_link(self):
        for status in ('In Service', 'Out of Service'):
            with self.subTest(status=status), self.assertRaisesRegex(ValueError, 'ambiguous'):
                meter_rows([self.meter, dict(self.meter, object_id='20', service_status=status)])

    def test_invalid_link_fields_stop_publication(self):
        for fields in ({'meter_id': None}, {'meter_id': ''}, {'meter_id': '5"'},
                       {'mobile_payment_number': 'A'}, {'mobile_payment_number': -1}):
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                meter_rows([dict(self.meter, **fields)])
