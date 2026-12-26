"""Resize `cloak-shield.png` into MV3 toolbar icons (16 / 48 / 128 px)."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "cloak-shield.png"
OUT_DIR = ROOT / "extension" / "icons"
SIZES = (16, 48, 128)


def square_rgba(img: Image.Image) -> Image.Image:
    w, h = img.size
    if w == h:
        return img
    side = max(w, h)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - w) // 2, (side - h) // 2))
    return canvas


def main() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f"Brand asset not found: {SOURCE}")

    master = square_rgba(Image.open(SOURCE).convert("RGBA"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for size in SIZES:
        master.resize((size, size), Image.Resampling.LANCZOS).save(OUT_DIR / f"icon-{size}.png")
    print(f"Wrote {len(SIZES)} icons from {SOURCE.name} → {OUT_DIR}")


if __name__ == "__main__":
    main()