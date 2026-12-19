// The carrying handle: a flat steel strap riveted to the side as a loop, its ends inside the wall.
part('fire-extinguisher-sonnet/handle', ({ finish, ext: E }) => rod({
  path: [[E.radius - 0.004, 0.37, 0], [E.radius + 0.026, 0.37, 0], [E.radius + 0.026, 0.275, 0], [E.radius - 0.004, 0.275, 0]],
  section: [0.02, 0.004], across: [0, 0, 1], bends: 2,
  colour: tone(colour(finish), 0.9), material: 'painted steel',
}))
