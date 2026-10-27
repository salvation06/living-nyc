"""Original Living NYC vector-style brand mark, rasterized for browser icons."""
from pathlib import Path
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parent.parent / 'public'
im = Image.new('RGBA', (512, 512))
d = ImageDraw.Draw(im)
d.rounded_rectangle((8, 8, 504, 504), radius=112, fill='#DF006C')
# A doorway/lowercase l and rising arrow: readable at sixteen pixels.
d.rounded_rectangle((132, 144, 197, 384), radius=10, fill='white')
d.line([(251, 258), (370, 139)], fill='white', width=42)
d.line([(274, 139), (370, 139), (370, 235)], fill='white', width=42, joint='curve')
im.save(out / 'living-nyc-icon.png')
im.resize((180, 180), Image.Resampling.LANCZOS).save(out / 'apple-touch-icon.png')
im.save(out / 'favicon.ico', sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
print('Created multi-resolution ICO, PNG and Apple touch icon.')
