"""Exercise the built application at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import tempfile
import threading
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "example-tool")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
                page = browser.new_page(viewport={"width": 1280, "height": 1000})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                page.locator('#summary strong').wait_for()
                assert '90 minutes' in page.locator('#summary').inner_text()
                page.locator('#results summary').first.click()
                assert page.locator('#results details[open] a').is_visible()
                card = page.locator('#results details[open]')
                where = parse_qs(urlsplit(card.locator('a').get_attribute('href')).query)['where'][0]
                meter = card.locator('p').filter(has_text=' · Meter ').inner_text().split(' · Meter ')[-1]
                zone = card.locator('summary b').inner_text().removeprefix('Zone ')
                assert where == f'meter_id="{meter}" AND mobile_payment_number={zone}'
                page.locator('#start').fill('09:00')
                page.locator('#end').fill('15:30')
                page.get_by_role('button',name='Compare this visit').click()
                page.locator('#status').select_option('excluded')
                assert 'Ruled out' in page.locator('#results').inner_text()
                page.locator('#place').select_option('custom')
                page.locator('#coords').fill('90, 0')
                page.get_by_role('button',name='Compare this visit').click()
                assert 'No matching' in page.locator('#results').inner_text()
                page.reload()
                page.locator('#summary strong').wait_for()
                page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
                page.set_viewport_size({"width": 320, "height": 800})
                page.locator('#city').select_option('halifax')
                assert '?city=halifax' in page.url
                assert 'cost $1.00 each' in page.inner_text('#total')
                assert not page.locator('#vancouver-source').is_visible()
                page.fill('#leave', '11:45')
                assert 'cost $0.00 each' in page.inner_text('#total')
                note = page.locator('#halifax-session')
                note.locator('summary').press('Enter')
                assert 'HotSpot sessions on file' in note.inner_text()
                assert 'separate copy' in note.inner_text()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                note.screenshot(path=screenshots/'halifax-registration.png')
                page.fill('#leave', '11:00')
                assert note.is_hidden()
                page.fill('#leave', '11:45')
                assert note.is_visible()
                page.select_option('#day', 'weekday')
                assert note.is_hidden()
                page.select_option('#day', 'sat')
                page.fill('#leave', '18:45')
                page.fill('#arrive', '18:00')
                assert note.is_hidden()
                page.reload()
                page.locator('#across summary').click()
                assert page.locator('#ranges button').count()==7
                page.locator('#ranges button').filter(has_text='Victoria').click()
                assert page.input_value('#day')=='sat'
                assert note.is_hidden()
                assert page.input_value('#leave')=='12:30'
                page.locator('#reset-example').click()
                assert page.input_value('#day')=='sun'
                assert '$5.00' in page.inner_text('#prices')
                page.go_back()
                assert page.input_value('#city')=='halifax'
                for city in ['halifax','victoria','regina','saskatoon','winnipeg','fredericton','st-johns']:
                    page.locator('#city').select_option(city)
                    assert page.locator('#prices details').count()>0
                    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"),city
                page.fill('#filter','Water Street')
                assert page.locator('#prices details').count()>1
                page.fill('#filter','1392')
                assert page.locator('#prices details').count()==1
                assert '$2.00' in page.inner_text('#total')
                assert '1392' not in page.url
                page.select_option('#day','holiday')
                assert '$0.00' in page.inner_text('#total')
                assert not page.locator('#across').is_visible()
                page.select_option('#city','vancouver')
                assert page.locator('#nearby').is_visible()
                assert page.locator('#vancouver-source').is_visible()
                page.goto(f'http://127.0.0.1:{server.server_port}/example-tool/?city=halifax#across')
                page.locator('#ranges button').first.wait_for()
                assert page.locator('#across').evaluate('el=>el.open')
                assert not errors, errors
                browser.close()
            print("Browser checks passed")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
