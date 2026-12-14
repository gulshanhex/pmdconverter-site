"""Exercise gallery/project browser history, reloads and save-failure recovery."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
STUDIO = "/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
GALLERY = STUDIO + "#studio-designs"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(QuietHandler, directory=ROOT / "dist")
)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True, executable_path=os.environ.get("CHROMIUM_EXECUTABLE")
        )
        page = browser.new_page(viewport={"width": 1440, "height": 1000})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + "/")
        page.goto(base + GALLERY)
        page.locator("#studio-design-category").select_option("visiting-card")
        page.locator("#studio-design-search").fill("Grove Bakery")
        expect(page.locator(".studio-design-card")).to_have_count(1)
        page.get_by_role("button", name="Use Grove Bakery design", exact=True).click()
        expect(page.locator("#studio-save-state")).to_have_text("Saved on this device")
        project_url = page.url
        page.locator("#studio-title").fill("Bakery navigation check")

        page.go_back()
        expect(page).to_have_url(base + GALLERY)
        expect(page.locator("#studio-home")).to_be_visible()
        expect(page.locator("#studio-editor")).to_be_hidden()
        expect(page.locator("#studio-design-search")).to_have_value("Grove Bakery")
        expect(page.locator("#studio-design-category")).to_have_value("visiting-card")

        history_length = page.evaluate("history.length")
        page.go_forward()
        expect(page).to_have_url(project_url)
        expect(page.locator("#studio-title")).to_have_value("Bakery navigation check")
        page.reload()
        expect(page.locator("#studio-save-state")).to_have_text("Saved on this device")
        assert page.evaluate("history.length") == history_length
        page.go_back()
        expect(page).to_have_url(base + GALLERY)
        expect(page.locator("#studio-home")).to_be_visible()
        page.go_back()
        expect(page).to_have_url(base + "/")

        # A directly opened project also returns to the gallery, including after reload.
        page.goto(project_url)
        expect(page.locator("#studio-editor")).to_be_visible()
        history_length = page.evaluate("history.length")
        page.reload()
        expect(page.locator("#studio-save-state")).to_have_text("Saved on this device")
        assert page.evaluate("history.length") == history_length
        page.go_back()
        expect(page).to_have_url(base + GALLERY)
        expect(page.locator("#studio-home")).to_be_visible()
        page.go_forward()
        expect(page.locator("#studio-editor")).to_be_visible()

        # A failed save keeps the editing session available for recovery.
        page.evaluate("""() => {
            window.originalPut = IDBObjectStore.prototype.put;
            IDBObjectStore.prototype.put = function(...args) {
                if (this.name === "projects")
                    throw new DOMException("Navigation test quota", "QuotaExceededError");
                return window.originalPut.apply(this, args);
            };
        }""")
        page.locator("#studio-title").fill("Unsaved navigation check")
        expect(page.locator("#studio-save-error")).to_be_visible()
        page.go_back()
        expect(page).to_have_url(project_url)
        expect(page.locator("#studio-editor")).to_be_visible()
        expect(page.locator("#studio-title")).to_have_value("Unsaved navigation check")
        page.evaluate("() => { IDBObjectStore.prototype.put = window.originalPut; }")
        page.locator("#studio-retry").click()
        expect(page.locator("#studio-save-state")).to_have_text("Saved on this device")
        page.go_back()
        expect(page).to_have_url(base + GALLERY)
        expect(page.locator("#studio-home")).to_be_visible()
        assert not errors, errors
        browser.close()
        print("Gallery Back/Forward, saved edits, reload, direct links and save recovery passed.")
finally:
    server.shutdown()
    server.server_close()
