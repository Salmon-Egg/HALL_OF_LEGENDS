"""Import unchanged Riot minimap assets and client object coordinates via CommunityDragon.
Run: python scripts/import-rift-assets.py (Pillow is used only to read the client textures).
"""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import tempfile
import urllib.request
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'assets' / 'riot-map11'
SOURCE = 'https://raw.communitydragon.org/latest/'
DEST.mkdir(parents=True, exist_ok=True)


def download(path, dest):
    request = urllib.request.Request(SOURCE + path, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(request, timeout=40) as response:
        data = response.read()
    dest.write_bytes(data)
    return data


terrain = ['base', 'infernal', 'mountain', 'ocean', 'cloud', 'hextech']
icons = ['tower', 'tower_red_bounty', 'tower_blue_bounty', 'icon_ui_inhibitor_minimap_v2',
         'icon_ui_nexus_minimap_v2', 'blue', 'flamered', 'camp', 'smallcamp', 'grub',
         'baron', 'riftherald', 'dragon_elder', 'minimapicon_hexgate',
         *['dragon_' + name for name in ['infernal', 'mountain', 'ocean', 'cloud', 'hextech', 'chemtech']]]
files = {f'2dlevelminimap_{name}_baron1.png': 'game/assets/maps/info/map11/' for name in terrain}
files.update({name + '.png': 'game/assets/ux/minimap/icons/' for name in icons})
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    jobs = [pool.submit(download, prefix + name, DEST / name) for name, prefix in files.items()]
    for job in jobs:
        job.result()

temp = Path(tempfile.gettempdir())
geometry = json.loads(download('game/data/maps/mapgeometry/map11/base_srx.materials.bin.json', temp / 'hol-map11-geometry.json'))
shipping = json.loads(download('game/data/maps/shipping/map11/map11.bin.json', temp / 'hol-map11-source.json'))
index = {**shipping, **geometry}
items = {}
for container in geometry.values():
    if isinstance(container, dict) and container.get('__type') == 'MapPlaceableContainer':
        items.update({k: v for k, v in container.get('items', {}).items() if v})
index.update(items)


def point(position):
    return [round(position[0] / 14850 * 100, 4), round(100 - position[2] / 14850 * 100, 4)]


data = {'size': 128, 'towers': [], 'inhibitors': [], 'nexuses': [], 'camps': [], 'objectives': {}, 'lanes': [], 'grids': {}, 'textures': {}}
lane_names = {'MinionPath_Top': 0, 'MinionPath_Mid': 1, 'MinionPath_Bot': 2}
paths, barracks = {}, {}
for item in items.values():
    if 'transform' not in item:
        continue
    position = item['transform'][3]
    character = item.get('Character', {}).get('CharacterRecord', '')
    side = 1 if item.get('Team', {}).get('Team') == 200 else 0
    lane = 2 - item.get('AttackableUnit', {}).get('LaneDefinition', {}).get('lane', 1)
    entry = {'x': point(position)[0], 'y': point(position)[1], 'side': side, 'lane': lane}
    if 'Characters/Turret/CharacterRecords/' in character:
        entry['tier'] = {'SR_Outer': 2, 'SR_Inner': 1, 'SR_Inhibitor': 0, 'SR_Nexus': -1}[character.rsplit('/', 1)[-1]]
        data['towers'].append(entry)
    elif 'Characters/Inhibitor/' in character:
        data['inhibitors'].append(entry)
    elif 'Characters/Nexus/' in character:
        data['nexuses'].append(entry)
    if 'Barracks' in item:
        barracks[(side, 2 - item['Barracks']['lane'])] = point(position)
    if item.get('name') in lane_names:
        paths[lane_names[item['name']]] = [point([position[j] + segment[j] for j in range(3)]) for segment in item['Segments']]
    if 'NeutralCamp' in item:
        name = index[item['NeutralCamp']['CampIdentifier']]['CampName']
        if name.startswith(('Order ', 'Chaos ')):
            suffix = name.split(' ', 1)[1]
            names = {'Blue': '블루', 'Red': '레드', 'Wolves': '늑대', 'Wraiths': '칼날부리', 'OwlBear': '두꺼비', 'Small Golems': '돌거북'}
            data['camps'].append({'x': entry['x'], 'y': entry['y'], 'side': int(name.startswith('Chaos')), 'name': names[suffix], 'icon': 'blue' if suffix == 'Blue' else 'flamered' if suffix == 'Red' else 'smallcamp', 'respawn': 300 if suffix in ['Blue', 'Red'] else 120})
        else:
            data['objectives'][name] = point(position)
for lane in range(3):
    data['lanes'].append([barracks[(0, lane)], *paths[lane], barracks[(1, lane)]])

for name in terrain:
    filename = f'2dlevelminimap_{name}_baron1.png'
    image = Image.open(DEST / filename).convert('RGB')
    # ponytail: the client's minimap wall mask is sampled at 128²; use its full navmesh for unit-radius precision.
    data['grids'][name] = [''.join('1' if max(image.getpixel((x * 4 + 2, y * 4 + 2))) > 32 else '0' for x in range(128)) for y in range(128)]
    data['textures'][name] = 'assets/riot-map11/' + filename
data['textures']['chemtech'] = data['textures']['base']  # Client uses the base minimap for Chemtech; its plants change.
data['grids']['chemtech'] = data['grids']['base']
for name in ['cloud', 'ocean', 'hextech']:
    # Brush, wind fields and portal graphics are passable; only Infernal/Mountain change walls.
    data['grids'][name] = data['grids']['base']
data['nexuses'].sort(key=lambda x: x['side'])
assert len(data['towers']) == 22 and len(data['inhibitors']) == 6 and len(data['camps']) == 12
assert len(data['lanes']) == 3 and all(len(lane) >= 15 for lane in data['lanes'])
(DEST / 'map-data.js').write_text('// Riot client coordinates and unchanged minimap textures; see SOURCES.json.\nconst HOL_RIFT_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
manifest = {name: {'url': SOURCE + prefix + name, 'sha256': hashlib.sha256((DEST / name).read_bytes()).hexdigest()} for name, prefix in files.items()}
(DEST / 'SOURCES.json').write_text(json.dumps({'owner': 'Riot Games', 'provider': 'CommunityDragon', 'geometry': SOURCE + 'game/data/maps/mapgeometry/map11/base_srx.materials.bin.json', 'shipping': SOURCE + 'game/data/maps/shipping/map11/map11.bin.json', 'navigation': '128x128 passability sampled from client minimap wall textures; not the binary game navmesh', 'assets': manifest}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Imported {len(files)} original assets, 22 towers, 6 inhibitors, 12 camps and 3 client lane paths.')
