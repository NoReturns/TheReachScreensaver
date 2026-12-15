# Turns the frames written by capture.mjs into an H.264 MP4 with Blender's bundled encoder.
#   blender --background --factory-startup --python encode.py -- <frame folder> <fps> <output.mp4> [MEDIUM|LOW]
import bpy, os, sys
folder, fps, out = sys.argv[sys.argv.index('--') + 1:][:3]
frames = sorted(f for f in os.listdir(folder) if f.startswith('f') and f.endswith('.jpg'))
scene = bpy.context.scene
editor = scene.sequence_editor_create()
strips = editor.strips if hasattr(editor, 'strips') else editor.sequences
strip = strips.new_image('frames', os.path.join(folder, frames[0]), 1, 1)
for f in frames[1:]: strip.elements.append(f)
strip.frame_final_duration = len(frames)
image = bpy.data.images.load(os.path.join(folder, frames[0]))
render = scene.render
render.resolution_x, render.resolution_y, render.resolution_percentage = *image.size, 100
render.fps, scene.frame_start, scene.frame_end = int(fps), 1, len(frames)
scene.view_settings.view_transform = 'Standard'
if hasattr(render.image_settings, 'media_type'): render.image_settings.media_type = 'VIDEO'
render.image_settings.file_format = 'FFMPEG'
render.ffmpeg.format, render.ffmpeg.codec = 'MPEG4', 'H264'
render.ffmpeg.constant_rate_factor, render.ffmpeg.ffmpeg_preset, render.ffmpeg.gopsize = (sys.argv[-1] if sys.argv[-1] in ('MEDIUM', 'LOW') else 'HIGH'), 'GOOD', int(fps)
render.filepath, render.use_file_extension = out, False
bpy.ops.render.render(animation=True)
print('WROTE', out, os.path.getsize(out))
