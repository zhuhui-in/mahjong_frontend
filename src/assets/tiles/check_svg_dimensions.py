#!/usr/bin/env python3
"""Check that all SVG files in the project root have the same width and height."""

import re
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent

# Match width="N" or height="N" (order-independent); or viewBox="0 0 W H"
NUM_RE = r"(\d+(?:\.\d+)?)"
WIDTH_RE = re.compile(r'\bwidth\s*=\s*["\']' + NUM_RE + r'["\']')
HEIGHT_RE = re.compile(r'\bheight\s*=\s*["\']' + NUM_RE + r'["\']')
VIEWBOX_RE = re.compile(r'\bviewBox\s*=\s*["\']\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)\s*["\']')


def get_svg_dimensions(path: Path) -> tuple[float, float] | None:
    """Read an SVG file and return (width, height) or None if unparseable."""
    try:
        text = path.read_text(encoding="utf-8")
    except Exception as e:
        print(f"  Failed to read {path.name}: {e}")
        return None

    # Prefer width/height attributes (order-independent)
    w_m = WIDTH_RE.search(text)
    h_m = HEIGHT_RE.search(text)
    if w_m and h_m:
        return float(w_m.group(1)), float(h_m.group(1))

    # Fallback: viewBox "0 0 width height"
    m = VIEWBOX_RE.search(text)
    if m:
        return float(m.group(1)), float(m.group(2))

    print(f"  No width/height or viewBox found in {path.name}")
    return None


def check_svg_dimensions(root: Path | None = None) -> bool:
    """
    Check whether all SVGs in the given directory have the same width and height.

    Args:
        root: Directory to scan; defaults to the directory containing this script.

    Returns:
        True if all SVGs have the same dimensions (or there are no SVGs),
        False otherwise.
    """
    root = root or SCRIPT_DIR
    svg_files = sorted(root.glob("*.svg"))

    if not svg_files:
        print("No SVG files found.")
        return True

    dims_by_file: dict[str, tuple[float, float]] = {}
    for path in svg_files:
        d = get_svg_dimensions(path)
        if d is not None:
            dims_by_file[path.name] = d

    if not dims_by_file:
        return False

    first = next(iter(dims_by_file.values()))
    same = all(d == first for d in dims_by_file.values())

    if same:
        w, h = first
        print(f"All {len(dims_by_file)} SVGs have the same dimensions: {w} x {h}")
        return True

    # Report mismatches
    print(f"Dimension mismatch across {len(dims_by_file)} SVGs.\n")
    by_dims: dict[tuple[float, float], list[str]] = {}
    for name, d in dims_by_file.items():
        by_dims.setdefault(d, []).append(name)
    for (w, h), names in sorted(by_dims.items(), key=lambda x: (-len(x[1]), x[0])):
        print(f"  {w} x {h}: {', '.join(sorted(names))}")
    return False


if __name__ == "__main__":
    ok = check_svg_dimensions()
    exit(0 if ok else 1)
