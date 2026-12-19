import sys
from PIL import Image
src, dst, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
for f in range(1, n + 1):
    ch = []
    for i, ior in enumerate(["2.407", "2.419", "2.451"]):
        ch.append(Image.open(f"{src}/ior{ior}_{f:04d}.png").convert("RGB").split()[i])
    Image.merge("RGB", ch).save(f"{dst}/{f:04d}.jpg", quality=93)
