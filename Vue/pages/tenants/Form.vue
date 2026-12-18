<script setup>
import {computed, onMounted, ref, watch} from "vue";
import {useRoute} from 'vue-router';

import {useTenantStore} from '../../stores/store-tenants'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhField from './../../vaahvue/vue-three/primeflex/VhField.vue'

const store = useTenantStore();
const route = useRoute();
const useVaah = vaah();

defineOptions({
    inheritAttrs: false
});

onMounted(async () => {
    /**
     * fetch assets required for the form
     */
    await store.getAssets();

    await loadServer();
});

/**
 * Keep slug in sync with name
 */
watch(() => store.item && store.item.name, (newVal) => {
    if (newVal && store.item) {
        store.item.slug = useVaah.strToSlug(newVal);
    }
});

//--------server autocomplete
/**
 * Mirrors the item's `server` relation, so the field follows the item on
 * load and when the store's route watch re-loads a different tenant on the
 * reused form route — no extra state or watcher needed. Writing through it
 * (a user selection, or the single-server pre-select) updates the item.
 */
const selected_server = computed({
    get: () => (store.item && store.item.server) || null,
    set: (server) => {
        if (!store.item) {
            return;
        }
        store.item.server = server;
        store.item.vh_saas_server_id = server ? server.id : null;
        if (server && server.host_type === 'CPanel-MySql') {
            store.item.database_name = server.meta.cpanel_username + '_';
            store.item.database_username = server.meta.cpanel_username + '_';
        }
    }
});

/**
 * Load the server for the current route.
 *
 * Edit: fetch the tenant so the item carries the `server` relation (list
 * rows cloned into the store do not) — the field then follows the relation.
 * Create: pre-select the server when there is exactly one.
 */
const loadServer = async () => {
    if (route.params && route.params.id) {
        /**
         * Fetch only on a fresh load (empty item) — tenant switches on the
         * reused form route are refetched by the store's route watch
         */
        if (!store.item || Object.keys(store.item).length < 1) {
            await store.getItem(route.params.id);
        }
    } else {
        store.resetItem();
        await store.loadServers();
        if (store.server_list.length === 1) {
            selected_server.value = store.server_list[0];
        }
    }
};
//--------/server autocomplete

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
    selected_server.value = null;
};

const confirmDelete = () => {
    useVaah.confirmDialogDelete(() => {
        store.deleteItem();
    });
};
//--------/actions

</script>
<template>

    <div class="col-5">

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
                            data-testid="tenants-save"
                            :loading="store.form.is_button_loading"
                            @click="save('save')"
                            icon="pi pi-save"/>

                    <Button label="Create & New"
                            class="p-button-sm"
                            v-else
                            data-testid="tenants-create-and-new"
                            :loading="store.form.is_button_loading"
                            @click="save('create-and-new')"
                            icon="pi pi-save"/>

                    <!--form_menu-->
                    <Button
                        type="button"
                        class="p-button-sm"
                        @click="toggleFormMenu"
                        data-testid="tenants-form-menu"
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
                            data-testid="tenants-to-list"
                            @click="store.toList()">
                    </Button>
                </InputGroup>

            </template>

            <div class="py-2">

                <VhField label="Search & Select Server" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <AutoComplete v-model="selected_server"
                                  :suggestions="store.server_list"
                                  @complete="store.searchServer($event)"
                                  optionLabel="name"
                                  placeholder="Search server"
                                  data-testid="tenants-server"
                                  class="w-full p-inputtext-sm" />
                </VhField>

                <VhField label="Name" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-name"
                               data-testid="tenants-name"
                               maxlength="63"
                               v-model="store.item.name"/>
                </VhField>

                <VhField label="Slug" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-slug"
                               data-testid="tenants-slug"
                               maxlength="63"
                               v-model="store.item.slug"/>
                </VhField>

                <VhField label="Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-path"
                               data-testid="tenants-path"
                               v-model="store.item.path"/>
                </VhField>

                <VhField label="Domain" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-domain"
                               data-testid="tenants-domain"
                               v-model="store.item.domain"/>
                </VhField>

                <VhField label="Sub Domain" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-sub_domain"
                               data-testid="tenants-sub_domain"
                               maxlength="63"
                               v-model="store.item.sub_domain"/>
                </VhField>

            <!-- create / update fields merged into this single panel -->

                <VhField label="Database Name" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-database_name"
                               data-testid="tenants-database_name"
                               v-model="store.item.database_name"/>
                </VhField>

                <VhField label="Database Username" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-database_username"
                               data-testid="tenants-database_username"
                               v-model="store.item.database_username"/>
                </VhField>

                <VhField label="Database Password" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-database_password"
                               data-testid="tenants-database_password"
                               type="password"
                               v-model="store.item.new_database_password"/>
                </VhField>

                <VhField label="Database Charset" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-database_charset"
                               data-testid="tenants-database_charset"
                               v-model="store.item.database_charset"/>
                </VhField>

                <VhField label="Database Collation" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="tenants-database_collation"
                               data-testid="tenants-database_collation"
                               v-model="store.item.database_collation"/>
                </VhField>

                <VhField label="Database SSL Mode" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Select v-model="store.item.database_sslmode"
                            name="tenants-database_sslmode"
                            data-testid="tenants-database_sslmode"
                            class="w-full p-inputtext-sm"
                            :options="store.assets.database_sslmodes || []">
                    </Select>
                </VhField>

                <div v-if="store.item.database_sslmode && store.item.database_sslmode !== 'disable'">

                    <VhField label="SSL Key Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="tenant-ssl_key_path"
                                   data-testid="tenant-ssl_key_path"
                                   v-model="store.item.meta.ssl_key_path"/>
                    </VhField>

                    <VhField label="SSL Cert Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="tenant-cert_path"
                                   data-testid="tenant-cert_path"
                                   v-model="store.item.meta.ssl_cert_path"/>
                    </VhField>

                    <VhField label="SSL CA Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="tenant-ssl_ca_path"
                                   data-testid="tenant-ssl_ca_path"
                                   v-model="store.item.meta.ssl_ca_path"/>
                    </VhField>

                </div>

                <VhField label="Is Active" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <div class="field-radiobutton">
                        <RadioButton name="tenants-is_active"
                                     inputId="tenants-is_active"
                                     :value="1"
                                     data-testid="tenants-is_active"
                                     v-model="store.item.is_active" />
                        <label for="tenants-is_active" class="cursor-pointer">Yes</label>
                    </div>
                    <div class="field-radiobutton">
                        <RadioButton name="tenants-is_active-no"
                                     inputId="tenants-is_active-no"
                                     :value="0"
                                     data-testid="tenants-is_active-no"
                                     v-model="store.item.is_active" />
                        <label for="tenants-is_active-no" class="cursor-pointer">No</label>
                    </div>
                </VhField>

                <VhField label="Notes" class="mb-0" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Textarea class="w-full p-inputtext-sm"
                              name="tenants-notes"
                              data-testid="tenants-notes"
                              rows="3"
                              v-model="store.item.notes"/>
                </VhField>

            </div>

        </Panel>

    </div>

</template>
