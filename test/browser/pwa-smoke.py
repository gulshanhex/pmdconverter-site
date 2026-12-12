"""Optional browser smoke test: python -m pip install playwright; playwright install chromium.
Run npm run build, then run: python test/browser/pwa-smoke.py
The local smoke server is stopped before testing offline behavior.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
import os
import struct
import sys
from threading import Thread
import zlib

from playwright.sync_api import expect, sync_playwright

CFB_SIGNATURE = bytes.fromhex("D0 CF 11 E0 A1 B1 1A E1")


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def copyfile(self, source, output):
        try:
            super().copyfile(source, output)
        except (BrokenPipeError, ConnectionResetError):
            pass  # Expected when the browser is switched offline mid-request.

    def do_GET(self):
        # Match Cloudflare's clean-URL redirect: the cached response carries
        # redirected=True, which must be normalized before navigation reuse.
        if self.path == '/offline.html':
            self.send_response(307)
            self.send_header('Location', '/offline')
            self.end_headers()
            return
        if self.path == '/offline':
            self.path = '/offline.html'
        super().do_GET()


def serve_dist():
    directory = Path(__file__).resolve().parents[2] / "dist"
    assert (directory / "sw.js").is_file(), "Run npm run build first."
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=directory))
    server.daemon_threads = True
    Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


def test_image():
    # A valid RGB PNG with three differently colored columns, generated without image libraries.
    def chunk(kind, contents):
        return struct.pack(">I", len(contents)) + kind + contents + struct.pack(">I", zlib.crc32(kind + contents))
    pixels = b"".join(bytes.fromhex(color) * 300 for color in ("126bc9", "f2be3e", "2ab38b"))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 900, 600, 8, 2, 0, 0, 0)) + chunk(
        b"IDAT", zlib.compress((b"\x00" + pixels) * 600)
    ) + chunk(b"IEND", b"")


def test_pdf(image):
    # Minimal one-page PDF with a real RGB image XObject, or a blank content stream.
    paint = b"q 112 0 0 74 10 15 cm /P Do Q" if image else b""
    stream = lambda data: b"<< /Length %d >>\nstream\n" % len(data) + data + b"\nendstream"
    resources = b"<< /XObject << /P 5 0 R >> >>" if image else b"<< >>"
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 180 180] /Resources " + resources + b" /Contents 4 0 R >>",
        stream(paint),
    ]
    if image:
        pixels = bytes.fromhex("126bc9 f2be3e 2ab38b") * 2
        objects.append(b"<< /Type /XObject /Subtype /Image /Width 3 /Height 2 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length %d >>\nstream\n" % len(pixels) + pixels + b"\nendstream")
    out = BytesIO()
    out.write(b"%PDF-1.4\n")
    positions = []
    for i, obj in enumerate(objects, start=1):
        positions.append(out.tell())
        out.write(b"%d 0 obj\n" % i + obj + b"\nendobj\n")
    xref = out.tell()
    out.write(b"xref\n0 %d\n0000000000 65535 f \n" % (len(objects) + 1))
    for offset in positions:
        out.write(b"%010d 00000 n \n" % offset)
    out.write(b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objects) + 1, xref))
    return out.getvalue()


def run_conversion(page, mime, name, payload, file_selector, button_selector, download_selector):
    page.locator(file_selector).set_input_files({"name": name, "mimeType": mime, "buffer": payload})
    expect(page.locator(button_selector)).to_be_enabled(timeout=25000)
    page.locator(button_selector).click()
    link = page.locator(download_selector).first
    expect(link).to_be_visible(timeout=30000)
    with page.expect_download() as saved:
        link.click()
    download = saved.value
    assert download.suggested_filename.endswith(".pmd"), download.suggested_filename
    content = Path(download.path()).read_bytes()
    assert len(content) > 512 and content.startswith(CFB_SIGNATURE), download.suggested_filename
    print("Saved", download.suggested_filename, len(content), "bytes")


def main():
    server, base = serve_dist() if len(sys.argv) == 1 else (None, sys.argv[1].rstrip("/"))
    with sync_playwright() as p:
        args = {"headless": True, "args": ["--no-sandbox"]}
        if binary := os.environ.get("PMD_TEST_CHROMIUM"):
            args["executable_path"] = binary
        browser = p.chromium.launch(**args)
        desktop = browser.new_context(accept_downloads=True, viewport={"width": 1366, "height": 810})
        page = desktop.new_page()
        page.goto(base + "/")
        expect(page.locator("[data-app-status]")).to_have_text("Ready offline", timeout=60000)
        manifest = page.request.get(base + "/manifest.webmanifest").json()
        assert manifest["display"] == "standalone"
        for icon in manifest["icons"]:
            response = page.request.get(base + icon["src"])
            assert response.ok
            png = response.body()
            assert png[:8] == b"\x89PNG\r\n\x1a\n"
            w, h = struct.unpack(">II", png[16:24])
            assert f"{w}x{h}" == icon["sizes"]
        session = desktop.new_cdp_session(page)
        result = session.send("Page.getInstallabilityErrors")
        assert not result.get("installabilityErrors"), result
        phone = browser.new_context(accept_downloads=True, **p.devices["Pixel 7"])
        phone_page = phone.new_page()
        phone_page.goto(base + "/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/")
        expect(phone_page.locator("[data-app-status]")).to_have_text("Ready offline", timeout=60000)
        if server:
            server.shutdown()
            server.server_close()
        desktop.set_offline(True)
        phone.set_offline(True)
        page.goto(base + "/pdf-to-pagemaker-7-pmd-converter/")
        page.locator("#pdf-input").set_input_files({"name":"offline.pdf","mimeType":"application/pdf","buffer":test_pdf(False)})
        expect(page.locator("#status-text")).to_contain_text("Internet verification is required")
        expect(page.locator("#convert-btn")).to_be_disabled()
        keys = page.evaluate("async () => { const names=await caches.keys(); const found=await caches.open(names.find(n=>n.startsWith('pmd-converter-offline-'))); return (await found.keys()).map(r=>r.url); }")
        assert not any("with-image.pdf" in k or "blank.pdf" in k or k.startswith("blob:") for k in keys)
        page.goto(base + "/about/")
        expect(page.get_by_role("heading", name="You’re offline")).to_be_visible()
        desktop.close()

        page = phone_page
        page.reload()
        page.locator("#img-input").set_input_files({"name":"offline.png","mimeType":"image/png","buffer":test_image()})
        expect(page.locator("#img-status-text")).to_contain_text("Internet verification is required")
        expect(page.locator("#img-convert-btn")).to_be_disabled()
        page.goto(base + "/pagemaker-7-blank-templates/")
        assert page.locator("h1").is_visible()
        with page.expect_download() as saved:
            page.locator('a[href="/downloads/templates/a4-portrait.pmd"][download]').first.click()
        assert Path(saved.value.path()).read_bytes().startswith(CFB_SIGNATURE)
        phone.close()
        browser.close()
        print("Installability, hosted offline conversion gate, app-cache scope and template download passed.")


if __name__ == "__main__":
    main()
