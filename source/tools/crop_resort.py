#!/usr/bin/env python3
"""Export the game's theme illustrations from the original art sheets."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MASTERS = ROOT / 'art' / 'resort'
ASSETS = ROOT / 'source' / 'assets'
ROWS = (
    ('classic', 'pirate', 'volcano', 'space'),
    ('west', 'arctic', 'fantasy', 'dino'),
)


def export_sheet(filename, prefix, size, alpha_range):
    low, high = alpha_range
    with Image.open(MASTERS / filename) as source:
        if source.size != (1536, 1024) or source.mode != 'RGBA':
            raise ValueError(f'Expected a 1536 × 1024 RGBA sheet for {filename}')
        for row, themes in enumerate(ROWS):
            for col, theme in enumerate(themes):
                tile = source.crop((384 * col, 512 * row, 384 * (col + 1), 512 * (row + 1)))
                if low:
                    # Lift the near-transparent haze in the detail master while keeping antialiased edges.
                    tile.putalpha(tile.getchannel('A').point(
                        lambda alpha: max(0, min(255, round(255 * (alpha - low) / (high - low))))))
                foreground = tile.getchannel('A').point(lambda alpha: 255 if alpha >= 30 else 0)
                bounds = foreground.getbbox()
                if bounds is None:
                    raise ValueError(f'Missing {theme} in {filename}')
                left, top, right, bottom = bounds
                tile = tile.crop((max(0, left - 5), max(0, top - 5),
                                  min(tile.width, right + 5), min(tile.height, bottom + 5)))
                tile.thumbnail(size, Image.Resampling.LANCZOS)
                output = ASSETS / f'{prefix}{theme}.webp'
                tile.save(output, 'WEBP', quality=84, alpha_quality=88, method=6)
                print(f'{output.name} {tile.width} × {tile.height}, {output.stat().st_size:,} bytes')


def export_grounds():
    with Image.open(MASTERS / 'grounds-master.png') as source:
        if source.size != (1536, 1024) or source.mode != 'RGB':
            raise ValueError('Expected a 1536 × 1024 RGB grounds master')
        for row, themes in enumerate(ROWS):
            for col, theme in enumerate(themes):
                # Discard the atlas seam before stretching the artwork to the game viewport.
                tile = source.crop((384 * col + 2, 512 * row + 2, 384 * (col + 1) - 2, 512 * (row + 1) - 2))
                tile.save(ASSETS / f'resort_grounds_{theme}.webp', 'WEBP', quality=82, method=6)


if __name__ == '__main__':
    # Course entrances blit from park sprites capped at 2× the 76 × 87 drawing area.
    export_sheet('architecture-master.png', 'resort_', (170, 196), (0, 255))
    export_sheet('details-master.png', 'resort_detail_', (192, 230), (183, 242))
    export_grounds()
