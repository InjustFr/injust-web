import { onBeforeUnmount, onMounted } from 'vue';

const CONTROLS = ':is(a[href], button):not([tabindex="-1"])';
const POP_INS = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], .toast';

type Level = { node: Element; block: Element; siblings: Element[]; index: number; position: number };
type Held = { element: HTMLElement; popIn: HTMLElement | null; levels: Level[]; opener: Held | null };

const controlsIn = (node: Element) => [...(node.matches(CONTROLS) ? [node as HTMLElement] : []), ...node.querySelectorAll<HTMLElement>(CONTROLS)].filter((control) => control.checkVisibility());
const lostFocus = () => document.activeElement === null || document.activeElement === document.body;

function openerOf(popIn: HTMLElement | null, previous: Held | null): Held | null {
    if (popIn === null) return null;
    for (let held = previous; held; held = held.opener) {
        if (held.popIn === popIn) return held.opener;
    }
    return previous;
}

function hold(element: HTMLElement, previous: Held | null): Held {
    const popIn = element.closest<HTMLElement>(POP_INS);
    const levels: Level[] = [];
    for (let node: Element = element; node.parentElement && node !== popIn && node.id !== 'main'; node = node.parentElement) {
        const siblings = [...node.parentElement.children];
        levels.push({ node, block: node.parentElement, siblings, index: siblings.indexOf(node), position: controlsIn(node).indexOf(element) });
    }
    return { element, popIn, levels, opener: openerOf(popIn, previous) };
}

function replacementIn({ block, siblings, index, position }: Level): HTMLElement | undefined {
    const next = block.children[index] ?? block.lastElementChild;
    if (!next) return undefined;
    const controls = controlsIn(next);
    return (siblings.includes(next) ? controls[position] : undefined) ?? controls[0];
}

function targetOf(held: Held | null): HTMLElement | null {
    if (!held) return document.getElementById('main');
    if (held.element.isConnected) return held.element;
    if (held.popIn && !held.popIn.isConnected) return targetOf(held.opener);
    const removed = held.levels.findIndex(({ node, block }) => !node.isConnected && block.isConnected);
    const around = held.levels.slice(removed).filter(({ block }) => block.id !== 'main');
    return around.map(replacementIn).find(Boolean) ?? held.popIn ?? document.getElementById('main');
}

export function useKeptFocus() {
    let held: Held | null = null;

    const follow = ({ target }: FocusEvent) => { held = hold(target as HTMLElement, held); };
    const letGo = () => { if (lostFocus()) held = null; };
    const takenOff = ({ element }: Held, records: MutationRecord[]) => !element.isConnected || records.some(({ removedNodes }) => [...removedNodes].some((node) => node.contains(element)));
    const giveBack = (records: MutationRecord[]) => { if (held && lostFocus() && takenOff(held, records)) targetOf(held)?.focus({ preventScroll: true }); };
    const observer = new MutationObserver(giveBack);

    onMounted(() => {
        document.addEventListener('focusin', follow);
        document.addEventListener('click', letGo, true);
        observer.observe(document.body, { childList: true, subtree: true });
    });

    onBeforeUnmount(() => {
        document.removeEventListener('focusin', follow);
        document.removeEventListener('click', letGo, true);
        observer.disconnect();
    });
}
