import sys;from model import *;import anim,time,os
mode,out,fr=sys.argv[1:4];R=SC.render;R.use_motion_blur=False
import mathutils
fl=lathe if 0 else None
me=mesh([(-60,-40,-1.815),(60,-40,-1.815),(60,9,-1.815),(-60,9,-1.815)],[(0,1,2,3)]);P=np.linspace(0,PI/2,16);V=[];[V.extend([(-60,9+6*np.sin(t),-1.815+6-6*np.cos(t)),(60,9+6*np.sin(t),-1.815+6-6*np.cos(t))]) for t in P];V+=[(-60,15,60),(60,15,60)];m2=mesh(V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(V)//2-1)])
pm=bpy.data.materials.new('set');pm.use_nodes=True;b=pm.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*hx('1E6E78'),1);b.inputs['Roughness'].default_value=.38
FL=[]
for q in(me,m2):o=bpy.data.objects.new('set',q);SC.collection.objects.link(o);q.materials.append(pm);q.polygons.foreach_set('use_smooth',[True]*len(q.polygons));FL.append(o)
cy.max_bounces=4;cy.glossy_bounces=3;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03
if mode=='p':
    R.resolution_x,R.resolution_y=3840,2160;cy.samples=1;cy.use_denoising=False;cy.use_adaptive_sampling=False;cy.max_bounces=0;cy.pixel_filter_type='BOX';cy.filter_width=.01;vl=SC.view_layers[0];vl.use_pass_z=vl.use_pass_normal=vl.use_pass_object_index=True;vl.pass_alpha_threshold=0;vl.use_pass_combined=False;R.film_transparent=True;s=R.image_settings;s.media_type='MULTI_LAYER_IMAGE';s.file_format='OPEN_EXR_MULTILAYER';s.color_depth='32';s.exr_codec='ZIPS'
else:R.resolution_x,R.resolution_y=(1600,900) if len(sys.argv)<6 else (640,360);cy.samples=int(sys.argv[4]) if len(sys.argv)>4 else 12;R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA'
for f in eval(fr):
    t=time.time();h=f>=120
    for o in FL:o.hide_render=not h or mode=='p'
    R.film_transparent=not h or mode=='p';explode(anim.ex(f) if not h else 0);a=anim.cam(f);look(*a,sy=0.);sweep(anim.swp(f));iris(anim.irs(f));bpy.context.view_layer.update()
    import json;MV=(cd.lens/36,[list(r) for r in CAM.matrix_world.inverted()],{k:list(map(float,v)) for k,v in SHIFT.items()});json.dump(MV,open(f'{out}/{f:04d}.json','w'))
    R.filepath=f'{out}/{f:04d}'+('.exr' if mode=='p' else '.png');bpy.ops.render.render(write_still=True);print('T',f,round(time.time()-t,1),flush=True)
if mode=='p':import pickle;pickle.dump((IDX,WIRE),open('wire.pkl','wb'))
