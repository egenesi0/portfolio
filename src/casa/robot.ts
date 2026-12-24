// The head of every robot in Tegola: a television with one red eye and two aerials.
import { Group } from 'three';
import { Ink } from './ink';
import { disc } from './parts';

/** Where the eye rests on the screen. */
export const EYE_AT = [-6.5, 22, 17] as const;

export function robotHead(lamp = 0) {
  const head = new Group();
  const h = new Ink();
  h.whole = true;
  h.lamp = lamp;
  h.box(-31, 0, -19, 62, 44, 38, 'teal', { side: 'tealDark', ink: 1.9 });
  h.poly([[-26, 5, 19.4], [13, 5, 19.4], [13, 39, 19.4], [-26, 39, 19.4]], 'robot');
  h.path([[-26, 5, 19.4], [13, 5, 19.4], [13, 39, 19.4], [-26, 39, 19.4]], 1.5, true);
  disc(h, 22, 31, 17, 4.6, 'orange', 4, 12);
  disc(h, 22, 18, 17, 4.6, 'orange', 4, 12);
  h.line([-6, 44, 0], [-20, 66, 0], 2.6);
  h.line([-2, 44, 0], [10, 68, 0], 2.6);
  head.add(h.build());
  const eye = new Group();
  const e = new Ink();
  e.lamp = lamp;
  disc(e, 0, 0, 0, 10.5, 'robotEye', 5);
  e.poly([[-5, 2, 5.6], [-1, 2, 5.6], [-1, 6, 5.6], [-5, 6, 5.6]], 'white');
  eye.add(e.build());
  eye.position.set(...EYE_AT);
  head.add(eye);
  return { head, eye };
}
