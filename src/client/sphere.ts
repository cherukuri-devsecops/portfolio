// A rotating 3D skill sphere: Three.js draws the globe, and the skills are HTML
// buttons placed over it, so their text stays sharp and clickable.
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
} from 'three';
import { all, byId } from './dom';

const IDLE = 0.0035; // radians per frame
const CAMERA_DISTANCE = 900; // 1 unit is 1 CSS pixel at the centre of the sphere
const X_AXIS = new Vector3(1, 0, 0);
const Y_AXIS = new Vector3(0, 1, 0);

interface Skill {
  el: HTMLButtonElement;
  position: Vector3; // on a sphere of radius 1
}

// Spread points evenly over a sphere (Fibonacci spiral).
function spiral(count: number): Vector3[] {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) * 2) / count;
    const ring = Math.sqrt(1 - y * y);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    return new Vector3(Math.cos(angle) * ring, -y, Math.sin(angle) * ring);
  });
}

// Link every skill to its three nearest neighbours.
function network(points: Vector3[]): BufferGeometry {
  const links = new Map<string, [Vector3, Vector3]>();
  points.forEach((a, i) => {
    points
      .map((b, j) => ({ j, distance: a.distanceTo(b) }))
      .filter(({ j }) => j !== i)
      .sort((m, n) => m.distance - n.distance)
      .slice(0, 3)
      .forEach(({ j }) => links.set(`${Math.min(i, j)}-${Math.max(i, j)}`, [a, points[j]]));
  });
  return new BufferGeometry().setFromPoints([...links.values()].flat());
}

function dots(points: Vector3[], size: number, opacity: number): Points {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points.flatMap((p) => p.toArray()), 3));
  const material = new PointsMaterial({ color: 0x93c5fd, size, transparent: true, opacity, depthWrite: false });
  return new Points(geometry, material);
}

function createGlobe(skills: Vector3[]): Group {
  const line = (color: number, opacity: number) =>
    new LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

  const globe = new Group();
  const core = new WireframeGeometry(new IcosahedronGeometry(0.62, 2));
  globe.add(
    new LineSegments(core, line(0x3b82f6, 0.28)),
    new LineSegments(network(skills), line(0x93c5fd, 0.22)),
    dots(skills, 5, 0.9),
    dots(spiral(220).map((p) => p.multiplyScalar(0.82)), 2, 0.55),
  );
  return globe;
}

// Returns null when the browser cannot use WebGL. The skill labels still rotate.
function createRenderer(): WebGLRenderer | null {
  try {
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    return renderer;
  } catch (error) {
    console.warn('WebGL unavailable:', error);
    return null;
  }
}

export function initSphere(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const box = byId('sphere-box');
  const sphere = byId('sphere');

  // One label for each distinct skill that has a filter button.
  const chips = new Map<string, HTMLButtonElement>();
  for (const chip of all<HTMLButtonElement>('#skills .chips button')) {
    const label = chip.textContent ?? '';
    if (!chips.has(label)) chips.set(label, chip);
  }
  if (!chips.size) return;

  let down: { x: number; y: number } | null = null; // last pointer position while dragging
  let moved = 0; // distance dragged, to tell a drag from a click
  let hovering = false;
  let visible = true;
  let frame = 0;
  let speedX = 0;
  let speedY = IDLE;

  const positions = spiral(chips.size);
  const skills: Skill[] = [...chips].map(([label, chip], i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1; // keyboard users have the same buttons in the skills list
    el.textContent = label;
    el.addEventListener('click', () => {
      if (moved > 5) return;
      if (chip.getAttribute('aria-pressed') === 'true') {
        byId('experience').scrollIntoView();
      } else {
        chip.click();
      }
    });
    sphere.append(el);
    return { el, position: positions[i] };
  });

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 1, CAMERA_DISTANCE * 2);
  camera.position.z = CAMERA_DISTANCE;
  const frameGroup = new Group(); // sizes the sphere to fit the box
  const globe = createGlobe(positions); // rotates
  frameGroup.add(globe);
  scene.add(frameGroup);

  const renderer = createRenderer();
  if (renderer) {
    renderer.domElement.setAttribute('aria-hidden', 'true');
    sphere.prepend(renderer.domElement);
  }

  const projected = new Vector3();

  function draw(): void {
    const width = sphere.clientWidth;
    const height = sphere.clientHeight;
    if (!width || !height) return;

    scene.updateMatrixWorld();
    for (const { el, position } of skills) {
      projected.copy(position).applyMatrix4(globe.matrixWorld);
      const radius = frameGroup.scale.z;
      const depth = (projected.z / radius + 1) / 2; // 0 at the back, 1 at the front
      projected.project(camera);
      const x = (projected.x * width) / 2;
      const y = (-projected.y * height) / 2;
      el.style.transform =
        `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ` +
        `scale(${(0.65 + 0.45 * depth).toFixed(3)})`;
      el.style.opacity = (0.18 + 0.82 * depth * depth).toFixed(3);
      el.style.zIndex = String(Math.round(depth * 100) + 1);
      el.style.pointerEvents = depth > 0.45 ? 'auto' : 'none';
    }
    renderer?.render(scene, camera);
  }

  function resize(): void {
    const width = sphere.clientWidth;
    const height = sphere.clientHeight;
    if (!width || !height) return;

    // Leave room at the edges so the labels are not cut off.
    const radius = Math.max(40, Math.min(width / 2 - 76, height / 2 - 22));
    frameGroup.scale.setScalar(radius);
    camera.aspect = width / height;
    camera.fov = (2 * Math.atan(height / 2 / CAMERA_DISTANCE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    renderer?.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer?.setSize(width, height, false);
    draw();
  }

  function turn(ax: number, ay: number): void {
    globe.rotateOnWorldAxis(Y_AXIS, ay);
    globe.rotateOnWorldAxis(X_AXIS, ax);
  }

  function animate(): void {
    frame = 0;
    if (!down && !hovering) {
      turn(speedX, speedY);
      speedX *= 0.95; // a flick slows back to the idle spin
      speedY += (IDLE - speedY) * 0.04;
      draw();
    }
    start();
  }

  function start(): void {
    if (!frame && visible && !reducedMotion.matches) frame = requestAnimationFrame(animate);
  }

  sphere.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY };
    moved = 0;
  });
  sphere.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    down = { x: e.clientX, y: e.clientY };
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 5 && !sphere.hasPointerCapture(e.pointerId)) sphere.setPointerCapture(e.pointerId);
    speedX = dy * 0.006;
    speedY = dx * 0.006;
    turn(speedX, speedY);
    draw();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    sphere.addEventListener(type, () => (down = null));
  }
  sphere.addEventListener('pointerenter', (e) => (hovering = e.pointerType === 'mouse'));
  sphere.addEventListener('pointerleave', () => {
    hovering = false;
    down = null;
  });

  // Stop animating while the sphere is scrolled out of view.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  }).observe(sphere);
  new ResizeObserver(resize).observe(sphere);
  reducedMotion.addEventListener('change', start);

  box.hidden = false;
  turn(0.25, 0.4);
  resize();
  start();
}
