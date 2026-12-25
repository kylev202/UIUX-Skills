"""Export a Blender scene built in code as a small web model for stage.js.
    from export_glb import export
    export({'arm': [obj, obj], 'head': [obj]}, 'raw.glb', pivots={'head': (0, -2, 3)}, parents={'head': 'arm'})
Objects are joined per part and material. Each part becomes a node at its pivot, so the page can turn it as a joint.
Pivots are Blender world coordinates (Z up); in the page they become (x, z, -y). Material names are the keys of `materials`."""
import bpy, bmesh
from mathutils import Matrix, Vector

def export(parts, path, pivots={}, parents={}):
    dg = bpy.context.evaluated_depsgraph_get(); made = []; node = {}
    for p in parts:
        node[p] = bpy.data.objects.new(p, None); node[p].matrix_world = Matrix.Translation(Vector(pivots.get(p, (0, 0, 0)))); made.append(node[p])
    tris = 0
    for p, objs in parts.items():
        by = {}
        for o in objs:
            assert o.data.materials, f'{o.name} in part "{p}" has no material'
            by.setdefault(o.data.materials[0].name.split('.')[0], []).append(o)
        for m, group in by.items():
            bm = bmesh.new(); shift = Matrix.Translation(-Vector(pivots.get(p, (0, 0, 0))))
            for o in group:
                e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); me.transform(shift @ o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
            me = bpy.data.meshes.new(f'{p}|{m}'); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(bpy.data.materials[m])
            tris += sum(len(f.vertices) - 2 for f in me.polygons); ob = bpy.data.objects.new(f'{p}|{m}', me); ob.parent = node[p]; made.append(ob)
    for p, q in parents.items(): node[p].parent = node[q]; node[p].location = Vector(pivots.get(p, (0, 0, 0))) - Vector(pivots.get(q, (0, 0, 0)))
    bpy.ops.object.select_all(action='DESELECT')
    for o in made: bpy.context.scene.collection.objects.link(o); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_texcoords=False, export_animations=False)
    print(f'{len(parts)} parts, {tris} triangles -> {path}')
