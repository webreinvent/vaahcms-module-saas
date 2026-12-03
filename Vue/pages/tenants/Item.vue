<script setup>
import {onMounted, ref} from "vue";
import {useRoute} from 'vue-router';

import {useTenantStore} from '../../stores/store-tenants'
import {vaah} from '../../vaahvue/pinia/vaah'
import {localTimeShortFormat} from '../../utils'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useTenantStore();
const route = useRoute();
const useVaah = vaah();

defineOptions({
    inheritAttrs: false
});

onMounted(async () => {

    /**
     * If record id is not set in url then
     * redirect user to list view
     */
    if (route.params && !route.params.id) {
        store.toList();
        return false;
    }

    /**
     * Fetch the record from the database
     */
    if (!store.item || Object.keys(store.item).length < 1) {
        await store.getItem(route.params.id);
    }
});

const confirmDelete = () => {
    useVaah.confirmDialogDelete(() => {
        store.deleteItem();
    });
};

</script>
<template>

    <div class="col-6">

        <Panel v-if="store && store.item" class="is-small">

            <template class="p-1" #header>

                <div class="flex flex-row py-1">
                    <div class="p-panel-title">
                        <span>
                            Details
                        </span>
                    </div>
                </div>

            </template>

            <div class="p-2">

                <table class="w-full">
                    <tbody>
                    <VhViewRow label="id" :value="store.item.id" can_copy/>
                    <VhViewRow label="name" :value="store.item.name"/>
                    <VhViewRow label="slug" :value="store.item.slug" can_copy/>
                    <VhViewRow label="path" :value="store.item.path"/>
                    <VhViewRow label="domain" :value="store.item.domain"/>
                    <VhViewRow label="sub_domain" :value="store.item.sub_domain"/>
                    <VhViewRow label="database_name" :value="store.item.database_name"/>
                    <VhViewRow label="database_username" :value="store.item.database_username"/>
                    <VhViewRow label="database_sslmode" :value="store.item.database_sslmode"/>
                    <VhViewRow label="is_active" type="yes-no" :value="store.item.is_active"/>
                    <VhViewRow label="notes" :value="store.item.notes"/>
                    <VhViewRow label="updated_at" :value="localTimeShortFormat(store.item.updated_at)"/>
                    </tbody>
                </table>

            </div>

        </Panel>

    </div>

    <div class="col-3">

        <Panel v-if="store && store.item" class="is-small">

            <template class="p-1" #header>

                <div class="flex flex-row">
                    <div class="p-panel-title">
                        #{{ store.item.id }}
                    </div>
                </div>

            </template>

            <template #icons>

                <div class="p-inputgroup">

                    <Button class="p-button-sm"
                            icon="pi pi-pencil"
                            data-testid="tenants-view-to-edit"
                            v-tooltip.top="'Update'"
                            @click="store.toEdit(store.item)"/>

                    <Button class="p-button-sm p-button-danger"
                            icon="pi pi-trash"
                            data-testid="tenants-view-delete"
                            v-tooltip.top="'Delete'"
                            @click="confirmDelete()"/>

                    <Button class="p-button-sm p-button-primary"
                            icon="pi pi-times"
                            data-testid="tenants-view-to-list"
                            v-tooltip.top="'Back to list'"
                            @click="store.toList()"/>
                </div>

            </template>

            <div class="py-2 text-muted text-sm">
                Tenant record details
            </div>

        </Panel>

    </div>

</template>
