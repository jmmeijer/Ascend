export type Finger = { clientX: number; clientY: number };

// Screen Y grows downward. Negate the screen angle to rotate world space.
// At very small spans the angle is undefined and contact jitter dominates.
export function pairChange(a: Finger, b: Finger, c: Finger, d: Finger) {
  const x = b.clientX - a.clientX,
    y = b.clientY - a.clientY;
  const u = d.clientX - c.clientX,
    v = d.clientY - c.clientY;
  const before = Math.hypot(x, y),
    after = Math.hypot(u, v);
  if (Math.min(before, after) < 12) return { twist: 0, ratio: 1 };
  return {
    twist: Math.atan2(y * u - x * v, x * u + y * v),
    ratio: after / before,
  };
}

export function approach(zoom: number) {
  const t = Math.max(0, Math.min(1, (zoom - 6) / 18));
  return t * t * (3 - 2 * t);
}

// Sample the line of sight from the pivot to the camera. Lift away from
// ridges while keeping distance and the selected surface point fixed.
export function clearPitch(
  request: number,
  distance: number,
  radius: number,
  terrain: (y: number, z: number) => number,
) {
  if (!request || distance > 1) return request;
  function safe(angle: number) {
    const dy = -distance * Math.sin(angle),
      dz = -distance * Math.cos(angle);
    for (let i = 12; i >= 1; i--) {
      const t = i / 12,
        y = t * dy,
        z = -radius + t * dz;
      if (Math.hypot(y, z) < terrain(y, z) + 0.0015 * t) return false;
    }
    return true;
  }
  if (safe(request)) return request;
  let low = 0,
    high = request;
  for (let i = 0; i < 7; i++) {
    const mid = (low + high) / 2;
    if (safe(mid)) low = mid;
    else high = mid;
  }
  return low;
}
