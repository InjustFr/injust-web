import { reactive, ref } from 'vue';
import { contactPayload, failure, validate } from '../domain/contactForm.js';
import { postForm } from '../infrastructure/api/siteForms.js';

export function useContactForm({ endpoint, locale, topic, offer, labels }) {
    const form = reactive({ name: '', email: '', topic, offer: offer?.id ?? null, body: '', website: '' });
    const errors = ref({});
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
            ({ fields: errors.value, message: message.value } = failure(error, labels));
        } finally {
            sending.value = false;
        }
    }

    return { form, errors, message, sending, sent, submit };
}
