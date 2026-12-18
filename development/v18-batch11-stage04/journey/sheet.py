"""Contact sheet of the outbound half of evidence/journey.mp4, labelled with the camera's distance from Sol."""
import site, sys; sys.path.append(site.getusersitepackages())
import json, os, cv2
import numpy as np
from pathlib import Path

os.chdir(Path(__file__).parent)
rows = json.loads(Path("evidence/motion.json").read_text())["trace"]
picks = [(0, "Sol"), (300, ""), (420, ""), (520, "Milky Way"), (640, ""), (720, "Local Group"),
         (880, "galaxies and local web"), (1000, ""), (1250, "cosmic web, Gpc"), (1560, "dark ages, kindling"),
         (1640, ""), (1800, "turn: microwave sky")]
def dist(pc):
    for unit, f in (("Gpc", 1e9), ("Mpc", 1e6), ("kpc", 1e3), ("pc", 1)):
        if pc >= f: return f"{pc/f:.3g} {unit}"
    return f"{pc*206265:.3g} AU"
cap = cv2.VideoCapture("evidence/journey.mp4"); tiles = []
for n, label in picks:
    cap.set(cv2.CAP_PROP_POS_FRAMES, n); ok, f = cap.read(); assert ok
    f = cv2.resize(f, (640, 360), interpolation=cv2.INTER_AREA)
    text = f"{n/30:4.1f} s  {dist(rows[n]['state']['D'])}" + (f"  {label}" if label else "")
    cv2.rectangle(f, (0, 0), (12+9*len(text), 22), (0, 0, 0), -1)
    cv2.putText(f, text, (6, 16), cv2.FONT_HERSHEY_SIMPLEX, .48, (255, 255, 255), 1, cv2.LINE_AA)
    tiles.append(f)
cap.release()
grid = np.vstack([np.hstack(tiles[i:i+3]) for i in range(0, len(tiles), 3)])
cv2.imwrite("evidence/journey-sheet.jpg", grid, [cv2.IMWRITE_JPEG_QUALITY, 88])
print(grid.shape)
