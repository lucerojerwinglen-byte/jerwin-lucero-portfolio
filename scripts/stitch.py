# Dev helper: put two full-page screenshots side by side, cut into tall strips for reading.
import sys
from PIL import Image
a, b, out, strip = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
A, B = Image.open(a), Image.open(b)
w = A.width + B.width + 20
h = max(A.height, B.height)
canvas = Image.new("RGB", (w, h), "red")
canvas.paste(A, (0, 0)); canvas.paste(B, (A.width + 20, 0))
for i, y in enumerate(range(0, h, strip)):
    canvas.crop((0, y, w, min(h, y + strip))).save(f"{out}-{i}.png")
    print(f"{out}-{i}.png", A.size, B.size)
