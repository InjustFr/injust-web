import { moveId } from '../domain/forms.ts';
import { linkPayload } from '../domain/linksForm.ts';
import type { BioLink, LinkForm } from '../domain/linksForm.ts';
import { createLink, deleteLink, loadLinks, orderLinks, updateLink } from '../infrastructure/api/links.ts';

export function useLinks() {
    return {
        load: loadLinks,
        save: (link: BioLink | null | undefined, form: LinkForm) => (link ? updateLink(link.id, linkPayload(form)) : createLink(linkPayload(form))),
        change: (link: BioLink, changes: Partial<LinkForm>) => updateLink(link.id, linkPayload({ ...link, icon: link.icon ?? '', ...changes })),
        move: (links: BioLink[], id: string, delta: number) => orderLinks(moveId(links.map((link) => link.id), id, delta)),
        remove: deleteLink,
    };
}
