# Reverse converter 3D artwork

The nine transparent illustrations in `public/media/tool-cards/reverse-*.webp` were rendered from original beveled mesh document, arrow, and graphic tile geometry in Blender. Each color and label identifies its exact input and output; they use the same WebP in both themes. No external stock assets or Adobe executables are included. The generated images are each under 20 KB.

With Blender 4.x, DejaVu Sans Bold (or set REVERSE_FONT_PATH to your font), and ImageMagick installed, render and package the source:

```sh
mkdir -p /tmp/pmd-art
blender -b -t 4 --python scripts/brand-art/render-reverse.py -- /tmp/pmd-art
for f in /tmp/pmd-art/reverse-*.png; do
  stem=$(basename "$f" .png)
  magick -size 960x480 xc:none "$f" -geometry +326+36 -compose over -composite -strip -define webp:method=6 -define webp:alpha-quality=100 -quality 84 "public/media/tool-cards/$stem.webp"
done
```

Retain the transparent canvas; the homepage uses a masked background and the hero applies a subtle overlay for text contrast. These are rendered 3D raster images, not SVG stand-ins.
