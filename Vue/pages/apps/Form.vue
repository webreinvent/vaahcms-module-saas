<script setup>
import {onMounted, ref, watch} from "vue";
import {useRoute} from 'vue-router';

import {useAppStore} from '../../stores/store-apps'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhField from './../../vaahvue/vue-three/primeflex/VhField.vue'

const store = useAppStore();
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

//--------module selection
const selectModule = (moduleName) => {
    if (!moduleName || !store.assets.modules) {
        return;
    }

    let module = null;
    for (let index in store.assets.modules) {
        if (store.assets.modules[index].name === moduleName) {
            module = store.assets.modules[index];
        }
    }

    if (module) {
        store.item.relative_path = module.relative_path;
        store.item.migration_path = module.migration_path;
        store.item.seed_class = module.seed_class;
        store.item.sample_data_class = module.sample_data_class;
    }
};
//--------/module selection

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

    <div :class="store.item && store.item.id ? 'col-6' : 'col-9'">

        <Panel class="is-small" v-if="store.item">

            <template class="p-1" #header>

                <div class="flex flex-row py-1">
                    <div class="p-panel-title">
                        <span>
                            Details
                        </span>
                    </div>
                </div>

            </template>

            <template #icons>

                <InputGroup class="saas-form-actions">

                    <Button label="Save"
                            class="p-button-sm"
                            v-if="store.item.id"
                            data-testid="apps-save"
                            :loading="store.form.is_button_loading"
                            @click="save('save')"
                            icon="pi pi-save"/>

                    <Button label="Create & New"
                            class="p-button-sm"
                            v-else
                            data-testid="apps-create-and-new"
                            :loading="store.form.is_button_loading"
                            @click="save('create-and-new')"
                            icon="pi pi-save"/>

                    <!--form_menu-->
                    <Button
                        type="button"
                        class="p-button-sm"
                        @click="toggleFormMenu"
                        data-testid="apps-form-menu"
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
                            data-testid="apps-to-list"
                            @click="store.toList()">
                    </Button>
                </InputGroup>

            </template>

            <div class="py-2">

                <VhField label="App Types" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Select v-model="store.item.app_type"
                            name="apps-app_type"
                            data-testid="apps-app_type"
                            class="w-full p-inputtext-sm"
                            placeholder="Select a App Type"
                            :options="store.assets.app_types || []">
                    </Select>
                </VhField>

                <VhField label="Module Name" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9"
                         v-if="store.item.app_type === 'Module'">
                    <Select v-model="store.item.name"
                            @change="selectModule(store.item.name)"
                            name="apps-module"
                            data-testid="apps-module"
                            class="w-full p-inputtext-sm"
                            placeholder="Select module"
                            :options="(store.assets.modules || []).map(m => m.name)">
                    </Select>
                </VhField>

                <VhField label="Name" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9"
                         v-else>
                    <InputText class="w-full p-inputtext-sm"
                               name="apps-name"
                               data-testid="apps-name"
                               v-model="store.item.name"/>
                </VhField>

                <VhField label="Slug" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="apps-slug"
                               data-testid="apps-slug"
                               v-model="store.item.slug"/>
                </VhField>

                <VhField label="Relative Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="apps-relative_path"
                               data-testid="apps-relative_path"
                               v-model="store.item.relative_path"/>
                </VhField>

                <VhField label="Migration Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="apps-migration_path"
                               data-testid="apps-migration_path"
                               v-model="store.item.migration_path"/>
                </VhField>

                <VhField label="Seed Class" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="apps-seed_class"
                               data-testid="apps-seed_class"
                               v-model="store.item.seed_class"/>
                </VhField>

                <VhField label="Sample Data Class" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="apps-sample_data_class"
                               data-testid="apps-sample_data_class"
                               v-model="store.item.sample_data_class"/>
                </VhField>

            </div>

        </Panel>

    </div>

    <div class="col-3">

        <Panel class="is-small" v-if="store.item">

            <template class="p-1" #header>

                <div class="flex flex-row">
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

            <div class="py-2">

                <VhField label="Excerpt" class="mb-2" labelClass="text-xs mb-2"
                         valueClass="col-12">
                    <Textarea class="w-full p-inputtext-sm"
                              name="apps-excerpt"
                              data-testid="apps-excerpt"
                              maxlength="200"
                              rows="3"
                              v-model="store.item.excerpt"/>
                </VhField>

                <VhField label="Notes" class="mb-2" labelClass="text-xs mb-2"
                         valueClass="col-12">
                    <Textarea class="w-full p-inputtext-sm"
                              name="apps-notes"
                              data-testid="apps-notes"
                              maxlength="200"
                              rows="3"
                              v-model="store.item.notes"/>
                </VhField>

                <VhField label="Is Active" class="mb-0" labelClass="text-xs mb-2"
                         valueClass="col-12">
                    <div class="field-radiobutton">
                        <RadioButton name="apps-is_active"
                                     :value="1"
                                     data-testid="apps-is_active"
                                     v-model="store.item.is_active" />
                        <label for="apps-is_active">Yes</label>
                    </div>
                    <div class="field-radiobutton">
                        <RadioButton name="apps-is_active-no"
                                     :value="0"
                                     data-testid="apps-is_active-no"
                                     v-model="store.item.is_active" />
                        <label for="apps-is_active-no">No</label>
                    </div>
                </VhField>

            </div>

        </Panel>

    </div>

</template>
