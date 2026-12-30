import { moveId } from '../domain/forms.js';
import { linkPayload } from '../domain/linksForm.js';
import { createLink, deleteLink, loadLinks, orderLinks, updateLink } from '../infrastructure/api/links.js';

export function useLinks() {
    return {
        load: loadLinks,
        save: (link, form) => (link ? updateLink(link.id, linkPayload(form)) : createLink(linkPayload(form))),
        change: (link, changes) => updateLink(link.id, linkPayload({ ...link, icon: link.icon ?? '', ...changes })),
        move: (links, id, delta) => orderLinks(moveId(links.map((link) => link.id), id, delta)),
        remove: deleteLink,
    };
}
