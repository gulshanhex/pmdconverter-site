"""Build and verify the Studio gallery's vector print masters.

Run after generate-starter-designs.mjs. Dependencies: playwright (Chromium),
reportlab, pillow, pymupdf and pypdf. PRINT_FONT_DIR points to Arial, Times New
Roman and Courier New TTF families (regular, bold, italic and bold italic).
PRINT_CMYK_PROFILE selects the destination ICC; defaults use the macOS fonts
and Generic CMYK profile. CHROMIUM_EXECUTABLE may select a system Chromium.
"""

from pathlib import Path
import io, json, os, re, functools
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image, ImageCms
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter
from pypdf.generic import (
    NameObject,
    TextStringObject,
    NumberObject,
    ArrayObject,
    DictionaryObject,
    DecodedStreamObject,
    RectangleObject,
)
import pymupdf as fitz

root = Path(__file__).resolve().parents[1]
output = root / "public/downloads/publications"
output.mkdir(exist_ok=True, parents=True)
families = json.loads((root / "public/assets/designs/catalog.json").read_text())[
    "designs"
]
fontdir = Path(os.environ.get("PRINT_FONT_DIR", "/System/Library/Fonts/Supplemental"))
for family in ["Arial", "Times New Roman", "Courier New", "Georgia", "Trebuchet MS"]:
    for suffix in ["", " Bold", " Italic", " Bold Italic"]:
        pdfmetrics.registerFont(
            TTFont(family + suffix, str(fontdir / (family + suffix + ".ttf")))
        )
profile_path = Path(
    os.environ.get(
        "PRINT_CMYK_PROFILE",
        "/System/Library/ColorSync/Profiles/Generic CMYK Profile.icc",
    )
)
icc = profile_path.read_bytes()
profile_name = ImageCms.getProfileDescription(
    ImageCms.ImageCmsProfile(io.BytesIO(icc))
).strip()
transform = ImageCms.buildTransformFromOpenProfiles(
    ImageCms.createProfile("sRGB"),
    ImageCms.ImageCmsProfile(io.BytesIO(icc)),
    "RGB",
    "CMYK",
)


@functools.lru_cache(maxsize=None)
def cmyk(colour):
    rgb = tuple(bytes.fromhex(colour.lstrip("#")))
    return tuple(
        v / 255
        for v in ImageCms.applyTransform(
            Image.new("RGB", (1, 1), rgb), transform
        ).getpixel((0, 0))
    )


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root))
Thread(target=server.serve_forever, daemon=True).start()


@functools.lru_cache(maxsize=32)
def print_photo(key):
    with Image.open(root / "public/media/publications" / (key + ".jpg")) as im:
        converted = ImageCms.applyTransform(im.convert("RGB"), transform)
        result = io.BytesIO()
        converted.save(result, "JPEG", quality=94, subsampling=0)
        return result.getvalue(), im.size


def draw_photo(c, layer, W, H, bleed):
    x, y, w, h = (layer[k] for k in ("x", "y", "width", "height"))
    data, (iw, ih) = print_photo(layer["assetId"])
    # The canvas uses a centred cover crop. Extend the photograph at trim edges
    # by reserving the same bleed in its source frame on the press master.
    left = bleed if abs(x) < .02 else 0
    right = bleed if abs(x+w-W) < .02 else 0
    top = bleed if abs(y) < .02 else 0
    bottom = bleed if abs(y+h-H) < .02 else 0
    x -= left; y -= top; w += left+right; h += top+bottom
    crop = layer["crop"]
    scale = max(w / (iw*crop["width"]), h / (ih*crop["height"]))
    dw, dh = iw*scale, ih*scale
    centre_x = crop["x"] + crop["width"]/2
    centre_y = crop["y"] + crop["height"]/2
    c.saveState()
    path = c.beginPath(); path.rect(x, H-y-h, w, h)
    c.clipPath(path, stroke=0)
    c.drawImage(ImageReader(io.BytesIO(data)), x+w/2-dw*centre_x,
                H-y-h/2-dh*(1-centre_y), dw, dh)
    c.restoreState()


def make_pdf(d, lines, output):
    doc = d["document"]
    W, H = doc["item"]["width"], doc["item"]["height"]
    B = 3 * mm
    stream = io.BytesIO()
    c = Canvas(
        stream,
        pagesize=(W + 2 * B, H + 2 * B),
        initialFontName="Arial",
        pageCompression=1,
        invariant=1,
    )
    for p in doc["pages"]:
        c.saveState()
        c.translate(B, B)
        for l in p["layers"]:
            x, y, w, h = [l[k] for k in ["x", "y", "width", "height"]]
            if l["type"] == "text":
                font = (
                    l["fontFamily"]
                    + (" Bold" if l["bold"] else "")
                    + (" Italic" if l["italic"] else "")
                )
                f = l["fontSize"]
                colour = cmyk(l["fill"])
                if f < 12 and max(bytes.fromhex(l["fill"][1:])) < 90:
                    colour = (0, 0, 0, 0.94)
                c.setFillColorCMYK(*colour)
                for line in lines[l["id"]]:
                    t = line["s"]
                    off = {
                        "center": (w - line["w"]) / 2,
                        "right": w - line["w"],
                        "left": 0,
                    }[l["align"]]
                    if not t:
                        continue
                    obj = c.beginText(x + off, H - y - line["baseline"])
                    obj.setFont(font, f)
                    advance = pdfmetrics.stringWidth(t, font, f)
                    if advance:
                        obj.setHorizScale(100 * line["w"] / advance)
                    obj.textOut(t)
                    c.drawText(obj)
            elif l["type"] == "image":
                draw_photo(c, l, W, H, B)
            else:
                a = l["rotation"]
                t = l["strokeWidth"]
                filled = l["fillEnabled"]
                shape = l["shape"]
                # Extend all trim-touching background blocks into the actual 3 mm bleed.
                if shape == "rect" and a == 0 and filled and not t:
                    if abs(x + w - W) < 0.02:
                        w += B
                    if abs(y + h - H) < 0.02:
                        h += B
                    if abs(x) < 0.02:
                        x -= B
                        w += B
                    if abs(y) < 0.02:
                        y -= B
                        h += B
                c.saveState()
                c.translate(x + w / 2, H - y - h / 2)
                c.rotate(-a)
                c.setFillColorCMYK(*cmyk(l["fill"]))
                c.setStrokeColorCMYK(*cmyk(l["stroke"]))
                c.setLineWidth(t)
                if shape == "rect":
                    c.rect(
                        -w / 2 + t / 2,
                        -h / 2 + t / 2,
                        w - t,
                        h - t,
                        stroke=bool(t),
                        fill=filled,
                    )
                elif shape == "ellipse":
                    c.ellipse(
                        -w / 2 + t / 2,
                        -h / 2 + t / 2,
                        w / 2 - t / 2,
                        h / 2 - t / 2,
                        stroke=bool(t),
                        fill=filled,
                    )
                else:
                    raise ValueError(shape)
                c.restoreState()
        c.restoreState()
        c.showPage()
    c.save()
    stream.seek(0)
    writer = PdfWriter()
    writer.append(PdfReader(stream))
    writer.add_metadata(
        {
            "/Title": doc["title"] + " | " + d["label"],
            "/Subject": d["category"] + " / " + d["purpose"],
        }
    )
    profile = DecodedStreamObject()
    profile.set_data(icc)
    profile[NameObject("/N")] = NumberObject(4)
    profile_ref = writer._add_object(profile.flate_encode())
    intent = DictionaryObject(
        {
            NameObject("/Type"): NameObject("/OutputIntent"),
            NameObject("/S"): NameObject("/GTS_PDFX"),
            NameObject("/OutputConditionIdentifier"): TextStringObject(profile_name),
            NameObject("/Info"): TextStringObject(profile_name),
            NameObject("/DestOutputProfile"): profile_ref,
        }
    )
    writer.root_object[NameObject("/OutputIntents")] = ArrayObject(
        [writer._add_object(intent)]
    )
    for pg in writer.pages:
        pg.trimbox = RectangleObject([B, B, W + B, H + B])
        pg.bleedbox = pg.mediabox
    writer.write(output)
    reader = PdfReader(output)
    assert len(reader.pages) == len(doc["pages"])
    assert len(
        reader.trailer["/Root"]["/OutputIntents"][0]
        .get_object()["/DestOutputProfile"]
        .get_data()
    ) == len(icc)
    with fitz.open(output) as verified:
        for i, (p, pg) in enumerate(zip(doc["pages"], verified)):
            assert (
                abs(pg.trimbox.width - W) < 0.03 and abs(pg.trimbox.height - H) < 0.03
            )
            assert abs(pg.bleedbox.width - pg.trimbox.width - 6 * mm) < 0.03
            for item in pg.get_fonts():
                assert verified.extract_font(item[0])[3], (d["id"], item)
            # Check every visible text line survives PDF generation, including both sides.
            words = re.sub(r"\s", "", pg.get_text())
            for layer in p["layers"]:
                if layer["type"] == "text":
                    for line in lines[layer["id"]]:
                        needle = re.sub(r"\s", "", line["s"])
                        assert needle in words, (d["id"], needle)


measure = """async doc=>{
 const {wrapText}=await import('/src/features/studio/renderer.js');
 const ctx=document.createElement('canvas').getContext('2d'),lines={},over=[];
 for(const pg of doc.pages){
   const rects=[];
   for(const l of pg.layers.filter(x=>x.type==='text')){
    ctx.font=(l.italic?'italic ':'')+(l.bold?'bold ':'')+l.fontSize+'px "'+l.fontFamily+'"';
    const strings=wrapText(ctx,l.text,l.width);
    ctx.textBaseline='top';const top=ctx.measureText('Hg').alphabeticBaseline;
    ctx.textBaseline='alphabetic';
    lines[l.id]=strings.map((s,i)=>{
     const m=ctx.measureText(s),w=m.width,baseline=-top+i*l.fontSize*l.lineHeight;
     const x=l.x+(l.align==='center'?(l.width-w)/2:l.align==='right'?l.width-w:0);
     if(s)rects.push({id:l.id,s,x,y:l.y+baseline-m.actualBoundingBoxAscent,w,h:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent});
     return {s,w,baseline};
    });
   }
   for(let i=0;i<rects.length;i++)for(const b of rects.slice(i+1)){
    const a=rects[i];if(a.id!==b.id && Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1 && Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1)over.push([a.s,b.s]);
   }
 }
 return {lines,over}
}"""
records = []
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_EXECUTABLE"), headless=True
        )
        page = browser.new_page()
        page.goto("http://127.0.0.1:" + str(server.server_port))
        for family in families:
            for d in [
                family,
                json.loads(
                    (
                        root
                        / "public/assets/designs/editions"
                        / (family["alternate"]["id"] + ".json")
                    ).read_text()
                ),
            ]:
                result = page.evaluate(measure, d["document"])
                if result["over"]:
                    raise ValueError((d["id"], result["over"]))
                make_pdf(d, result["lines"], output / (d["id"] + ".pdf"))
                records.append(d)
finally:
    server.shutdown()
    server.server_close()
print(
    "Validated",
    len(records),
    "PDFs and",
    sum(d["sideCount"] for d in records),
    "printed sides.",
)
