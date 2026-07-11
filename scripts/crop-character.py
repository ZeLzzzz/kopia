# Potong sprite karakter dari gambar referensi Gemini (ber-label, latar putih)
# jadi frame transparan siap pakai di game. Dua sheet sumber:
#   sheet 1 -> idle (depan diam) + walk 1/2/3 (samping, hadap kanan)
#   sheet 2 -> front 1..4 (jalan turun) + back 1..4 (jalan naik)
# Hadap kiri = cermin frame samping (dibalik via CSS scaleX(-1) di StoryWalk).
#
# Jalankan sekali: python scripts/crop-character.py
# Output -> public/characters/*.png
#
# Sheet 2 pixel-scale-nya ~2x sheet 1, jadi tiap sheet diskalakan agar frame
# acuannya setinggi TARGET_H — karakter tak berubah ukuran saat belok. Bbox &
# angka ini dari analisis proyeksi baris/kolom; sesuaikan bila ganti gambar.

from collections import deque
from pathlib import Path
from PIL import Image

DL = Path.home() / "Downloads"
TARGET_H = 353   # tinggi karakter acuan (px). ponytail: knob ukuran antar-arah
PAD = 4          # padding crop biar tepi sprite tak terpotong
WHITE = 205      # ambang "putih/abu terang" -> latar (knob halo)

SHEETS = [
    {
        "src": DL / "Gemini_Generated_Image_piuagvpiuagvpiua.png",
        "ref": "idle",  # frame acuan tinggi
        "frames": {
            "idle":   (908, 188, 1121, 534),
            "walk-1": (503, 977, 692, 1331),
            "walk-2": (902, 977, 1093, 1331),
            "walk-3": (1291, 977, 1493, 1331),
        },
    },
    {
        "src": DL / "Gemini_Generated_Image_ue92rtue92rtue92.png",
        "ref": "front-1",
        "frames": {
            "front-1": (126, 160, 453, 960),
            "front-2": (558, 160, 887, 960),
            "front-3": (996, 160, 1325, 960),
            "front-4": (1423, 160, 1752, 960),
            "back-1":  (1901, 160, 2232, 960),
            "back-2":  (2303, 160, 2637, 960),
            "back-3":  (2704, 160, 3041, 960),
            "back-4":  (3125, 160, 3453, 960),
        },
    },
]

def to_transparent(im):
    """Latar transparan via flood-fill dari SEMUA tepi (multi-titik): teks label
    bisa membendung latar dari satu sudut, jadi seed tiap piksel pinggir. Putih
    di dalam sprite (sepatu, mata) aman karena tak nyambung ke tepi."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    def fillable(x, y):
        r, g, b, _ = px[x, y]
        return r > WHITE and g > WHITE and b > WHITE
    seen = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if fillable(x, y): q.append((x, y)); seen[y][x] = True
    for y in range(h):
        for x in (0, w - 1):
            if fillable(x, y) and not seen[y][x]: q.append((x, y)); seen[y][x] = True
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and fillable(nx, ny):
                seen[ny][nx] = True; q.append((nx, ny))
    return im

def keep_largest(im):
    """Sisakan hanya komponen non-transparan terbesar (badan karakter);
    buang pulau kecil seperti sisa teks label di atas frame."""
    px = im.load()
    w, h = im.size
    comp = [[-1] * w for _ in range(h)]
    best_id, best_size, cid = -1, 0, 0
    for sy in range(h):
        for sx in range(w):
            if px[sx, sy][3] == 0 or comp[sy][sx] != -1:
                continue
            q = deque([(sx, sy)]); comp[sy][sx] = cid; size = 0
            while q:
                x, y = q.popleft(); size += 1
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and comp[ny][nx] == -1 and px[nx, ny][3] != 0:
                        comp[ny][nx] = cid; q.append((nx, ny))
            if size > best_size: best_size, best_id = size, cid
            cid += 1
    for y in range(h):
        for x in range(w):
            if comp[y][x] != best_id:
                px[x, y] = (0, 0, 0, 0)
    return im

def main():
    out_dir = Path(__file__).resolve().parent.parent / "public" / "characters"
    out_dir.mkdir(parents=True, exist_ok=True)

    cut = {}  # name -> RGBA trimmed & scaled
    for sheet in SHEETS:
        im = Image.open(sheet["src"])
        W, H = im.size
        raw = {}
        for name, (x1, y1, x2, y2) in sheet["frames"].items():
            box = (max(0, x1 - PAD), max(0, y1 - PAD), min(W, x2 + PAD), min(H, y2 + PAD))
            f = keep_largest(to_transparent(im.crop(box)))
            raw[name] = f.crop(f.getbbox())  # rapatkan ke isi
        # skala sheet supaya frame acuan setinggi TARGET_H
        scale = TARGET_H / raw[sheet["ref"]].height
        for name, f in raw.items():
            if abs(scale - 1) > 0.01:
                f = f.resize((max(1, round(f.width * scale)),
                              max(1, round(f.height * scale))), Image.LANCZOS)
            cut[name] = f

    # Kanvas seragam semua frame, sprite ditempel bawah-tengah -> kaki di dasar
    # kanvas untuk SEMUA arah (sejajar & tak "loncat" saat animasi).
    cw = max(f.width for f in cut.values())
    ch = max(f.height for f in cut.values())
    for name, f in cut.items():
        canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        canvas.paste(f, ((cw - f.width) // 2, ch - f.height), f)
        canvas.save(out_dir / f"{name}.png")
    print(f"saved {len(cut)} frames to {out_dir}  canvas={cw}x{ch}")

if __name__ == "__main__":
    main()
