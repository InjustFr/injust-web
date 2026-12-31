<script setup lang="ts">
import { Link, Trash2 } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import BaseButton from '../../../ui/BaseButton.vue';
import BaseSelect from '../../../ui/BaseSelect.vue';
import ConfirmButton from '../../../ui/ConfirmButton.vue';
import EmptyState from '../../../ui/EmptyState.vue';
import FormField from '../../../ui/FormField.vue';
import PageSection from '../../../ui/PageSection.vue';
import { useSocialLinks } from '../../../../application/useMusic.ts';
import { NETWORKS } from '../../../../domain/musicForm.ts';
import type { SocialLink } from '../../../../domain/musicForm.ts';
import OrderButtons from '../shared/OrderButtons.vue';

defineProps<{ links: SocialLink[] }>();
const { t } = useI18n();
const { form, errors, saving, add, move, remove } = useSocialLinks();
const options = NETWORKS.map((value) => ({ value, label: t(`admin.music.networks.${value}`) }));
</script>

<template>
    <PageSection :title="t('admin.music.tabs.links')" :count="links.length">
        <form class="row-form" @submit.prevent="add">
            <FormField :label="t('admin.music.links.network')" as="div">
                <BaseSelect v-model="form.network" :options="options" name="network" />
            </FormField>
            <FormField :label="t('admin.music.links.url')" :error="errors['url'] ?? null">
                <input v-model="form.url" type="url" name="linkUrl" required />
            </FormField>
            <FormField :label="t('admin.music.links.label')" :error="errors['label'] ?? null">
                <input v-model="form.label" type="text" name="linkLabel" maxlength="60" />
            </FormField>
            <BaseButton type="submit" :loading="saving">{{ t('admin.music.add') }}</BaseButton>
        </form>
        <EmptyState :icon="Link" v-if="links.length === 0" :title="t('admin.music.links.empty')" />
        <ul v-else class="rows">
            <li v-for="(link, index) in links" :key="link.id" class="rows__item">
                <span class="rows__label">{{ link.label ?? t(`admin.music.networks.${link.network}`) }} <span class="rows__sub">{{ link.url }}</span></span>
                <OrderButtons :first="index === 0" :last="index === links.length - 1" @move="(delta) => move(link.id, delta)" />
                <ConfirmButton :icon="Trash2" :label="t('admin.music.delete')" @confirm="remove(link.id)" />
            </li>
        </ul>
    </PageSection>
</template>
