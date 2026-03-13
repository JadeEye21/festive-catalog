#!/usr/bin/env python3
"""Generate Android launcher icons from the R-arrow source image."""
import os
from PIL import Image
import numpy as np

SRC = "/Users/hdhagale001/.cursor/projects/Users-hdhagale001-Documents-Sandbox/assets/image-cf4d53e5-1226-452f-9aa5-ba0548bf8051.png"
RES_DIR = os.path.join(os.path.dirname(__file__), "..", "android", "app", "src", "main", "res")

EMERALD = (30, 58, 95)  # #1E3A5F navy blue

# Standard launcher icon sizes
MIPMAP_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

# Adaptive icon foreground (108dp at each density)
FOREGROUND_SIZES = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}


def recolor_image(img: Image.Image) -> Image.Image:
    """Replace dark pixels with emerald, keep light pixels white."""
    rgba = img.convert("RGBA")
    data = np.array(rgba, dtype=np.float64)

    r, g, b, a = data[:, :, 0], data[:, :, 1], data[:, :, 2], data[:, :, 3]
    luminance = 0.299 * r + 0.587 * g + 0.114 * b

    # dark_mask: pixels that are part of the R shape (dark)
    dark_mask = luminance < 128

    # Recolor dark pixels to emerald
    data[dark_mask, 0] = EMERALD[0]
    data[dark_mask, 1] = EMERALD[1]
    data[dark_mask, 2] = EMERALD[2]

    # Make light pixels white
    data[~dark_mask, 0] = 255
    data[~dark_mask, 1] = 255
    data[~dark_mask, 2] = 255

    return Image.fromarray(data.astype(np.uint8), "RGBA")


def make_icon(src_img: Image.Image, size: int, padding_pct: float = 0.06) -> Image.Image:
    """Create a square icon with the R centered with some padding."""
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    pad = int(size * padding_pct)
    inner = size - 2 * pad

    # Crop source to content (non-white bounding box)
    bbox = src_img.getbbox()
    if bbox:
        cropped = src_img.crop(bbox)
    else:
        cropped = src_img

    # Resize maintaining aspect ratio to fit within inner area
    cw, ch = cropped.size
    scale = min(inner / cw, inner / ch)
    new_w = int(cw * scale)
    new_h = int(ch * scale)
    resized = cropped.resize((new_w, new_h), Image.LANCZOS)

    # Center on canvas
    x = (size - new_w) // 2
    y = (size - new_h) // 2
    canvas.paste(resized, (x, y), resized)
    return canvas


def make_foreground(src_img: Image.Image, size: int) -> Image.Image:
    """Create adaptive icon foreground (108dp) with safe zone padding.
    The icon content goes in the center 66/108 of the canvas (safe zone = 18dp each side).
    """
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 0))  # transparent bg
    safe_zone = size * 18 / 108  # 18dp safe zone
    inner = size - 2 * safe_zone
    padding = inner * 0.02  # minimal padding for bigger logo
    draw_area = inner - 2 * padding

    bbox = src_img.getbbox()
    cropped = src_img.crop(bbox) if bbox else src_img

    cw, ch = cropped.size
    scale = min(draw_area / cw, draw_area / ch)
    new_w = int(cw * scale)
    new_h = int(ch * scale)
    resized = cropped.resize((new_w, new_h), Image.LANCZOS)

    x = (size - new_w) // 2
    y = (size - new_h) // 2
    canvas.paste(resized, (x, y), resized)
    return canvas


def main():
    import sys
    src_path = os.path.abspath(SRC)
    if not os.path.exists(src_path):
        print(f"Source image not found: {src_path}")
        sys.exit(1)

    src = Image.open(src_path)
    colored = recolor_image(src)
    print(f"Source: {src.size}, recolored to emerald")

    # Generate standard icons
    for folder, size in MIPMAP_SIZES.items():
        out_dir = os.path.join(RES_DIR, folder)
        os.makedirs(out_dir, exist_ok=True)

        icon = make_icon(colored, size, padding_pct=0.06)
        icon_rgb = icon.convert("RGB")

        path = os.path.join(out_dir, "ic_launcher.png")
        icon_rgb.save(path, "PNG")
        print(f"  {folder}/ic_launcher.png ({size}x{size})")

        path_round = os.path.join(out_dir, "ic_launcher_round.png")
        icon_rgb.save(path_round, "PNG")
        print(f"  {folder}/ic_launcher_round.png ({size}x{size})")

    # Generate adaptive foregrounds
    for folder, size in FOREGROUND_SIZES.items():
        out_dir = os.path.join(RES_DIR, folder)
        os.makedirs(out_dir, exist_ok=True)

        fg = make_foreground(colored, size)
        path = os.path.join(out_dir, "ic_launcher_foreground.png")
        fg.save(path, "PNG")
        print(f"  {folder}/ic_launcher_foreground.png ({size}x{size})")

    print("\nDone! All icons generated.")


if __name__ == "__main__":
    main()
