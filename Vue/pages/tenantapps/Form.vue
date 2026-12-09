<script setup>
import {onMounted, ref, watch} from "vue";
import {useRoute} from 'vue-router';

import {useTenantAppStore} from '../../stores/store-tenantapps'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhField from './../../vaahvue/vue-three/primeflex/VhField.vue'

const store = useTenantAppStore();
const route = useRoute();
const useVaah = vaah();

defineOptions({
    inheritAttrs: false
});

onMounted(async () => {

    /**
     * If record id is not set in url then
     * reset item to empty
     */
    if (route.params && !route.params.id) {
        store.resetItem();
    }

    /**
     * fetch assets required for the form
     */
    await store.getAssets();

    if (!store.item || Object.keys(store.item).length < 1) {
        if (route.params && route.params.id) {
            await store.getItem(route.params.id);
        } else {
            store.resetItem();
        }
    }
});

/**
 * Keep slug in sync with name
 */
watch(() => store.item && store.item.name, (newVal) => {
    if (newVal && store.item) {
        store.item.slug = useVaah.strToSlug(newVal);
    }
});

//--------form_menu
const form_menu = ref();
const toggleFormMenu = (event) => {
    form_menu.value.toggle(event);
};
//--------/form_menu

//--------actions
const save = (action) => {
    if (store.item && store.item.id) {
        store.store(action);
    } else {
        store.create(action);
    }
};

const reset = () => {
    store.resetItem();
};

const confirmDelete = () => {
    useVaah.confirmDialogDelete(() => {
        store.deleteItem();
    });
};
//--------/actions

</script>
<template>

    <div class="col-6">

        <Panel class="is-small" v-if="store.item">

            <template class="p-1" #header>

                <div class="flex flex-row py-1">
                    <div class="p-panel-title">
                        <span v-if="store.item.id">
                            Update
                        </span>
                        <span v-else>
                            Create
                        </span>
                    </div>
                </div>

            </template>

            <template #icons>

                <InputGroup class="saas-form-actions">

                    <Button label="Save"
                            class="p-button-sm"
                            v-if="store.item.id"
                            data-testid="tenantapps-save"
                            :loading="store.form.is_button_loading"
                            @click="save('save')"
                            icon="pi pi-save"/>

                    <Button label="Create & New"
                            class="p-button-sm"
                            v-else
                            data-testid="tenantapps-create-and-new"
                            :loading="store.form.is_button_loading"
                            @click="save('create-and-new')"
                            icon="pi pi-save"/>

                    <!--form_menu-->
                    <Button
                        type="button"
                        class="p-button-sm"
                        @click="toggleFormMenu"
                        data-testid="tenantapps-form-menu"
                        icon="pi pi-angle-down"
                        aria-haspopup="true"/>

                    <Menu ref="form_menu"
                          :model="(store.item && store.item.id) ? [
                            {
                                label: 'Save & Close',
                                icon: 'pi pi-check',
                                command: () => save('save-and-close')
                            },
                            {
                                label: 'Save & Clone',
                                icon: 'pi pi-copy',
                                command: () => save('save-and-clone')
                            },
                            {
                                label: 'Delete',
                                icon: 'pi pi-trash',
                                command: () => confirmDelete()
                            },
                          ] : [
                            {
                                label: 'Create & Close',
                                icon: 'pi pi-check',
                                command: () => save('create-and-close')
                            },
                            {
                                label: 'Create & Clone',
                                icon: 'pi pi-copy',
                                command: () => save('create-and-clone')
                            },
                            {
                                label: 'Reset',
                                icon: 'pi pi-refresh',
                                command: () => reset()
                            },
                          ]"
                          :popup="true" />
                    <!--/form_menu-->

                    <Button class="p-button-primary p-button-sm"
                            icon="pi pi-times"
                            data-testid="tenantapps-to-list"
                            @click="store.toList()">
                    </Button>
                </InputGroup>

            </template>

            <div class="py-2">

                <VhField label="Name" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenantapps-name"
                               data-testid="tenantapps-name"
                               v-model="store.item.name"/>
                </VhField>

                <VhField label="Slug" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenantapps-slug"
                               data-testid="tenantapps-slug"
                               v-model="store.item.slug"/>
                </VhField>

                <!--
                    Notes is editable only in edit mode, matching the
                    reference module (its Edit page edited Notes; the
                    Create page had only Name + Slug).
                -->
                <VhField v-if="store.item.id" label="Notes" class="mb-0"
                         labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Textarea class="w-full p-inputtext-sm"
                              name="tenantapps-notes"
                              data-testid="tenantapps-notes"
                              rows="3"
                              maxlength="200"
                              v-model="store.item.notes"/>
                </VhField>

            </div>

        </Panel>

    </div>

</template>
