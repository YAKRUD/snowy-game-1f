"""Asset boundaries verified once as part of the update suite."""
from pathlib import Path
import importlib.util
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('prepare', root / 'tools/prepare_assets.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
for original, output in [('ded-moroz-preview.png', 'ded-moroz.png'), ('mama-preview.png', 'mama.png')]:
    with Image.open('/home/user/новые-ассеты/' + original) as image:
        generated = module.remove_connected_background(image)
    stored = Image.open(root / 'public/images' / output)
    assert generated.tobytes() == stored.tobytes()
    alpha = np.asarray(stored)[:, :, 3]
    assert alpha[0, 0] == 0 and alpha[-1, -1] == 0
    assert .2 < (alpha == 255).mean() < .85
    print(output, 'RGBA silhouette OK')
for name in ['courtyard.png', 'room.png']:
    with Image.open(root / 'public/images' / name) as image:
        assert image.size == (1920, 1024)
print('Backgrounds preserved at source resolution')
