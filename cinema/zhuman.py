"""Zack 3D semi-realistic human generator (Blender + MPFB2, run inside Blender).

make_character(spec) builds one rigged, skinned, dressed human from a spec dict.
random_spec(seed, **overrides) draws a new varied spec. Save the spec per story so the
same character looks identical in every scene of that story (same spec -> same human).
"""
import bpy, os, json, random, math
from bl_ext.blender_org.mpfb.services import (HumanService, TargetService, AssetService,
                                               ModifierService, ObjectService, LocationService)
from bl_ext.blender_org.mpfb.services.faceservice import FaceService
from bl_ext.blender_org.mpfb.services.randomizationservice import RandomizationService
from bl_ext.blender_org.mpfb.services.haireditorservices import HairEditorService

DATA = LocationService.get_user_data()

# Hairstyle = textured mesh base (covers the scalp, gives volume) + optional strand curves on top
# (from MPFB's hair editor pack) for fine detail at the hairline and silhouette.
HAIRSTYLES = {  # name: (scalp-cap mesh or None, [strand pieces], plain mesh hair or None)
    "short_crop": (None, ["short_hedgehog"], None),
    "short_side": (None, ["short_hedgehog", "basic_short_hair"], None),
    "short_full": (None, ["short_hedgehog", "short_cap", "short_crown"], None),
    "shoulder": (None, ["short_hedgehog", "hair_to_shoulder"], None),
    "long_straight": (None, ["short_hedgehog", "straight_hair_to_shoulder", "hair_to_shoulder"], None),
    "bob": (None, [], "bob02"),
    "ponytail": (None, [], "ponytail01"),
    "braid": (None, [], "braid01"),
    "afro": (None, [], "afro01"),
    "none": (None, [], None),
}
# Realtime outfits (system + CC0 packs), each render-tested 2026-12-14.
RT_OUTFITS_M = [["male_casualsuit05", "shoes03"], ["male_casualsuit03", "shoes01"], ["male_casualsuit01", "shoes04"],
                ["male_elegantsuit01", "shoes04"], ["toigo_male_suit_3", "shoes04"], ["toigo_male_double-breasted_suit", "shoes04"],
                ["namuhekam_male_polo_shirt", "toigo_wool_pants", "toigo_ankle_boots_male"],
                ["toigo_basic_tucked_t-shirt", "toigo_wool_pants", "shoes03"],
                ["elvs_crude_t-shirt_male", "cortu_cargo_pants", "culturalibre_male_boots"],
                ["toigo_fisherman_sweater", "toigo_wool_pants", "toigo_ankle_boots_male"]]
RT_OUTFITS_F = [["female_elegantsuit01", "shoes04"], ["toigo_female_suit", "toigo_ballet_flats"],
                ["toigo_female_double-breasted_suit", "toigo_ankle_boots_female"], ["toigo_shift_dress", "toigo_ballet_flats"],
                ["toigo_halter_dress_knee_length", "toigo_ballet_flats"],
                ["joepal_crude_t-shirt_female", "toigo_wool_pants", "toigo_ankle_boots_female"],
                ["toigo_fisherman_sweater", "toigo_long_full_skirt", "toigo_ankle_boots_female"]]
# Basic covered everyday outfits for women in the normal preset (no halter / sleeveless dresses).
# owner 2026-12-15: wool pants looked off (baggy, crotch fold, waistband specks through tops) -> one-piece shirt + jeans
# suits (one mesh: no top/pants layering). casualsuit06 / 02 / 04 skipped: big MakeHuman logo print.
NORMAL_OUTFITS_F = [["male_casualsuit03", "toigo_ankle_boots_female"], ["male_casualsuit01", "toigo_ankle_boots_female"]]
NORMAL_OUTFITS_M = [o for o in RT_OUTFITS_M if "toigo_wool_pants" not in o and "cortu_cargo_pants" not in o]
EYE_COLOURS = ["brown", "brownlight", "blue", "bluegreen", "green", "grey", "deepblue", "lightblue"]
BEARDS = [None, "wild_beard", "wild_thick_beard", "wild_moustache", "wild_thick_moustache"]
# (root colour, tip colour) in linear RGB; natural hair colours.
HAIR_COLOURS = {
    "black": ((0.010, 0.008, 0.007), (0.025, 0.018, 0.012)),
    "dark_brown": ((0.030, 0.016, 0.008), (0.090, 0.055, 0.030)),
    "brown": ((0.060, 0.035, 0.018), (0.180, 0.110, 0.060)),
    "auburn": ((0.090, 0.028, 0.010), (0.300, 0.090, 0.030)),
    "blonde": ((0.250, 0.170, 0.080), (0.600, 0.450, 0.250)),
    "grey": ((0.180, 0.170, 0.160), (0.450, 0.440, 0.420)),
}


# Physically based strand colour (Cycles Principled Hair, melanin model): (melanin, redness)
MELANIN = {"black": (0.95, 0.15), "dark_brown": (0.78, 0.30), "brown": (0.6, 0.35),
           "auburn": (0.5, 0.85), "blonde": (0.22, 0.4), "grey": (0.08, 0.1)}


def _hair_material(name, colour):
    """Strand shader: root-to-tip colour ramp with per-strand variation, sheen-like spec.
    (Cycles' Principled Hair BSDF rendered these thin MPFB strands near-white here.)"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes.new, nt.links.new
    p = nt.nodes["Principled BSDF"]
    info = N("ShaderNodeHairInfo")
    ramp = N("ShaderNodeValToRGB")
    root, tip = HAIR_COLOURS[colour]
    ramp.color_ramp.elements[0].color = (*root, 1)
    ramp.color_ramp.elements[1].color = (*tip, 1)
    var = N("ShaderNodeMath"); var.operation = "MULTIPLY_ADD"
    var.inputs[1].default_value = 0.35
    var.inputs[2].default_value = 0.0
    L(info.outputs["Intercept"], var.inputs[0])
    mix = N("ShaderNodeMath"); mix.operation = "ADD"
    rnd = N("ShaderNodeMath"); rnd.operation = "MULTIPLY"; rnd.inputs[1].default_value = 0.4
    L(info.outputs["Random"], rnd.inputs[0])
    L(var.outputs[0], mix.inputs[0]); L(rnd.outputs[0], mix.inputs[1])
    L(mix.outputs[0], ramp.inputs[0])
    L(ramp.outputs[0], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.42
    p.inputs["Specular IOR Level"].default_value = 0.35
    p.inputs["Anisotropic"].default_value = 0.6
    return m


def _find(subdir, name, ext=".mhclo"):
    for root, _, files in os.walk(os.path.join(DATA, subdir)):
        for f in files:
            if f == name + ext:
                return os.path.join(root, f)
    raise FileNotFoundError(f"{subdir}/{name}{ext}")


def _skin_for(spec):
    """Pick a skin texture matching age, sex and ancestry unless the spec names one."""
    if spec.get("skin"):
        return _find("skins", spec["skin"], ".mhmat")
    race = max(spec["race"], key=spec["race"].get)
    age = "young" if spec["age"] < 0.6 else ("middleage" if spec["age"] < 0.8 else "old")
    sex = "male" if spec["gender"] >= 0.5 else "female"
    return _find("skins", f"{age}_{race}_{sex}", ".mhmat")


def random_spec(seed, **over):
    """Draw a varied character. Overrides pin anything the story needs (gender, age, ...)."""
    rng = random.Random(seed)
    gender = over.get("gender", rng.choice([0.0, 1.0]))
    r = rng.random()
    race = over.get("race", {"african": 0.9, "asian": 0.05, "caucasian": 0.05} if r < 0.33 else
                    {"asian": 0.9, "african": 0.05, "caucasian": 0.05} if r < 0.55 else
                    {"caucasian": 0.9, "african": 0.05, "asian": 0.05})
    age = over.get("age", rng.choice([0.5, 0.55, 0.62, 0.7, 0.8, 0.9]))  # 0.5=25y, 1.0=90y
    young_cols = [c for c in HAIR_COLOURS if c != "grey"]
    hair_col = rng.choice(young_cols if age < 0.8 else ["grey", "grey", "brown"])
    if race.get("african", 0) > 0.5 or race.get("asian", 0) > 0.5:
        hair_col = "black" if age < 0.8 else "grey"
    male_hair = ["short_crop", "short_side", "short_full"]
    female_hair = ["shoulder", "bob", "ponytail", "braid"]  # long_straight: strands too messy yet
    if race.get("african", 0) > 0.5:
        male_hair, female_hair = ["short_crop", "afro"], ["afro", "braid", "bob"]
    spec = {
        "seed": seed, "gender": gender, "age": age, "race": race,
        "muscle": rng.uniform(0.35, 0.75), "weight": rng.uniform(0.35, 0.7),
        "height": rng.uniform(0.35, 0.7), "proportions": rng.uniform(0.4, 0.7),
        "hair": rng.choice(male_hair if gender >= 0.5 else female_hair),
        "hair_colour": hair_col,
        "eye_colour": rng.choice(EYE_COLOURS if race.get("caucasian", 0) > 0.5 else ["brown", "brownlight"]),
        "beard": rng.choice(BEARDS) if gender >= 0.5 else None,
        "eyebrows": rng.choice(["eyebrow001", "eyebrow003", "eyebrow006", "eyebrow009", "eyebrow010"]),
        "face_detail": 0.35,
        "clothes": (rng.choice([["male_casualsuit05", "shoes03"], ["male_casualsuit03", "shoes01"],
                                ["male_casualsuit01", "shoes04"], ["male_elegantsuit01", "shoes04"]])
                    if gender >= 0.5 else
                    # shortcut: system pack has one usable female outfit (others carry a logo tee);
                    # add CC0 clothing packs (suits01, shirts, pants, dresses) for real variety.
                    rng.choice([["female_elegantsuit01", "shoes04"], ["male_casualsuit01", "shoes03"]])),
    }
    if over.get("realtime"):  # realtime look: only the options that tested as normal-looking (2026-12-14)
        male = gender >= 0.5
        spec["eyelashes"] = "eyelashes01" if male else rng.choice(["eyelashes02", "eyelashes03"])
        spec["eyebrows"] = rng.choice(["eyebrow010", "eyebrow003"] if male else ["eyebrow003", "eyebrow006"])
        spec["beard"] = rng.choice([None, None, "wild_moustache", "wild_beard", "wild_beard"]) if male else None  # strand ribbons
        spec["beard"] = None  # owner 2026-12-14: strand beards look unfinished; draw kept so seeds give the same people
        african = race.get("african", 0) > 0.5
        # afro01 tested patchy (2026-12-14): left out
        # CC0 packs installed 2026-12-14; dropped after render test: cortu_short_messy_hair (floats),
        # o4saken_long01 (covers face), elvs_french_braid_variation (looks like a cap)
        spec["mesh_hair"] = rng.choice(["short01", "short04", "culturalibre_hair_02", "culturalibre_hair_02"] if male else
                                       (["ponytail01", "long01", "toigo_blunt_bob", "toigo_curled_under_bob", "toigo_inverted_bob",
                                         "rehmanpolanski_hair_bun_brown"] + (["braid01"] if african else [])))
        spec["clothes"] = rng.choice(RT_OUTFITS_M if male else RT_OUTFITS_F)
    if over.get("normal"):  # owner 2026-12-15: people must look normal. P2003 (age 0.8 = old skin, 35 % random face) read as odd.
        male = spec["gender"] >= 0.5
        spec["age"] = rng.choice([0.5, 0.52, 0.55, 0.58])  # 25-33 y; < 0.6 also picks the young skin textures
        spec["face_detail"] = 0.12  # small random face deviation: own face, no odd features
        spec["proportions"] = rng.uniform(0.7, 0.9)  # toward MakeHuman's balanced proportions
        spec["weight"] = rng.uniform(0.42, 0.55)
        spec["muscle"] = rng.uniform(0.48, 0.62) if male else rng.uniform(0.4, 0.52)
        spec["height"] = rng.uniform(0.45, 0.62)
        if male and spec["clothes"] not in NORMAL_OUTFITS_M:
            spec["clothes"] = rng.choice(NORMAL_OUTFITS_M)
        if not male:  # owner 2026-12-15: no revealing dresses; tight caps (ponytail01, bun) showed a bare scalp band and hairline shadow
            spec["clothes"] = rng.choice(NORMAL_OUTFITS_F)
            spec["mesh_hair"] = rng.choice(["toigo_blunt_bob", "toigo_curled_under_bob", "toigo_inverted_bob"])
        if spec["hair_colour"] == "grey":
            spec["hair_colour"] = "black" if max(spec["race"], key=spec["race"].get) != "caucasian" else rng.choice(["brown", "dark_brown", "blonde"])
    spec.update(over)
    return spec


def _face_details(basemesh, rng, amount):
    """Random symmetric face/body detail targets so every seed gets its own face."""
    import json as _j
    tj = os.path.join(LocationService.get_mpfb_data("targets"), "target.json")
    with open(tj) as fh:
        sections = {n: s.get("categories", []) for n, s in _j.load(fh).items() if n != "measure"}
    face = {"head", "nose", "mouth", "chin", "eyes", "eyebrows", "ears", "cheek", "forehead", "neck"}
    spec = RandomizationService.get_default_detail_spec(list(sections))
    for name, sec in spec["sections"].items():
        if name in face:
            sec.update({"min": 2, "max": 6, "deviation": amount})
        else:
            sec.update({"min": 0, "max": 0})
    stack = RandomizationService.pick_random_details(spec, sections, rng)
    if stack:
        TargetService.bulk_load_targets(basemesh, stack)


def _fit_strands(hair, rest, shaped, k=4):
    """Realtime builds bake the body shape into the mesh, so Blender's surface deform no longer moves
    strands from the default head to this head. Move each strand by its root's skin offset instead."""
    import numpy as np
    from mathutils import kdtree
    kd = kdtree.KDTree(len(rest))
    for i, co in enumerate(rest):
        kd.insert(co, i)
    kd.balance()
    d = hair.data
    pos = np.empty(len(d.points) * 3, np.float32); d.attributes["position"].data.foreach_get("vector", pos)
    pos = pos.reshape(-1, 3)
    off = [c.first_point_index for c in d.curves] + [len(d.points)]
    for a, b in zip(off[:-1], off[1:]):
        near = [i for _, i, _ in kd.find_n(pos[a], k)]
        pos[a:b] += (shaped[near] - rest[near]).mean(0)
    d.attributes["position"].data.foreach_set("vector", pos.ravel())
    for m in [m for m in hair.modifiers if m.node_group and m.node_group.name.startswith("Surface Deform")]:
        hair.modifiers.remove(m)


def _add_curve_hair(basemesh, name, colour):
    blend = HairEditorService.get_hair_blend_path()
    with bpy.data.libraries.load(blend, link=False) as (src, dst):
        dst.objects = [name] + ([name + "_brace"] if name + "_brace" in src.objects else [])
    hair = None
    for ob in dst.objects:
        if ob is None:
            continue
        bpy.context.scene.collection.objects.link(ob)
        ob.parent = basemesh
        ob.matrix_parent_inverse = basemesh.matrix_world.inverted()
        if ob.name.startswith(name) and ob.type == "CURVES":
            hair = ob
        elif ob.type == "MESH":  # brace: hidden helper
            ob.hide_render = True
            ob.hide_viewport = True
    hair.data.surface = basemesh
    hair.data.surface_uv_map = basemesh.data.uv_layers[0].name
    hair.active_material = _hair_material(name + "_strands", colour)
    return hair


# Hair modifier inputs (from MPFB's hair editor) and calmer defaults than the pack's.
HAIR_INPUTS = {"frizz": ("Frizz Hair Curves", "Input_3"), "noise": ("Hair Curves Noise", "Input_3"),
               "clump": ("Clump Hair Curves", "Input_7"), "thickness": ("Set Hair Curve Profile", "Input_3"),
               "density": ("Set Hair Curve Profile", "Socket_0")}


def tune_hair(hair, **vals):
    for k, v in vals.items():
        mod, sock = HAIR_INPUTS[k]
        if mod in hair.modifiers:
            hair.modifiers[mod][sock] = v
    hair.data.update_tag()


def hair_params(hair):
    return {k: (hair.modifiers[m][sk] if m in hair.modifiers else None) for k, (m, sk) in HAIR_INPUTS.items()}


def _bump(nt, principled, scale, strength, distance):
    """Add procedural micro detail (skin pores / fabric grain) under any existing normal map."""
    N, L = nt.nodes.new, nt.links.new
    tc = N("ShaderNodeTexCoord")
    noise = N("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.65
    bump = N("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = distance
    L(tc.outputs["Object"], noise.inputs["Vector"])
    L(noise.outputs["Fac"], bump.inputs["Height"])
    old = principled.inputs["Normal"].links
    if old:
        L(old[0].from_socket, bump.inputs["Normal"])
    L(bump.outputs["Normal"], principled.inputs["Normal"])


def refine_materials(ch):
    bm = ch["basemesh"]
    done = set()
    for ob in [bm] + list(bm.children) + ([ch["rig"]] if ch["rig"] else []) + (list(ch["rig"].children) if ch["rig"] else []):
        if ob.type != "MESH":
            continue
        kind = "skin" if ob == bm else ("cloth" if any(c in ob.name.lower() for c in ("suit", "shoe")) else None)
        if not kind:
            continue
        for slot in ob.material_slots:
            m = slot.material
            if not m or m.name in done or not m.node_tree:
                continue
            done.add(m.name)
            for n in list(m.node_tree.nodes):
                if n.type == "BSDF_PRINCIPLED":
                    if kind == "skin":
                        _bump(m.node_tree, n, 900.0, 0.12, 0.0006)
                    else:
                        _bump(m.node_tree, n, 2200.0, 0.25, 0.0008)
                        n.inputs["Sheen Weight"].default_value = 0.25


def _scalp_cap(ob, basemesh, colour):
    """Shrink a mesh hairstyle onto the scalp as a matte hair-coloured base under the strands,
    so no bare scalp shows between strand curves."""
    sw = ob.modifiers.new("ScalpCap", "SHRINKWRAP")
    sw.target = basemesh
    sw.wrap_method = "NEAREST_SURFACEPOINT"
    sw.offset = 0.0008
    root, _ = HAIR_COLOURS[colour]
    m = bpy.data.materials.new(ob.name + "_cap")
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*[c * 0.8 for c in root], 1)
    p.inputs["Roughness"].default_value = 0.9
    ob.data.materials.clear()
    ob.data.materials.append(m)


DETAIL_NORMAL = os.path.join(DATA, "skins", "mindfront_skin_male_african_middleage",
                             "skin_male_african_middleage_NRM.png")  # CC0, clean face area


def _detail_normal(group_tree, strength):
    """Shared sculpted normal map (wrinkles, pores, anatomy) for skins that ship without one.
    Same MakeHuman UV layout, so it fits every skin."""
    nm = next((n for n in group_tree.nodes if n.type == "NORMAL_MAP"), None)
    if nm is None or nm.inputs["Color"].links or not os.path.exists(DETAIL_NORMAL):
        return
    tc = next(n for n in group_tree.nodes if n.type == "TEX_COORD")
    img = group_tree.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(DETAIL_NORMAL, check_existing=True)
    img.image.colorspace_settings.name = "Non-Color"
    group_tree.links.new(tc.outputs["UV"], img.inputs["Vector"])
    group_tree.links.new(img.outputs["Color"], nm.inputs["Color"])
    nm.inputs["Strength"].default_value = strength


def _tune_skin(basemesh, spec):
    """Skin group inputs: contrast, pores, SSS, and an optional tone tint."""
    tone = spec.get("skin_tone")  # (r, g, b, strength) or None
    trees = set()
    for slot in basemesh.material_slots:
        m = slot.material
        for n in (m.node_tree.nodes if m and m.node_tree else []):
            if n.type != "GROUP":
                continue
            if n.node_tree.name not in trees:
                trees.add(n.node_tree.name)
                _detail_normal(n.node_tree, 0.7 if spec["gender"] >= 0.5 else 0.35)
            ins = n.inputs
            def put(k, v):
                if k in ins:
                    ins[k].default_value = v
            put("Contrast", 0.12)
            put("Brightness", -0.03)
            put("Clearcoat", 0.0)
            put("Roughness", 0.6)
            put("Pore strength", 0.35)
            put("SSS strength", 0.15)
            if tone:
                put("colorMixIn", (*tone[:3], 1.0))
                put("colorMixInStrength", tone[3])


def scalp_mask(basemesh, hair_objs, colour, beard_objs=(), shade=True, radius=0.008, full=14, cards=()):
    """Darken the skin where strand roots grow (scalp, beard line) so no bare skin shows
    between strands. Soft mask from root distance -> colour attribute -> shader mix."""
    from mathutils import kdtree
    roots = []
    for h, w in [(h, 1.0) for h in hair_objs] + [(b, 0.55) for b in beard_objs]:
        pos = h.data.attributes["position"].data
        for c in h.data.curves:
            roots.append((h.matrix_world @ pos[c.first_point_index].vector, w))
    card_pts = []  # hair cards: skin close under the card mesh is scalp (soft hairline instead of a wig edge)
    dg = bpy.context.evaluated_depsgraph_get()
    for c in cards:
        ev = c.evaluated_get(dg)
        card_pts += [ev.matrix_world @ v.co for v in ev.data.vertices]
    if not roots and not card_pts:
        return
    if card_pts:
        kc = kdtree.KDTree(len(card_pts))
        for i, co in enumerate(card_pts):
            kc.insert(co, i)
        kc.balance()
    roots = roots or [((0.0, 0.0, -99.0), 0.0)]
    kd = kdtree.KDTree(len(roots))
    for i, (co, _) in enumerate(roots):
        kd.insert(co, i)
    kd.balance()
    me = basemesh.data
    attr = me.color_attributes.get("ScalpMask") or me.color_attributes.new("ScalpMask", "FLOAT_COLOR", "POINT")
    mw = basemesh.matrix_world
    top = max((mw @ v.co).z for v in me.vertices)  # card shading only near the scalp, never on cheeks under a bob
    # root density: >= `full` roots within `radius` = fully covered
    for v in me.vertices:
        hits = kd.find_range(mw @ v.co, radius)
        dens = sum(roots[i][1] for _, i, _ in hits)
        t = min(1.0, dens / full)
        val = 0.85 * t * t * (3 - 2 * t)
        if card_pts:
            d = kc.find(mw @ v.co)[2]
            t = min(1.0, max(0.0, (0.011 - d) / 0.008))  # full under 3 mm, gone by 11 mm (wider smeared temples)
            t *= min(1.0, max(0.0, ((mw @ v.co).z - (top - 0.13)) / 0.03))  # fades out 10-13 cm below the crown
            val = max(val, 0.45 * t * t * (3 - 2 * t))
        attr.data[v.index].color = (val, val, val, 1.0)
    if not shade:  # realtime: rt_export bakes the attribute into the skin texture instead
        return
    root, _ = HAIR_COLOURS[colour]
    for slot in basemesh.material_slots:
        m = slot.material
        if not m or not m.node_tree or not m.name.endswith(".body"):
            continue
        nt = m.node_tree
        out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        skin_sock = out.inputs["Surface"].links[0].from_socket
        a = nt.nodes.new("ShaderNodeAttribute"); a.attribute_name = "ScalpMask"
        hb = nt.nodes.new("ShaderNodeBsdfPrincipled")
        hb.inputs["Base Color"].default_value = (*[c * 0.9 for c in root], 1)
        hb.inputs["Roughness"].default_value = 0.8
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(a.outputs["Fac"], mix.inputs[0])
        nt.links.new(skin_sock, mix.inputs[1])
        nt.links.new(hb.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])


def _tint_mesh_hair(ob, colour):
    """Recolour a MakeHuman hair texture to the spec colour, keeping its strand detail."""
    root, tip = HAIR_COLOURS[colour]
    for slot in ob.material_slots:
        m = slot.material
        if not m or not m.node_tree:
            continue
        nt = m.node_tree
        for n in list(nt.nodes):
            if n.type != "BSDF_PRINCIPLED" or not n.inputs["Base Color"].links:
                continue
            src = n.inputs["Base Color"].links[0].from_socket
            bw = nt.nodes.new("ShaderNodeRGBToBW")
            ramp = nt.nodes.new("ShaderNodeValToRGB")
            ramp.color_ramp.elements[0].color = (*[c * 0.6 for c in root], 1)
            ramp.color_ramp.elements[1].color = (*tip, 1)
            nt.links.new(src, bw.inputs[0])
            nt.links.new(bw.outputs[0], ramp.inputs[0])
            nt.links.new(ramp.outputs[0], n.inputs["Base Color"])


def _eye_colour(basemesh, colour):
    img_path = os.path.join(DATA, "eyes", "materials", colour + "_eye.png")
    for ob in basemesh.children:
        if ob.type != "MESH" or "poly" not in ob.name.lower():
            continue
        for slot in ob.material_slots:
            if slot.material and slot.material.node_tree:
                for n in slot.material.node_tree.nodes:
                    if n.type == "TEX_IMAGE" and n.image and n.image.filepath.endswith("_eye.png"):
                        n.image = bpy.data.images.load(img_path, check_existing=True)


def eval_bounds(ob):
    """World-space z range of the evaluated mesh (shape keys, masks and rig applied)."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = ev.to_mesh()
    pts = [ob.matrix_world @ v.co for v in me.vertices]
    ev.to_mesh_clear()
    return pts


def make_character(spec, name="Human"):
    """spec["realtime"]: game version for three.js (glTF): one-node skin, no subdivision,
    hair cards (spec["mesh_hair"], e.g. "short02") instead of strands, no beard strands."""
    rt = spec.get("realtime", False)
    rng = random.Random(spec["seed"])
    macro = TargetService.get_default_macro_info_dict()
    for k in ("gender", "age", "muscle", "weight", "height", "proportions"):
        macro[k] = spec[k]
    macro["race"] = dict(spec["race"])
    if spec["gender"] < 0.5:
        macro["cupsize"], macro["firmness"] = 0.5, 0.5

    basemesh = HumanService.create_human(mask_helpers=True, detailed_helpers=True,
                                         extra_vertex_groups=True, feet_on_ground=True,
                                         scale=0.1, macro_detail_dict=macro)
    basemesh.name = name
    _face_details(basemesh, rng, spec.get("face_detail", 0.35))
    basemesh.use_shape_key_edit_mode = True
    basemesh.add_rest_position_attribute = True  # curve hair follows rig and expressions

    HumanService.add_builtin_rig(basemesh, "default", import_weights=True)
    if rt:
        HumanService.set_character_skin(_skin_for(spec), basemesh, skin_type="GAMEENGINE")
    else:
        ModifierService.create_subsurf_modifier(basemesh, "Subdivision", levels=0, render_levels=2)
        HumanService.set_character_skin(_skin_for(spec), basemesh, skin_type="ENHANCED_SSS")
        _tune_skin(basemesh, spec)

    def part(subdir, asset, kind, mat="MAKESKIN", sub=1):
        HumanService.add_mhclo_asset(_find(subdir, asset), basemesh, asset_type=kind,
                                     subdiv_levels=sub, material_type=mat)
    part("eyes", "high-poly", "eyes")
    part("eyebrows", spec["eyebrows"], "eyebrows")
    part("eyelashes", spec.get("eyelashes", "eyelashes02"), "eyelashes")
    part("teeth", "teeth_base", "teeth")
    part("tongue", "tongue01", "tongue")
    for c in spec["clothes"]:
        part("clothes", c, "Clothes")
    cap, curve_hair, mesh_hair = HAIRSTYLES[spec["hair"]]
    if rt:  # mesh_hair (cards) wins; otherwise the strand style is exported as ribbons by rt_export
        cap, mesh_hair = None, spec.get("mesh_hair")
        curve_hair = [] if mesh_hair else curve_hair
    cards = []
    for asset, is_cap in ((cap, True), (mesh_hair, False)):
        if not asset:
            continue
        before = set(bpy.data.objects)
        part("hair", asset, "hair")
        for ob in set(bpy.data.objects) - before:
            if ob.type == "MESH":
                if not is_cap:
                    cards.append(ob)
                    if rt and "hair" not in ob.name.lower():
                        ob.name += "_hair"  # lets the realtime renderer tell hair cards from alpha cloth
                if is_cap:
                    _scalp_cap(ob, basemesh, spec["hair_colour"])
                else:
                    _tint_mesh_hair(ob, spec["hair_colour"])
    _eye_colour(basemesh, spec.get("eye_colour", "brown"))

    if rt:
        # Strand hair is authored on the default mesh and follows body shape through the surface's rest
        # position. Keep the default shape as `rest_position` so baking the targets does not strand the hair.
        import numpy as np
        kb = basemesh.data.shape_keys.key_blocks[0] if basemesh.data.shape_keys else None
        rest = np.empty(len(basemesh.data.vertices) * 3, np.float32)
        (kb.data if kb else basemesh.data.vertices).foreach_get("co", rest)
        TargetService.bake_targets(basemesh)  # body shape becomes plain geometry; only face units stay morphs
        shaped = np.empty_like(rest); basemesh.data.vertices.foreach_get("co", shaped)
        rest, shaped = rest.reshape(-1, 3), shaped.reshape(-1, 3)
    # 52 ARKit face units as shape keys, copied to eyebrows/lashes/teeth so they move together.
    FaceService.load_targets(basemesh, load_microsoft_visemes=False, load_arkit_faceunits=True)
    FaceService.interpolate_targets(basemesh)

    hair = []
    for piece in curve_hair:
        hair.append(_add_curve_hair(basemesh, piece, spec["hair_colour"]))
        tune_hair(hair[-1], frizz=0.05, noise=0.2, clump=0.25)
    beard = []
    if spec.get("beard"):
        beard.append(_add_curve_hair(basemesh, spec["beard"], spec["hair_colour"]))
        tune_hair(beard[-1], frizz=0.15, noise=0.2, clump=0.5)
    if rt:
        for h in hair + beard:
            _fit_strands(h, rest, shaped)
    scalp_mask(basemesh, hair, spec["hair_colour"], beard, shade=not rt, **({"radius": 0.014, "full": 8, "cards": cards} if rt else {}))
    hair += beard

    rig = ObjectService.find_object_of_type_amongst_nearest_relatives(basemesh, "Skeleton")
    root = rig or basemesh
    low = ObjectService.get_lowest_point(basemesh)
    root.location.z -= basemesh.matrix_world.translation.z + basemesh.matrix_world.to_scale().z * low
    ch = {"basemesh": basemesh, "rig": rig, "hair": hair}
    if not rt:
        refine_materials(ch)
    return ch


def face_key(basemesh, unit):
    """Shape key for an ARKit face unit name such as 'mouthSmileLeft'."""
    want = TargetService.expression_name_to_shapekey_name(unit) if hasattr(TargetService, "expression_name_to_shapekey_name") else unit
    keys = basemesh.data.shape_keys.key_blocks
    for cand in (want, unit):
        if cand in keys:
            return keys[cand]
    for k in keys:
        if k.name.lower().endswith(unit.lower()):
            return k
    return None
