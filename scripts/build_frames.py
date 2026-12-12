"""
Frame-processing pipeline for the cinematic scroll portfolio.

Supports two modes:
1. 4-pose photo mode (when only still pose images are available):
   python3 scripts/build_frames.py --poses shot1.jpg shot2.jpg shot3.jpg shot4.jpg
2. Extracted video frames mode (240 sequential PNG/JPG frames in a directory):
   python3 scripts/build_frames.py --frames-dir path/to/extracted_frames --cuts 0 60 119 179 240
"""

import argparse
import json
import os
import numpy as np
from PIL import Image, ImageFilter

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "frames")
W, H = 1600, 900

POSES_SPEC = [
    {"from": 0, "to": 59, "height_frac": 0.92, "pan_x": (12, 0), "zoom": (1.0, 1.035), "bob_y": (4, 0)},
    {"from": 60, "to": 118, "height_frac": 0.94, "pan_x": (-10, 4), "zoom": (0.99, 1.03), "bob_y": (6, 0)},
    {"from": 119, "to": 178, "height_frac": 0.90, "pan_x": (8, -4), "zoom": (1.0, 1.03), "bob_y": (4, 0)},
    {"from": 179, "to": 239, "height_frac": 0.92, "pan_x": (-6, 6), "zoom": (0.99, 1.035), "bob_y": (5, 0)},
]


def remove_white_bg(pil_img: Image.Image) -> Image.Image:
    rgb = np.array(pil_img.convert("RGB"), dtype=np.float32)
    cmin = rgb.min(axis=2)
    cmax = rgb.max(axis=2)
    dist = np.maximum(255.0 - cmin, cmax - cmin)
    alpha = np.clip((dist - 14.0) / 26.0, 0.0, 1.0)

    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8))
    eroded = alpha_img.filter(ImageFilter.MinFilter(5))
    alpha_blend = 0.25 * np.array(alpha_img, dtype=np.float32) / 255.0 + 0.75 * np.array(eroded, dtype=np.float32) / 255.0
    blurred = Image.fromarray((np.clip(alpha_blend, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    a = np.array(blurred, dtype=np.float32) / 255.0
    a = np.clip((a - 0.14) / 0.86, 0.0, 1.0) ** 1.4

    lum = rgb.mean(axis=2)
    edge = a < 0.95
    a[edge] *= 1.0 - 0.8 * np.clip((lum[edge] - 150.0) / 70.0, 0.0, 1.0)
    mask = a > 0.05
    a3 = a[..., None]
    out_rgb = rgb.copy()
    out_rgb[mask] = np.clip((rgb[mask] - (1.0 - a3[mask]) * 255.0) / a3[mask], 0.0, 255.0)

    rgba = np.dstack([out_rgb.astype(np.uint8), (np.clip(a, 0, 1) * 255).astype(np.uint8)])
    return Image.fromarray(rgba)


def ease_io(t: float) -> float:
    return float(0.5 - 0.5 * np.cos(np.pi * t))


def place_in_virtual(fg: Image.Image, height_frac: float, zoom: float, dx: float, dy: float) -> Image.Image:
    bbox = fg.getbbox()
    if bbox:
        fg = fg.crop(bbox)
    fw, fh = fg.size
    target_h = int(round(H * height_frac * zoom))
    target_w = int(round(fw * (target_h / fh)))
    resized = fg.resize((target_w, target_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = int(round((W - target_w) / 2 + dx))
    py = int(round(H - target_h + dy))
    canvas.paste(resized, (px, py), resized)
    return canvas


def save_shot(f_start: int, f_end: int, rendered: list[Image.Image]) -> dict:
    ux0, uy0, ux1, uy1 = W, H, 0, 0
    cx_val = 0.5
    for k, frame in enumerate(rendered):
        alpha = np.array(frame)[:, :, 3]
        ys, xs = np.where(alpha > 6)
        if len(xs) > 0:
            ux0 = min(ux0, int(xs.min()))
            uy0 = min(uy0, int(ys.min()))
            ux1 = max(ux1, int(xs.max()) + 1)
            uy1 = max(uy1, int(ys.max()) + 1)
        if k == len(rendered) // 2:
            top_a = alpha[: int(H * 0.45), :].astype(np.float64)
            w_sum = top_a.sum()
            if w_sum > 0:
                cx_val = float((top_a * np.arange(W, dtype=np.float64)[None, :]).sum() / w_sum / W)

    for k, frame in enumerate(rendered):
        idx = f_start + k
        cropped = frame.crop((ux0, uy0, ux1, uy1))
        cropped.save(os.path.join(OUT_DIR, "lg", f"f{idx:03d}.webp"), "WEBP", quality=80, method=4)
        sm_w, sm_h = max(1, cropped.width // 2), max(1, cropped.height // 2)
        cropped.resize((sm_w, sm_h), Image.Resampling.LANCZOS).save(
            os.path.join(OUT_DIR, "sm", f"f{idx:03d}.webp"), "WEBP", quality=78, method=4
        )

    return {"from": f_start, "to": f_end, "box": [ux0, uy0, ux1 - ux0, uy1 - uy0], "cx": round(cx_val, 4)}


def main():
    parser = argparse.ArgumentParser(description="Build transparent WebP frames and manifest.json")
    parser.add_argument("--poses", nargs=4, help="4 pose image paths for shots 1..4")
    parser.add_argument("--frames-dir", help="Directory of sequential extracted video frames (f000.png ...)")
    parser.add_argument("--cuts", nargs=5, type=int, default=[0, 60, 119, 179, 240], help="Shot start/end boundaries")
    args = parser.parse_args()

    os.makedirs(os.path.join(OUT_DIR, "lg"), exist_ok=True)
    os.makedirs(os.path.join(OUT_DIR, "sm"), exist_ok=True)

    manifest_shots = []
    if args.poses:
        for spec, path in zip(POSES_SPEC, args.poses):
            fg = remove_white_bg(Image.open(path))
            n_frames = spec["to"] - spec["from"] + 1
            rendered = []
            for k in range(n_frames):
                t = ease_io(k / max(1, n_frames - 1))
                z = spec["zoom"][0] + (spec["zoom"][1] - spec["zoom"][0]) * t
                dx = spec["pan_x"][0] + (spec["pan_x"][1] - spec["pan_x"][0]) * t
                dy = spec["bob_y"][0] + (spec["bob_y"][1] - spec["bob_y"][0]) * t
                rendered.append(place_in_virtual(fg, spec["height_frac"], z, dx, dy))
            manifest_shots.append(save_shot(spec["from"], spec["to"], rendered))
        count = 240
    elif args.frames_dir:
        files = sorted(f for f in os.listdir(args.frames_dir) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")))
        count = len(files)
        for s_idx in range(len(args.cuts) - 1):
            a, b = args.cuts[s_idx], args.cuts[s_idx + 1] - 1
            rendered = []
            for i in range(a, b + 1):
                fg = remove_white_bg(Image.open(os.path.join(args.frames_dir, files[i])))
                rendered.append(fg.resize((W, H), Image.Resampling.LANCZOS))
            manifest_shots.append(save_shot(a, b, rendered))
    else:
        parser.error("Provide either --poses (4 images) or --frames-dir")

    with open(os.path.join(OUT_DIR, "manifest.json"), "w") as f:
        json.dump({"w": W, "h": H, "count": count, "shots": manifest_shots}, f)


if __name__ == "__main__":
    main()
