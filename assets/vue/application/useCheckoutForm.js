import { computed, reactive, ref } from 'vue';
import { checkoutPayload, failure, ready, validEmail } from '../domain/checkoutForm.js';
import { postForm } from '../infrastructure/api/siteForms.js';

export function useCheckoutForm({ endpoint, product, labels }) {
    const form = reactive({ email: '', consents: [] });
    const emailError = ref('');
    const message = ref('');
    const sending = ref(false);
    const complete = computed(() => ready(form, product.productType));

    function checkEmail() {
        emailError.value = form.email.trim() === '' || validEmail(form.email) ? '' : labels.emailInvalid;
    }

    async function submit() {
        if (!complete.value || sending.value) {
            return null;
        }
        sending.value = true;
        emailError.value = '';
        message.value = '';
        try {
            const body = await postForm(endpoint, checkoutPayload(form, product), product.locale);
            if (typeof body?.url === 'string' && body.url !== '') {
                return body.url;
            }
            message.value = labels.error;
        } catch (error) {
            const result = failure(error, labels);
            emailError.value = result.fields.email ?? '';
            message.value = result.message;
        }
        sending.value = false;
        return '';
    }

    return { form, emailError, message, sending, complete, checkEmail, submit };
}
