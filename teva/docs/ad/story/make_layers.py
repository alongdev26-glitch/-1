"""Split each still into a background plate and a character layer for the 2.5D motion in index.html.

    pip install rembg onnxruntime opencv-python-headless
    python3 make_layers.py

Characters are cut out with rembg's u2net_human_seg model; the background behind them is filled
with OpenCV inpainting (only its edges are ever revealed, because the characters move a few pixels).
"""
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

def fill_holes(m):
    """Keep things the people hold (the phone) on the character layer: fill regions enclosed by the mask."""
    solid = cv2.morphologyEx((m > 128).astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    flood = solid.copy()
    h, w = solid.shape
    cv2.floodFill(flood, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 255)
    holes = cv2.bitwise_not(flood)
    return np.maximum(m, holes)


NAMES = ['1-struggle', '2-dad', '3-phone', '4-a', '4-c', '4-d', '5-barmitzvah']
session = new_session('u2net_human_seg')
for n in NAMES:
    img = Image.open(f'img/{n}.jpg').convert('RGB')
    small = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    m = np.array(remove(small, session=session, only_mask=True, post_process_mask=True))
    m = cv2.resize(m, img.size, interpolation=cv2.INTER_LINEAR)
    m = fill_holes(m)
    m = cv2.GaussianBlur(m, (0, 0), 1.5)
    rgb = np.array(img)
    Image.fromarray(np.dstack([rgb, m])).save(f'layers/{n}-fg.png', optimize=True)
    # Plate: inpaint a dilated copy of the mask at reduced size (fast), then paste back only there.
    hole = cv2.dilate((m > 40).astype(np.uint8) * 255, np.ones((41, 41), np.uint8))
    sm = cv2.resize(rgb, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    hm = cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(sm, hm, 9, cv2.INPAINT_TELEA)
    fill = cv2.GaussianBlur(cv2.resize(fill, img.size, interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    a = cv2.GaussianBlur(hole, (0, 0), 8)[..., None] / 255.0
    plate = (rgb * (1 - a) + fill * a).astype(np.uint8)
    Image.fromarray(plate).save(f'layers/{n}-bg.jpg', quality=90)
    print(n, 'person area', round((m > 128).mean() * 100), '%')
