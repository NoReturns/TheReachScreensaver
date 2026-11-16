// Only the primary chooses a pose. Followers retain R33's newest-pose rule.
function r34PoseSlot(elapsed, fps) {
  return Math.floor(elapsed * fps / 1000);
}

function r34PoseTick(slot, fps, warmMs) {
  return (slot - warmMs * fps / 1000) * (120 / fps);
}
