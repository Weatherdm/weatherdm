"""Generate the weatherDM 3D logo (sun + cloud + droplet) as a glTF file.

No external dependencies — the geometry and the binary buffer are written by hand.
Run: python scripts/gen-logo.py
"""
import base64
import json
import math
import os
import struct

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', '3d', 'weatherdm-logo.gltf')


def sphere(cx, cy, cz, r, sx=1.0, sy=1.0, sz=1.0, angle=0.0, lat=20, lon=28):
    positions, normals, indices = [], [], []
    ca, sa = math.cos(angle), math.sin(angle)
    for i in range(lat + 1):
        theta = i * math.pi / lat
        for j in range(lon + 1):
            phi = j * 2 * math.pi / lon
            nx, ny, nz = math.sin(theta) * math.cos(phi), math.cos(theta), math.sin(theta) * math.sin(phi)
            x, y, z = nx * r * sx, ny * r * sy, nz * r * sz
            positions.append((cx + x * ca - y * sa, cy + x * sa + y * ca, cz + z))
            vn = (nx / sx, ny / sy, nz / sz)
            length = math.sqrt(sum(v * v for v in vn)) or 1.0
            nx, ny, nz = vn[0] / length, vn[1] / length, vn[2] / length
            normals.append((nx * ca - ny * sa, nx * sa + ny * ca, nz))
    for i in range(lat):
        for j in range(lon):
            a = i * (lon + 1) + j
            b = a + lon + 1
            indices.extend((a, b, a + 1, b, b + 1, a + 1))
    return positions, normals, indices


def merge(parts):
    positions, normals, indices = [], [], []
    offset = 0
    for p, n, idx in parts:
        positions.extend(p)
        normals.extend(n)
        indices.extend(i + offset for i in idx)
        offset += len(p)
    return positions, normals, indices


# Sun with twelve rays in the XY plane.
gold = [sphere(0, 0.62, 0, 1.05, lat=24, lon=32)]
for k in range(12):
    a = k * 2 * math.pi / 12
    gold.append(sphere(math.cos(a) * 1.55, 0.62 + math.sin(a) * 1.55, 0,
                       1.0, sx=0.075, sy=0.32, sz=0.075, angle=a - math.pi / 2, lat=8, lon=12))

# Cloud made of overlapping soft puffs.
cloud = [
    sphere(-0.95, -0.62, 0.05, 1.0, sx=0.58, sy=0.62, sz=0.6),
    sphere(-0.34, -0.34, 0.12, 1.0, sx=0.72, sy=0.78, sz=0.66),
    sphere(0.38, -0.42, 0.0, 1.0, sx=0.74, sy=0.72, sz=0.64),
    sphere(1.02, -0.68, 0.0, 1.0, sx=0.55, sy=0.58, sz=0.56),
    sphere(0.0, -0.86, 0.0, 1.0, sx=1.42, sy=0.42, sz=0.62),
]

drop = [sphere(0.15, -1.62, 0.1, 1.0, sx=0.18, sy=0.25, sz=0.18, lat=14, lon=18)]

groups = [
    ('Sun', merge(gold), [1.0, 0.68, 0.2, 1.0], 0.32, 0.12),
    ('Cloud', merge(cloud), [0.94, 0.96, 1.0, 1.0], 0.82, 0.0),
    ('Droplet', merge(drop), [0.35, 0.76, 1.0, 1.0], 0.22, 0.05),
]

blob = bytearray()
buffer_views, accessors, meshes, nodes, materials = [], [], [], [], []


def align():
    while len(blob) % 4:
        blob.append(0)


for name, (positions, normals, indices), color, roughness, metallic in groups:
    align()
    p_offset = len(blob)
    for v in positions:
        blob.extend(struct.pack('<3f', *v))
    align()
    n_offset = len(blob)
    for v in normals:
        blob.extend(struct.pack('<3f', *v))
    align()
    i_offset = len(blob)
    for i in indices:
        blob.extend(struct.pack('<H', i))
    align()

    mins = [min(v[k] for v in positions) for k in range(3)]
    maxs = [max(v[k] for v in positions) for k in range(3)]

    p_view = len(buffer_views)
    buffer_views.append({'buffer': 0, 'byteOffset': p_offset,
                         'byteLength': len(positions) * 12, 'target': 34962})
    n_view = len(buffer_views)
    buffer_views.append({'buffer': 0, 'byteOffset': n_offset,
                         'byteLength': len(normals) * 12, 'target': 34962})
    i_view = len(buffer_views)
    buffer_views.append({'buffer': 0, 'byteOffset': i_offset,
                         'byteLength': len(indices) * 2, 'target': 34963})

    pos_acc = len(accessors)
    accessors.append({'bufferView': p_view, 'componentType': 5126, 'count': len(positions),
                      'type': 'VEC3', 'min': mins, 'max': maxs})
    nrm_acc = len(accessors)
    accessors.append({'bufferView': n_view, 'componentType': 5126,
                      'count': len(normals), 'type': 'VEC3'})
    idx_acc = len(accessors)
    accessors.append({'bufferView': i_view, 'componentType': 5123,
                      'count': len(indices), 'type': 'SCALAR'})

    material = len(materials)
    materials.append({'name': name, 'pbrMetallicRoughness': {
        'baseColorFactor': color, 'metallicFactor': metallic, 'roughnessFactor': roughness}})

    mesh = len(meshes)
    meshes.append({'name': name, 'primitives': [{
        'attributes': {'POSITION': pos_acc, 'NORMAL': nrm_acc},
        'indices': idx_acc, 'material': material}]})
    nodes.append({'name': name, 'mesh': mesh})

gltf = {
    'asset': {'version': '2.0', 'generator': 'weatherDM logo generator'},
    'scene': 0,
    'scenes': [{'nodes': list(range(len(nodes)))}],
    'nodes': nodes,
    'meshes': meshes,
    'materials': materials,
    'buffers': [{'byteLength': len(blob),
                 'uri': 'data:application/octet-stream;base64,' + base64.b64encode(bytes(blob)).decode()}],
    'bufferViews': buffer_views,
    'accessors': accessors,
}

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(gltf, f, separators=(',', ':'))
print('written', OUT, os.path.getsize(OUT), 'bytes')
