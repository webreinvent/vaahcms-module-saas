<script setup>
import {onMounted, ref, watch} from "vue";
import {useRoute} from 'vue-router';

import {useServerStore} from '../../stores/store-servers'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhField from './../../vaahvue/vue-three/primeflex/VhField.vue'

const store = useServerStore();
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
                            data-testid="servers-save"
                            :loading="store.form.is_button_loading"
                            @click="save('save')"
                            icon="pi pi-save"/>

                    <Button label="Create & New"
                            class="p-button-sm"
                            v-else
                            data-testid="servers-create-and-new"
                            :loading="store.form.is_button_loading"
                            @click="save('create-and-new')"
                            icon="pi pi-save"/>

                    <!--form_menu-->
                    <Button
                        type="button"
                        class="p-button-sm"
                        @click="toggleFormMenu"
                        data-testid="servers-form-menu"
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
                            data-testid="servers-to-list"
                            @click="store.toList()">
                    </Button>
                </InputGroup>

            </template>

            <div class="py-2">

                <VhField label="Name" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="servers-name"
                               data-testid="servers-name"
                               v-model="store.item.name"/>
                </VhField>

                <VhField label="Slug" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="servers-slug"
                               data-testid="servers-slug"
                               v-model="store.item.slug"/>
                </VhField>

                <VhField label="Server Host Type" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Select v-model="store.item.host_type"
                            name="servers-host_type"
                            data-testid="servers-host_type"
                            class="w-full p-inputtext-sm"
                            placeholder="Select host type"
                            :options="store.assets.host_types || []">
                    </Select>
                </VhField>

                <VhField label="Database Driver" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Select v-model="store.item.driver"
                            name="servers-driver"
                            data-testid="servers-driver"
                            class="w-full p-inputtext-sm"
                            placeholder="Select driver"
                            :options="store.assets.drivers || []">
                    </Select>
                </VhField>

                <VhField label="Host" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputText class="w-full p-inputtext-sm"
                               name="servers-host"
                               data-testid="servers-host"
                               v-model="store.item.host"/>
                </VhField>

                <VhField label="Port" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <InputNumber class="w-full p-inputtext-sm"
                                 name="servers-port"
                                 data-testid="servers-port"
                                 v-model="store.item.port"/>
                </VhField>

            <!-- create / update fields merged into this single panel -->

                <div v-if="store.item.host_type === 'MySql'
                        || store.item.host_type === 'DigitalOcean-MySql'
                        || store.item.host_type === 'Lerd-MySql'">

                    <VhField label="Username" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-username"
                                   data-testid="servers-username"
                                   autocomplete="new-password"
                                   v-model="store.item.username"/>
                    </VhField>

                    <VhField label="Password" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-password"
                                   data-testid="servers-password"
                                   type="password"
                                   autocomplete="new-password"
                                   v-model="store.item.password"/>
                    </VhField>

                </div>

                <div v-if="store.item.host_type === 'CPanel-MySql'">

                    <VhField label="CPanel Domain" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-cpanel-domain"
                                   data-testid="servers-cpanel-domain"
                                   v-model="store.item.meta.cpanel_domain"/>
                    </VhField>

                    <VhField label="CPanel API Token" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-cpanel-api-token"
                                   data-testid="servers-cpanel-api-token"
                                   v-model="store.item.meta.cpanel_api_token"/>
                    </VhField>

                    <VhField label="CPanel Username" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-cpanel-username"
                                   data-testid="servers-cpanel-username"
                                   v-model="store.item.meta.cpanel_username"/>
                    </VhField>

                    <VhField label="CPanel Protocol" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-cpanel-protocol"
                                   data-testid="servers-cpanel-protocol"
                                   v-model="store.item.meta.protocol"/>
                    </VhField>

                    <VhField label="CPanel Port" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-cpanel-port"
                                   data-testid="servers-cpanel-port"
                                   v-model="store.item.meta.port"/>
                    </VhField>

                </div>

                <VhField label="Database SSL Mode" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <Select v-model="store.item.sslmode"
                            name="servers-sslmode"
                            data-testid="servers-sslmode"
                            class="w-full p-inputtext-sm"
                            :options="store.assets.database_sslmodes || []">
                    </Select>
                </VhField>

                <div v-if="store.item.sslmode && store.item.sslmode !== 'disable'">

                    <VhField label="SSL Key Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-ssl_key_path"
                                   data-testid="servers-ssl_key_path"
                                   v-model="store.item.meta.ssl_key_path"/>
                    </VhField>

                    <VhField label="SSL Cert Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-cert_path"
                                   data-testid="servers-cert_path"
                                   v-model="store.item.meta.cert_path"/>
                    </VhField>

                    <VhField label="SSL CA Path" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                             valueClass="col-12 md:col-9">
                        <InputText class="w-full p-inputtext-sm"
                                   name="servers-ssl_ca_path"
                                   data-testid="servers-ssl_ca_path"
                                   v-model="store.item.meta.ssl_ca_path"/>
                    </VhField>

                </div>

                <VhField label="Is Active" class="mb-2" labelClass="text-xs col-12 mb-2 md:col-3 md:mb-0"
                         valueClass="col-12 md:col-9">
                    <div class="field-radiobutton">
                        <RadioButton name="servers-is_active"
                                     inputId="servers-is_active"
                                     :value="1"
                                     data-testid="servers-is_active"
                                     v-model="store.item.is_active" />
                        <label for="servers-is_active" class="cursor-pointer">Yes</label>
                    </div>
                    <div class="field-radiobutton">
                        <RadioButton name="servers-is_active-no"
                                     inputId="servers-is_active-no"
                                     :value="0"
                                     data-testid="servers-is_active-no"
                                     v-model="store.item.is_active" />
                        <label for="servers-is_active-no" class="cursor-pointer">No</label>
                    </div>
                </VhField>

                <Button label="Test Database Connection"
                        class="p-button-sm p-button-primary"
                        icon="pi pi-database"
                        data-testid="servers-connect"
                        :loading="store.form.is_button_loading_connect"
                        @click="store.connect()">
                </Button>

            </div>

        </Panel>

    </div>

</template>
