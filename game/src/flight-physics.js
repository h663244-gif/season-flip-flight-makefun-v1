// Flight model: each season bends the physics — spring rain drag, summer
// thermal lift, autumn leaf-gusts, winter ice crosswind with slippery controls.
import { SEASONS, clamp } from './season-world.js';

export function createPlaneState() {
  return { x: 0, y: 0.05, vx: 0, vy: 0, bank: 0, pitch: 0, throttle: 0.62, heading: 42 };
}
export function stepPlane(plane, steer, mouse, seasonIndex, time, dt) {
  const phys = SEASONS[seasonIndex].physics;
  if (steer.throttleUp) plane.throttle = clamp(plane.throttle + dt * 0.55, 0.15, 1);
  if (steer.throttleDown) plane.throttle = clamp(plane.throttle - dt * 0.55, 0.15, 1);
  let ax = steer.x * 2.6, ay = steer.y * 2.2;
  if (mouse && steer.x === 0 && steer.y === 0) {
    ax = clamp((mouse.x * 0.85 - plane.x) * 3.2, -2.6, 2.6);
    ay = clamp((mouse.y * 0.62 - plane.y) * 3.0, -2.2, 2.2);
  }
  // season forces
  ay += phys.lift * 0.85;                                   // summer thermals
  ax += Math.sin(time * 1.7) * phys.gust * 0.85;            // autumn / winter gusts
  ay += Math.cos(time * 2.3) * phys.gust * 0.22;
  const damp = Math.exp(-dt * (2.6 / phys.slip));           // winter = slippery
  plane.vx = plane.vx * damp + ax * dt;
  plane.vy = plane.vy * damp + ay * dt;
  plane.x = clamp(plane.x + plane.vx * dt, -0.92, 0.92);
  plane.y = clamp(plane.y + plane.vy * dt, -0.72, 0.78);
  plane.bank += (clamp(plane.vx * 0.55, -0.85, 0.85) - plane.bank) * Math.min(1, dt * 7);
  plane.pitch += (clamp(plane.vy * 0.5, -0.6, 0.6) - plane.pitch) * Math.min(1, dt * 7);
  plane.heading = (plane.heading + plane.bank * dt * 26 + 360) % 360;
  return plane;
}
export function planeInstruments(plane, seasonIndex) {
  const phys = SEASONS[seasonIndex].physics;
  return {
    altitude: 900 + (plane.y + 0.72) / 1.5 * 8600,
    speed: (86 + plane.throttle * 205) * phys.drag,
    heading: plane.heading,
  };
}
export function ringPassed(plane, ring) {
  const dx = plane.x - ring.x, dy = plane.y - ring.y;
  return Math.hypot(dx, dy) < ring.kind.radius;
}
