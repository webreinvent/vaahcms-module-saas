<script setup>
import {onMounted, ref} from "vue";
import {useRoute} from 'vue-router';

import {useServerStore} from '../../stores/store-servers'
import {vaah} from '../../vaahvue/pinia/vaah'
import {localTimeShortFormat} from '../../utils'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useServerStore();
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
                    <VhViewRow label="host_type" :value="store.item.host_type"/>
                    <VhViewRow label="driver" :value="store.item.driver"/>
                    <VhViewRow label="host" :value="store.item.host"/>
                    <VhViewRow label="port" :value="store.item.port"/>
                    <VhViewRow label="sslmode" :value="store.item.sslmode"/>
                    <VhViewRow label="is_active" type="yes-no" :value="store.item.is_active"/>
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
                            data-testid="servers-view-to-edit"
                            v-tooltip.top="'Update'"
                            @click="store.toEdit(store.item)"/>

                    <Button class="p-button-sm p-button-danger"
                            icon="pi pi-trash"
                            data-testid="servers-view-delete"
                            v-tooltip.top="'Delete'"
                            @click="confirmDelete()"/>

                    <Button class="p-button-sm p-button-primary"
                            icon="pi pi-times"
                            data-testid="servers-view-to-list"
                            v-tooltip.top="'Back to list'"
                            @click="store.toList()"/>
                </div>

            </template>

            <div class="py-2 text-muted text-sm">
                Server record details
            </div>

        </Panel>

    </div>

</template>
