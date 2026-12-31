"""Convert supplied RGB previews to reusable transparent sprites (Pillow/scipy)."""
from pathlib import Path
import shutil
import numpy as np
from PIL import Image
from scipy import ndimage

SOURCE = Path('/home/user/новые-ассеты')
DESTINATION = Path(__file__).resolve().parents[1] / 'public/images'


def remove_connected_background(image):
    rgb = np.asarray(image.convert('RGB')).astype(np.int16)
    # Background is a vertical gradient. Robust per-row edge samples preserve it.
    edge = np.concatenate((rgb[:, :12], rgb[:, -12:]), axis=1)
    background = np.median(edge, axis=1)
    distance = np.max(np.abs(rgb - background[:, None, :]), axis=2)
    candidates = distance <= 10
    labels, _ = ndimage.label(candidates)
    borders = np.unique(np.concatenate((labels[0], labels[-1], labels[:, 0], labels[:, -1])))
    borders = borders[borders != 0]
    alpha = np.where(np.isin(labels, borders), 0, 255).astype(np.uint8)
    rgba = np.dstack((rgb.astype(np.uint8), alpha))
    result = Image.fromarray(rgba)
    bounds = result.getbbox()
    if not bounds:
        raise ValueError('No foreground found')
    return result.crop(bounds)


def prepare(source=SOURCE, destination=DESTINATION):
    destination.mkdir(parents=True, exist_ok=True)
    for name, output in [('winter-menu-1920x1024.png', 'courtyard.png'),
                         ('winter-room-1920x1024.png', 'room.png')]:
        shutil.copy2(source / name, destination / output)
    for name, output in [('ded-moroz-preview.png', 'ded-moroz.png'),
                         ('mama-preview.png', 'mama.png')]:
        with Image.open(source / name) as image:
            result = remove_connected_background(image)
            result.save(destination / output, optimize=True)
            print(output, result.size, 'transparent PNG')


if __name__ == '__main__':
    prepare()
