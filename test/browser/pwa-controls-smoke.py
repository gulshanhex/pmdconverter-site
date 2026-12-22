"""Exercise the real install controls and a waiting service-worker update.
Run npm run build, then python test/browser/pwa-controls-smoke.py.
Optional: PMD_TEST_CHROMIUM=/path/to/chromium.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
import re

from playwright.sync_api import expect, sync_playwright

DIST = Path(__file__).resolve().parents[2] / "dist"


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.split("?")[0] == "/sw.js":
            source = (DIST / "sw.js").read_text()
            source = re.sub(r'const BUILD = "([^"]+)";',
                            lambda m: f'const BUILD = "{m[1]}-{self.server.revision}";', source)
            data = source.encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()


def main():
    assert (DIST / "sw.js").exists(), "Run npm run build first"
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=DIST))
    server.daemon_threads = True
    server.revision = "a"
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as p:
            opts = {"headless": True, "args": ["--no-sandbox"]}
            if binary := os.environ.get("PMD_TEST_CHROMIUM"):
                opts["executable_path"] = binary
            browser = p.chromium.launch(**opts)
            context = browser.new_context(viewport={"width": 390, "height": 844},
                                          is_mobile=True, has_touch=True)
            # Exercise legacy Chromium's native prompt path deterministically.
            context.add_init_script("""Object.defineProperty(navigator, 'install', {value: undefined});
            window.addEventListener('beforeinstallprompt', e => {
              if (!e.synthetic) { e.preventDefault(); e.stopImmediatePropagation(); }
            }, true);""")
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(base)
            install = page.locator("[data-app-install]")
            update = page.locator("[data-app-update]")
            status = page.locator("[data-app-status]")
            expect(install).to_be_hidden()
            expect(page.locator("[data-app-controls]")).to_be_hidden()
            assert page.locator("[data-app-dialog]").count() == 0
            # Simulate a browser-provided prompt; the button must only appear once available.
            page.evaluate("""() => {
              const e = new Event('beforeinstallprompt', {cancelable:true});
              e.synthetic = true;
              e.prompt = async () => { window.testPrompted = true; return {outcome:'dismissed'}; };
              e.userChoice = Promise.resolve({outcome:'dismissed'});
              window.dispatchEvent(e);
            }""")
            expect(install).to_be_visible()
            install.click()
            assert page.evaluate("window.testPrompted")
            # A consumed legacy event cannot be prompted again until a fresh event arrives.
            expect(install).to_be_hidden()
            expect(status).to_have_text("Ready offline", timeout=90000)
            expect(update).to_be_hidden()
            assert not context.new_cdp_session(page).send("Page.getInstallabilityErrors")["installabilityErrors"]
            assert any(k.endswith("-a") for k in page.evaluate("caches.keys()"))

            # Change the worker script, not the user's app data. Wait for the new
            # worker and click the visible Restart to update button.
            server.revision = "b"
            page.evaluate("async () => (await navigator.serviceWorker.getRegistration('/')).update()")
            expect(update).to_be_visible(timeout=90000)
            expect(status).to_have_text("Update ready. Restart when convenient.")
            with page.expect_navigation(wait_until="domcontentloaded", timeout=30000):
                update.click()
            expect(status).to_have_text("Ready offline", timeout=60000)
            expect(update).to_be_hidden()
            keys = page.evaluate("caches.keys()")
            assert any(k.endswith("-b") for k in keys)
            assert not any(k.endswith("-a") for k in keys)
            expect(install).to_be_hidden()
            assert page.locator("[data-app-dialog]").count() == 0
            assert not errors, errors

            # Modern native API: cancel, retry, and accept using the actual button.
            modern = browser.new_context()
            modern.add_init_script("""Object.defineProperty(navigator, 'install', {value: async () => {
              window.nativeInstallCalls = (window.nativeInstallCalls || 0) + 1;
              if (window.nativeInstallCalls === 1) throw new DOMException('Dismissed', 'AbortError');
              return {};
            }});""")
            modern_page = modern.new_page()
            modern_page.goto(base)
            modern_install = modern_page.locator("[data-app-install]")
            expect(modern_install).to_be_visible()
            modern_install.click()
            expect(modern_install).to_be_visible()
            modern_page.wait_for_function("window.nativeInstallCalls === 1")
            modern_install.click()
            expect(modern_install).to_be_hidden()
            assert modern_page.evaluate("window.nativeInstallCalls") == 2
            assert modern_page.locator("[data-app-dialog]").count() == 0
            browser.close()
            print("Native-only install visibility, both prompt paths, installability, service-worker update/reload passed.")
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
