#!/usr/bin/env python3
"""
Recorta os 14 personagens das 3 sprite sheets do Tabacão Inchado,
remove o texto dos nomes embaixo e qualquer fundo branco residual
nas bordas (via flood-fill externo para preservar roupas brancas),
e salva cada personagem em public/assets/characters/<id>.png.
"""

from collections import deque
from pathlib import Path
from PIL import Image

SHEETS = [
    (
        Path("/home/antigravity/upload/1dafadad-e8eb-4706-b0ad-769a04343826/personagenstabacao.png"),
        ["ellen", "leon", "paulo", "nathan", "marcelle"],
    ),
    (
        Path("/home/antigravity/upload/1dafadad-e8eb-4706-b0ad-769a04343826/personagenstabacao2.png"),
        ["spin", "julio", "gustavo", "mian", "raul"],
    ),
    (
        Path("/home/antigravity/upload/1dafadad-e8eb-4706-b0ad-769a04343826/personagenstabacao3.png"),
        ["luiz", "ottho", "alvin", "guilherme"],
    ),
]

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "assets" / "characters"


def is_background_pixel(r: int, g: int, b: int, a: int) -> bool:
    if a < 20:
        return True
    if r >= 242 and g >= 242 and b >= 242:
        return True
    return False


def find_bands(flags: list[bool]) -> list[tuple[int, int]]:
    bands: list[tuple[int, int]] = []
    in_band = False
    start = 0
    for i, val in enumerate(flags):
        if val and not in_band:
            start = i
            in_band = True
        elif not val and in_band:
            bands.append((start, i - 1))
            in_band = False
    if in_band:
        bands.append((start, len(flags) - 1))
    return bands


def flood_remove_bg(img: Image.Image) -> Image.Image:
    """Remove exterior transparent/near-white background without touching interior white clothes."""
    im = img.convert("RGBA")
    w, h = im.size
    px = im.load()
    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not visited[y][x]:
            r, g, b, a = px[x, y]
            if is_background_pixel(r, g, b, a):
                visited[y][x] = True
                q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, a = px[nx, ny]
                if is_background_pixel(r, g, b, a):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    return im


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    extracted: list[tuple[str, Image.Image]] = []

    for sheet_path, names in SHEETS:
        if not sheet_path.exists():
            raise FileNotFoundError(f"Sprite sheet não encontrada: {sheet_path}")

        im = Image.open(sheet_path).convert("RGBA")
        w, h = im.size
        px = im.load()

        # Detect vertical band of characters (above the name text band)
        row_has = [
            sum(1 for x in range(w) if not is_background_pixel(*px[x, y])) > 5
            for y in range(h)
        ]
        y_bands = find_bands(row_has)
        if not y_bands:
            raise RuntimeError(f"Nenhuma banda vertical encontrada em {sheet_path.name}")
        y0, y1 = y_bands[0]

        # Detect horizontal bands of individual characters within the character row
        col_has = [
            sum(1 for y in range(y0, y1 + 1) if not is_background_pixel(*px[x, y])) > 2
            for x in range(w)
        ]
        x_bands = find_bands(col_has)
        if len(x_bands) != len(names):
            raise RuntimeError(
                f"{sheet_path.name}: esperava {len(names)} personagens, encontrou {len(x_bands)}: {x_bands}"
            )

        for name, (x0, x1) in zip(names, x_bands):
            pad = 2
            crop_box = (
                max(0, x0 - pad),
                max(0, y0 - pad),
                min(w, x1 + pad + 1),
                min(h, y1 + pad + 1),
            )
            sprite = flood_remove_bg(im.crop(crop_box))
            bbox = sprite.getbbox()
            if bbox:
                sprite = sprite.crop(bbox)
            extracted.append((name, sprite))

    # Normalize all sprites onto a consistent bottom-aligned transparent canvas
    max_w = max(s.width for _, s in extracted)
    max_h = max(s.height for _, s in extracted)
    canvas_w = max_w + 8
    canvas_h = max_h + 8

    for name, sprite in extracted:
        canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
        offset_x = (canvas_w - sprite.width) // 2
        offset_y = canvas_h - sprite.height  # Bottom-aligned so characters stand flush on the counter
        canvas.paste(sprite, (offset_x, offset_y), sprite)
        out_path = OUT_DIR / f"{name}.png"
        canvas.save(out_path, "PNG")
        print(f"Saved {out_path.name}: sprite={sprite.size} -> canvas={canvas.size}")


if __name__ == "__main__":
    main()
