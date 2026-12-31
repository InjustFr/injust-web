const STEP = 5;
const BIG_STEP = 25;

export type Focus = { x: number; y: number };
export type ImageFocus = Focus & { id: string };
type Move = [keyof Focus, number];

export const CENTER: Readonly<Focus> = Object.freeze({ x: 50, y: 50 });

const ARROWS = new Map<string, Move>([
    ['ArrowLeft', ['x', -1]],
    ['ArrowRight', ['x', 1]],
    ['ArrowUp', ['y', -1]],
    ['ArrowDown', ['y', 1]],
]);

const EDGES = new Map<string, Move>([
    ['Home', ['x', 0]],
    ['End', ['x', 100]],
    ['PageUp', ['y', 0]],
    ['PageDown', ['y', 100]],
]);

export function snap(value: number) {
    return Math.min(100, Math.max(0, Math.round(value / STEP) * STEP));
}

export function pointerFocus(clientX: number, clientY: number, rect: { left: number; top: number; width: number; height: number }): Focus {
    return { x: snap(((clientX - rect.left) / rect.width) * 100), y: snap(((clientY - rect.top) / rect.height) * 100) };
}

export function keyFocus(focus: Focus, key: string, shift: boolean): Focus | null {
    const jump = EDGES.get(key);
    if (jump) {
        const [edge, value] = jump;
        return { ...focus, [edge]: value };
    }
    const arrow = ARROWS.get(key);
    if (!arrow) return null;
    const [axis, direction] = arrow;
    return { ...focus, [axis]: snap(focus[axis] + direction * (shift ? BIG_STEP : STEP)) };
}

export function objectPosition(focus: Focus) {
    return `${focus.x}% ${focus.y}%`;
}
