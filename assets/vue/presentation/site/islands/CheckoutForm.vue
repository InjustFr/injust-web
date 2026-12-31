<script setup>
import { ExternalLink, Lock } from '@lucide/vue';
import { nextTick, ref } from 'vue';
import { useCheckoutForm } from '../../../application/useCheckoutForm.ts';

const props = defineProps({
    endpoint: { type: String, required: true },
    product: { type: Object, required: true },
    consents: { type: Array, required: true },
    terms: { type: Object, required: true },
    licence: { type: Object, default: null },
    labels: { type: Object, required: true },
});

const { form, emailError, message, sending, complete, checkEmail, submit: order } = useCheckoutForm(props);
const status = ref(null);
const email = ref(null);

async function submit() {
    const url = await order();
    if (url === null) {
        return;
    }
    if (url !== '') {
        window.location.assign(url);
        return;
    }
    await nextTick();
    (emailError.value ? email.value : status.value)?.focus();
}
</script>

<template>
    <form class="checkout-fields" novalidate :aria-busy="sending" @submit.prevent="submit">
        <div class="checkout-field">
            <label for="checkout-email">{{ labels.email }} <span class="checkout-required">{{ labels.required }}</span></label>
            <input id="checkout-email" ref="email" v-model="form.email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="180" :aria-invalid="emailError !== ''" :aria-describedby="emailError ? 'checkout-email-error checkout-email-hint' : 'checkout-email-hint'" @blur="checkEmail">
            <p id="checkout-email-hint" class="checkout-hint">{{ labels.emailHint }}</p>
            <p id="checkout-email-error" class="checkout-error">{{ emailError || labels.emailInvalid }}</p>
        </div>
        <fieldset class="checkout-consents">
            <legend>{{ labels.consents }}</legend>
            <div v-for="consent in consents" :key="consent.kind" class="checkout-consent">
                <input :id="`consent-${consent.kind}`" v-model="form.consents" type="checkbox" name="consents[]" :value="consent.kind" required>
                <label :for="`consent-${consent.kind}`">{{ consent.text }}</label>
                <a v-if="consent.kind === 'terms'" class="checkout-terms" :href="terms.href" target="_blank" rel="noopener">{{ terms.label }}<ExternalLink :size="14" aria-hidden="true" /></a>
                <a v-if="consent.kind === 'licence' && licence" class="checkout-terms" :href="licence.href" target="_blank" rel="noopener">{{ licence.label }}<ExternalLink :size="14" aria-hidden="true" /></a>
            </div>
        </fieldset>
        <div class="checkout-actions">
            <button type="submit" class="button checkout-submit" :disabled="!complete || sending" :aria-describedby="complete ? null : 'checkout-incomplete'">
                <Lock :size="18" aria-hidden="true" />
                {{ sending ? labels.submitting : labels.submit }}
            </button>
            <p v-if="!complete" id="checkout-incomplete" class="checkout-hint">{{ labels.incomplete }}</p>
            <p ref="status" class="checkout-status" role="alert" tabindex="-1">{{ message }}</p>
        </div>
    </form>
</template>
