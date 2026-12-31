import { reactive, ref } from 'vue';
import { contactPayload, failure, validate } from '../domain/contactForm.ts';
import type { ContactFields } from '../domain/contactForm.ts';
import type { FailureLabels, FormFailure } from '../domain/siteForms.ts';
import { postForm } from '../infrastructure/api/siteForms.ts';

export function useContactForm({ endpoint, locale, topic, offer, labels }: { endpoint: string; locale: string; topic: string; offer?: { id: string } | null; labels: FailureLabels }) {
    const form = reactive<ContactFields>({ name: '', email: '', topic, offer: offer?.id ?? null, body: '', website: '' });
    const errors = ref<Record<string, string>>({});
    const message = ref('');
    const sending = ref(false);
    const sent = ref(false);

    async function submit() {
        const payload = contactPayload(form);
        errors.value = validate(payload);
        message.value = '';
        if (Object.keys(errors.value).length > 0) {
            message.value = labels.invalid;
            return;
        }
        sending.value = true;
        try {
            await postForm(endpoint, payload, locale);
            sent.value = true;
        } catch (error) {
            ({ fields: errors.value, message: message.value } = failure(error as FormFailure, labels));
        } finally {
            sending.value = false;
        }
    }

    return { form, errors, message, sending, sent, submit };
}
