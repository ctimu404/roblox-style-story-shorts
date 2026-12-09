# usage: blender -b --factory-startup --python build.py -- <storyId>
import sys,os,json
ID=sys.argv[sys.argv.index("--")+1]
ROOT=os.environ.get("STORY_ROOT") or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..")); LIB=os.path.join(ROOT,"library"); S=os.path.join(ROOT,"stories",ID)
G=globals()
exec(compile(open(os.path.join(LIB,"blender","core.py"),encoding="utf8").read(),"core.py","exec"),G)
cfg=json.load(open(os.path.join(S,"story.json"),encoding="utf8")); CH=json.load(open(os.path.join(LIB,"characters.json"),encoding="utf8"))
if cfg.get("hair7", True):   # hair7 = procedural Roblox-style hair (library/blender/hair7lib.py); false -> legacy core.py hair
    exec(compile(open(os.path.join(LIB,"blender","hair7lib.py"),encoding="utf8").read(),"hair7lib.py","exec"),G)
    for k_,c_ in CH.items():
        if c_.get("style") in H7_STYLE_MAP: c_["style"]=H7_STYLE_MAP[c_["style"]]+"7"
        elif c_.get("style") in STY: c_["style"]=c_["style"]+"7"
    for k_,v_ in cfg.get("styles7",{}).items(): CH[k_]["style"]=v_+"7"
for k_,v_ in cfg.get("haircols",{}).items(): CH[k_]["hair"]=v_

for n in cfg["characters"]:
    c=CH[n]; h=lambda k:int(c[k],16)
    G["SHIRT_TEX"]=c.get("shirt_tex","cloth")
    person(n,h("skin"),h("shirt"),h("pants"),h("shoe"),h("hair"),c["style"],c.get("extra",""))
    for k_,v_ in c.get("outfit",[]): outfit(n,k_,int(v_,16))
    if c.get("accessory")=="tophat": tophat(n)
    if c.get("accessory")=="beanie": beanie(n,int(c["acc_color"],16))
exec(compile(open(os.path.join(LIB,"blender","sets",cfg["set"]+".py"),encoding="utf8").read(),"set.py","exec"),G)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(S,"scene.blend"))
bpy.ops.export_scene.gltf(filepath=os.path.join(S,"scene.glb"),export_format="GLB",export_apply=True)
print("BUILD OK")
