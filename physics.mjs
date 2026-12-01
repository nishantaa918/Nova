/**
 * NOVA projectile motion model.
 * SI units throughout. Assumes a level launch/landing surface and no air resistance.
 */
export function calculateProjectile({ speed, angleDeg, gravity }) {
  for (const [name, value] of Object.entries({ speed, angleDeg, gravity })) {
    if (!Number.isFinite(value)) throw new TypeError(`${name} must be a finite number`);
  }
  if (speed <= 0) throw new RangeError("speed must be greater than zero");
  if (gravity <= 0) throw new RangeError("gravity must be greater than zero");
  if (angleDeg < 0 || angleDeg > 90) throw new RangeError("angleDeg must be between 0 and 90 degrees");

  const angle = angleDeg * Math.PI / 180;
  const horizontalVelocity = speed * Math.cos(angle);
  const verticalVelocity = speed * Math.sin(angle);
  const flightTime = (2 * verticalVelocity) / gravity;
  const range = horizontalVelocity * flightTime;
  const maxHeight = (verticalVelocity ** 2) / (2 * gravity);

  return { horizontalVelocity, verticalVelocity, gravity, flightTime, range, maxHeight };
}

export function projectilePosition({ horizontalVelocity, verticalVelocity, gravity }, time) {
  if (![horizontalVelocity, verticalVelocity, gravity, time].every(Number.isFinite)) {
    throw new TypeError("Projectile state and time must be finite numbers");
  }
  if (gravity <= 0 || time < 0) throw new RangeError("gravity must be positive and time cannot be negative");
  return {
    x: horizontalVelocity * time,
    y: Math.max(0, verticalVelocity * time - 0.5 * gravity * time * time)
  };
}
