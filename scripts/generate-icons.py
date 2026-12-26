"""Resize `extension/branding/logo.png` into MV3 toolbar icons (16 / 48 / 128 px)."""

from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "extension" / "branding" / "logo.png"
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


def resize_icon(master: Image.Image, size: int) -> Image.Image:
    """Multi-step downscale + light sharpen for crisp 16px toolbar icons."""
    steps = [128, 48, 32, size] if size <= 16 else [256, 128, size] if size <= 48 else [size]
    steps = [s for s in steps if s >= size]
    if not steps or steps[-1] != size:
        steps.append(size)
    out = master
    for target in steps:
        if out.size[0] == target:
            continue
        out = out.resize((target, target), Image.Resampling.LANCZOS)
    if size <= 16:
        out = out.filter(ImageFilter.UnsharpMask(radius=0.6, percent=90, threshold=2))
    return out


def main() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f"Brand asset not found: {SOURCE} (add extension/branding/logo.png)")

    master = square_rgba(Image.open(SOURCE).convert("RGBA"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for size in SIZES:
        resize_icon(master, size).save(OUT_DIR / f"icon-{size}.png")
    print(f"Wrote {len(SIZES)} icons from {SOURCE.relative_to(ROOT)} → {OUT_DIR.relative_to(ROOT)}")


if __name__ == "__main__":
    main()