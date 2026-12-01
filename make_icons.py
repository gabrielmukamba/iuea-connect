# Makes the app icons for IUEA Connect from your logo.
# Run once, inside your iuea-connect folder:   python make_icons.py
# If it says Pillow is missing, run:            pip install pillow
from PIL import Image
import os

SRC = os.path.join("images", "iuea-logo.png")
os.makedirs("icons", exist_ok=True)
logo = Image.open(SRC).convert("RGBA")

def make(size, pad, name):
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    inner = int(size * (1 - 2 * pad))
    ratio = min(inner / logo.width, inner / logo.height)
    w, h = max(1, int(logo.width * ratio)), max(1, int(logo.height * ratio))
    img = logo.resize((w, h), Image.LANCZOS)
    canvas.paste(img, ((size - w) // 2, (size - h) // 2), img)
    canvas.convert("RGB").save(os.path.join("icons", name), optimize=True)
    print("made icons/" + name)

make(192, 0.10, "icon-192.png")
make(512, 0.10, "icon-512.png")
make(512, 0.22, "icon-maskable-512.png")   # extra space so round or squircle masks never cut the logo
make(180, 0.10, "apple-touch-icon.png")    # iPhone and iPad home screen