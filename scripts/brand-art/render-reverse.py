import bpy, math, sys, os, mathutils
from mathutils import Vector
out = sys.argv[sys.argv.index('--')+1]
pick = sys.argv[sys.argv.index('--')+2:]
os.makedirs(out,exist_ok=True)
font_path=os.environ.get('REVERSE_FONT_PATH','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')

def rgb(h):
    s=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((i/12.92 if i<=.04045 else ((i+.055)/1.055)**2.4) for i in s)

def mat(h, rough=.33,metal=.03):
    n='m'+h+str(rough)
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.diffuse_color=(*rgb(h),1);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=m.diffuse_color;b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=.22;b.inputs['Coat Roughness'].default_value=.2
    return m

def vol(name,pts,depth,material,bevel=.04,y=0,parent=None):
    n=len(pts); pts = list(reversed(pts)) if sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n)) < 0 else pts; vs=[(x,y+d,z) for d in (-depth/2,depth/2) for x,z in pts]
    fs=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
    for i in range(n):
        j=(i+1)%n
        fs.append((i,n+i,n+j,j))
    msh=bpy.data.meshes.new(name);msh.from_pydata(vs,[],fs);msh.update()
    ob=bpy.data.objects.new(name,msh);bpy.context.collection.objects.link(ob);ob.data.materials.append(material)
    if parent:ob.parent=parent
    if bevel:
        b=ob.modifiers.new('Rounded polished edge','BEVEL');b.width=bevel;b.segments=3
        b=ob.modifiers.new('Weighted face normals','WEIGHTED_NORMAL');b.keep_sharp=True
    return ob

def rounded(x,z,w,h,r):
    pts=[]
    for cx,cz,st in [(x+w/2-r,z+h/2-r,0),(x-w/2+r,z+h/2-r,90),(x-w/2+r,z-h/2+r,180),(x+w/2-r,z-h/2+r,270)]:
        for j in range(5):
            a=math.radians(st+90*j/4)
            pts.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    return pts

def box(n,x,z,w,h,r,depth,c,y,p):
    return vol(n,rounded(x,z,w,h,r),depth,mat(c),min(depth*.22,.018),y,p)

def text(label,x,z,maxw,h,col,p,y=-.235):
    curve=bpy.data.curves.new(label,'FONT');curve.body=label;curve.font=bpy.data.fonts.get('DejaVu Sans Bold') or bpy.data.fonts.load(font_path)
    curve.align_x='CENTER';curve.align_y='CENTER';curve.size=h;curve.extrude=.008;curve.bevel_depth=.004
    obj=bpy.data.objects.new(label,curve);bpy.context.collection.objects.link(obj);obj.parent=p
    obj.location=(x,y,z);obj.rotation_euler=(math.pi/2,0,0);obj.data.materials.append(mat(col,.48))
    bpy.context.view_layer.update()
    if obj.dimensions.x>maxw:
        s=maxw/obj.dimensions.x;obj.scale=(s,s,s)

def group(name,x,z,ang=0,yaw=0,scale=1,dep=0):
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.location=(x,dep,z);e.rotation_euler=(math.radians(1.5),math.radians(ang),math.radians(yaw));e.scale=(scale,)*3
    return e

def doc(label,main,fold,p,kind):
    w=1.76;h=2.38; f=.48;x=w/2;z=h/2
    pts=[(-x,-z),(x,-z),(x,z-f),(x-f,z),(-x,z)]
    vol('Document',pts,.32,mat(main,.265,.13),.105,0,p)
    # Fold is a raised inset, not a texture; keep it inside the bevel.
    tri=[(x-f+.015,z-.074),(x-.075,z-f-.018),(x-f+.015,z-f-.018)]
    vol('Raised corner fold',tri,.045,mat(fold,.31,.10),.016,-.158,p)
    if kind=='source':
        box('page art frame',0,.24,1.0,.68,.09,.048,'f5e6f4',-.169,p)
        box('page art tile',-.20,.24,.32,.40,.045,.025,fold,-.198,p)
        for zz,ww in zip([.38,.23,.08],[.33,.30,.25]):
            box('short rule',.215,zz,ww,.055,.022,.025,main,-.201,p)
        text(label,0,-.52,1.38,.51,'fff8f0',p)
    elif kind=='pdf':
        box('page red seal',0,-.38,1.30,.61,.105,.082,'a82439',-.18,p)
        for zz,xx,ww in [( .46,-.16,.86),(.23,-.07,1.04),(.015,-.12,.94)]:
            box('page rule',xx,zz,ww,.095,.043,.041,'d6a4aa',-.171,p)
        text(label,0,-.375,1.08,.45,'fff7ec',p,y=-.247)
    elif kind=='word':
        for zz,xx,ww in [(.46,-.13,.84),(.23,-.03,1.03),(.0,-.14,.83)]:
            box('word rule',xx,zz,ww,.095,.043,.045,fold,-.18,p)
        text(label,0,-.55,1.41,.44,'f9fcff',p)
    else:
        box('picture',0,.23,1.26,.82,.09,.05,'f8f5ef',-.183,p)
        vol('mountains',[(-.53,-.035),(-.17,.33),(.075,.09),(.27,.26),(.54,-.035)],.045,mat(fold),.024,-.216,p)
        box('sun',.24,.43,.16,.16,.075,.04,'ffc268',-.213,p)
        text(label,0,-.54,1.37,.52,'fff9f1',p)

series={'pmd':('PMD','79235a','e897c1'),'pm6':('PM6','3f3f85','aca5ec'),'p65':('P65','66418c','d3abe8')}

def lighting(scene):
    world=bpy.data.worlds.new('Neutral studio') if bpy.data.worlds.get('Neutral studio') is None else bpy.data.worlds.get('Neutral studio')
    world.use_nodes=True
    world.node_tree.nodes['Background'].inputs[0].default_value=(.50,.52,.60,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.60
    scene.world=world
    for name,loc,power,sz,color in [
        ('Key',(-3,-5,6),560,4.4,(1,.90,.82)),
        ('Fill',(5,-4,2),285,3.25,(.82,.88,1)),
        ('Rim',(2,3,5),710,3.0,(1,.90,.79))]:
        data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=sz;data.color=color
        obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj);obj.location=loc
        obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()
    ca=bpy.data.cameras.new('Camera');co=bpy.data.objects.new('Camera',ca);bpy.context.collection.objects.link(co)
    co.location=(.85,-13,3.4);co.rotation_euler=(-co.location).to_track_quat('-Z','Y').to_euler()
    ca.type='ORTHO';ca.ortho_scale=6.03;scene.camera=co
    scene.render.engine='CYCLES';scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.cycles.max_bounces=5
    scene.render.threads_mode='FIXED';scene.render.threads=8
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.resolution_x=640;scene.render.resolution_y=408;scene.render.resolution_percentage=100
    scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'

for ver,(label,c,fold) in series.items():
    for fmt in ('pdf','word','image'):
        key=('reverse-' if ver=='pmd' else 'reverse-'+ver+'-')+fmt
        if pick and key not in pick:continue
        bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
        lighting(bpy.context.scene)
        src=group(label,-1.68,-.02,ang=-8 if ver=='pmd' else (-4 if ver=='pm6' else -11),yaw=-15,scale=1.02,dep=.075)
        doc(label,c,fold,src,'source')
        # Canted extrusion with rounded head and golden finish.
        arrow=group('Conversion',-.005,.04,ang=-3,yaw=-2,dep=-.24)
        vol('Gold conversion arrow',[(-.49,-.12),(.02,-.12),(.02,-.30),(.50,0),(.02,.30),(.02,.12),(-.49,.12)],.22,mat('ef9e21',.29,.12),.055,0,arrow)
        if fmt=='pdf':
            p=group('PDF',1.49,.04,ang=8,yaw=13,scale=1.06);doc('PDF','fff1e6','df5960',p,'pdf')
        elif fmt=='word':
            p=group('RTF',2.10,.50,ang=9,yaw=12,scale=.70,dep=.34);doc('RTF','355da8','b9d2f6',p,'word')
            p=group('DOCX',1.20,-.40,ang=-4,yaw=5,scale=.78,dep=-.12);doc('DOCX','164d97','98c4ff',p,'word')
        else:
            p=group('JPG',1.12,.77,ang=-7,yaw=4,scale=.54,dep=.30);doc('JPG','d27535','e4ae68',p,'image')
            p=group('PNG',2.11,.06,ang=8,yaw=12,scale=.54,dep=.075);doc('PNG','237f72','4fb5a0',p,'image')
            p=group('SVG',1.12,-.74,ang=-9,yaw=5,scale=.55,dep=-.13);doc('SVG','2d5999','76b0e9',p,'image')
        s=bpy.context.scene;s.render.filepath=os.path.join(out,key+'.png')
        bpy.ops.render.render(write_still=True)
