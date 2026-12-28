import { onBeforeUnmount, onMounted } from 'vue';

const CONTROLS = ':is(a[href], button):not([tabindex="-1"])';
const POP_INS = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], .toast';

const controlsIn = (node) => [...(node.matches(CONTROLS) ? [node] : []), ...node.querySelectorAll(CONTROLS)].filter((control) => control.checkVisibility());
const lostFocus = () => document.activeElement === null || document.activeElement === document.body;

function openerOf(popIn, previous) {
    if (popIn === null) return null;
    for (let held = previous; held; held = held.opener) {
        if (held.popIn === popIn) return held.opener;
    }
    return previous;
}

function hold(element, previous) {
    const popIn = element.closest(POP_INS);
    const levels = [];
    for (let node = element; node.parentElement && node !== popIn && node.id !== 'main'; node = node.parentElement) {
        const siblings = [...node.parentElement.children];
        levels.push({ node, block: node.parentElement, siblings, index: siblings.indexOf(node), position: controlsIn(node).indexOf(element) });
    }
    return { element, popIn, levels, opener: openerOf(popIn, previous) };
}

function replacementIn({ block, siblings, index, position }) {
    const next = block.children[index] ?? block.lastElementChild;
    if (!next) return undefined;
    const controls = controlsIn(next);
    return (siblings.includes(next) ? controls[position] : undefined) ?? controls[0];
}

function targetOf(held) {
    if (!held) return document.getElementById('main');
    if (held.element.isConnected) return held.element;
    if (held.popIn && !held.popIn.isConnected) return targetOf(held.opener);
    const removed = held.levels.findIndex(({ node, block }) => !node.isConnected && block.isConnected);
    const around = held.levels.slice(removed).filter(({ block }) => block.id !== 'main');
    return around.map(replacementIn).find(Boolean) ?? held.popIn ?? document.getElementById('main');
}

export function useKeptFocus() {
    let held = null;

    const follow = ({ target }) => { held = hold(target, held); };
    const letGo = () => { if (lostFocus()) held = null; };
    const takenOff = (records) => !held.element.isConnected || records.some(({ removedNodes }) => [...removedNodes].some((node) => node.contains(held.element)));
    const giveBack = (records) => { if (held && lostFocus() && takenOff(records)) targetOf(held)?.focus({ preventScroll: true }); };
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
