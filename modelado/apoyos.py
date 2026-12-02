"""Apoyo del inventario en las superficies de la maqueta, sin alterar su altura."""
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


class SueloCampus:
    def __init__(self, objetos):
        bpy.context.view_layer.update()
        self.superficies = []
        for objeto in objetos:
            if objeto.type != "MESH":
                continue
            if not objeto.name.startswith(("Terreno", "Calles, franjas", "Sendero interior", "Complejo deportivo")):
                continue
            self.superficies.append(BVHTree.FromPolygons(
                [objeto.matrix_world @ v.co for v in objeto.data.vertices],
                [list(p.vertices) for p in objeto.data.polygons],
                all_triangles=False,
            ))

    def altura(self, x, y):
        # Solo capas de terreno, pavimento y pistas; nunca cubiertas de edificios.
        hits = []
        for superficie in self.superficies:
            punto, _, _, _ = superficie.ray_cast(Vector((x, y, .6)), Vector((0, 0, -1)), 8)
            if punto is not None:
                hits.append(punto.z)
        return max(hits) if hits else 0.0

    def apoyar(self, objeto, separacion=.005):
        # Los árboles recién creados todavía pueden tener una matriz anterior
        # a los cambios de escala/rotación. Evaluarla antes de medir el pie.
        bpy.context.view_layer.update()
        suelo = self.altura(objeto.location.x, objeto.location.y)
        pie = min((objeto.matrix_world @ v.co).z for v in objeto.data.vertices)
        objeto.location.z += suelo + separacion - pie
        objeto["altura_apoyo_m"] = float(suelo)
        objeto["separacion_suelo_m"] = float(separacion)
        return suelo
