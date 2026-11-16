// This target is owned by the retained R28 left-sector draw. Three dispatches
// dispose on setSize reallocation and rebuilds its GL state on context restore.
let s3Ready = false;
let s3Tracked = false;
let s3Checks = 0;
function r32ValidateS3(target, canvas, gl) {
  if (!s3Tracked) {
    const invalidate = () => { s3Ready = false; };
    target.addEventListener('dispose', invalidate);
    canvas.addEventListener('webglcontextrestored', invalidate);
    s3Tracked = true;
  }
  if (s3Ready) return;
  s3Checks++;
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw Error('Incomplete S3');
  }
  s3Ready = true;
}
