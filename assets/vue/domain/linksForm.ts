import { pair, trimmed } from './forms.ts';
import type { LocalizedText } from './cents.ts';
import type { Network } from './musicForm.ts';

export type BioLink = {
    id: string;
    label: LocalizedText;
    url: string;
    icon: Network | null;
    highlighted: boolean;
    visible: boolean;
    clicks: number;
    position: number;
};

export type LinkForm = { label: LocalizedText; url: string; icon: Network | ''; highlighted: boolean; visible: boolean };

export function linkForm(link?: BioLink | null): LinkForm {
    return {
        label: pair(link?.label ?? { fr: '', en: '' }),
        url: link?.url ?? '',
        icon: link?.icon ?? '',
        highlighted: link?.highlighted ?? false,
        visible: link?.visible ?? true,
    };
}

export function linkPayload(form: LinkForm) {
    return {
        label: trimmed(form.label),
        url: form.url.trim(),
        icon: form.icon === '' ? null : form.icon,
        highlighted: form.highlighted,
        visible: form.visible,
    };
}

export function hostOf(url: string) {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
}
