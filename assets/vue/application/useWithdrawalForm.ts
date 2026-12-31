import { reactive, ref } from 'vue';
import { previewPayload, settle, validate, withdrawalPayload } from '../domain/withdrawalForm.ts';
import type { WithdrawalPreview, WithdrawalReceipt, WithdrawalStep } from '../domain/withdrawalForm.ts';
import type { FailureLabels } from '../domain/siteForms.ts';
import { postForm } from '../infrastructure/api/siteForms.ts';

export function useWithdrawalForm({ previewEndpoint, endpoint, locale, labels }: { previewEndpoint: string; endpoint: string; locale: string; labels: FailureLabels }) {
    const form = reactive({ reference: '', email: '', name: '', reason: '' });
    const step = ref<WithdrawalStep>('form');
    const preview = ref<WithdrawalPreview | null>(null);
    const receipt = ref<WithdrawalReceipt | null>(null);
    const errors = ref<Record<string, string>>({});
    const message = ref('');
    const sending = ref(false);

    async function send(url: string, payload: unknown) {
        sending.value = true;
        message.value = '';
        const current = step.value;
        const outcome = await postForm(url, payload, locale).then((body) => ({ body }), (error) => ({ error }));
        const result = settle(current, outcome, labels);
        sending.value = false;
        errors.value = result.fields;
        message.value = result.message;
        step.value = result.step;
        if (result.step === 'confirm' && current === 'form') preview.value = result.data as WithdrawalPreview;
        if (result.step === 'done') receipt.value = result.data as WithdrawalReceipt;
    }

    async function check() {
        errors.value = validate(form);
        message.value = '';
        if (Object.keys(errors.value).length > 0) {
            message.value = labels.invalid;
            return;
        }
        await send(previewEndpoint, previewPayload(form));
    }

    const confirm = () => send(endpoint, withdrawalPayload(form, locale));

    function back() {
        step.value = 'form';
        message.value = '';
    }

    return { form, step, preview, receipt, errors, message, sending, check, confirm, back };
}
