// Paper engineering. The spine runs along z, the viewer is at +z, y is up. Pages turn round the spine.
//
// A V-fold is two rigid panels joined at a crease. Each is glued to its page along a line that leaves the spine at `alpha`.
// The panels' corners are square, so the crease always stays at 90 degrees to both glue lines. With page angles aL and aR
// (0 = flat on the right, PI = flat on the left) that leaves exactly one place for the crease, found below.
export const dir = (a) => [Math.cos(a), Math.sin(a), 0];
/** s = 1: arms come toward the viewer and the piece falls backward as the book shuts. s = -1: the other way round. */
export function vfold(aL, aR, alpha, s = 1) {
  const k = Math.cos((aL - aR) / 2), b = dir((aL + aR) / 2), g = Math.PI / 2 + Math.atan(Math.tan(alpha) * k);
  const arm = (e) => [Math.sin(alpha) * e[0], Math.sin(alpha) * e[1], s * Math.cos(alpha)];
  return { left: arm(dir(aL)), right: arm(dir(aR)), crease: [Math.sin(g) * b[0], Math.sin(g) * b[1], s * Math.cos(g)] };
}
