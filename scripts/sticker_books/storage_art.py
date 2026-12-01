"""Source photo clipping for storage, wardrobes and dress-up stickers."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]


def piece(sticker_id, label, file, box, target, fit=False, folder='storage_dress'):
    image_path = f'images/{folder}/{file}.png'
    with Image.open(ROOT / image_path) as image:
        sheet_size = list(image.size)
        alpha = image.getchannel('A').crop(box)
        bounds = alpha.point(lambda value: 255 if value > 150 else 0).getbbox()

    assert bounds, (file, sticker_id)
    left, top, right, bottom = box
    x0, y0, x1, y1 = bounds
    x0, y0 = max(0, x0 - 2), max(0, y0 - 2)
    x1, y1 = min(right - left, x1 + 2), min(bottom - top, y1 + 2)
    width, height = x1 - x0, y1 - y0

    x, y, size, axis = target
    if isinstance(axis, (float, int)):
        target_width, target_height = size, axis
    elif axis == 'w':
        target_width, target_height = size, size * height / width
    else:
        target_width, target_height = size * width / height, size
    assert x >= 0 and y >= 0 and x + target_width <= 1536 and y + target_height <= 1024, sticker_id

    sticker = {
        'id': sticker_id,
        'label': label,
        'image': './' + image_path,
        'sheet': sheet_size,
        'crop': [left + x0, top + y0, width, height],
        'target': [x / 1536, y / 1024, target_width / 1536, target_height / 1024],
    }
    if fit:
        sticker['fit'] = True
    return sticker
