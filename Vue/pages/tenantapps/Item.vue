<script setup>
import {onMounted, ref} from "vue";
import {useRoute} from 'vue-router';

import {useTenantAppStore} from '../../stores/store-tenantapps'
import {localTimeShortFormat} from '../../utils'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useTenantAppStore();
const route = useRoute();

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

    /**
     * Build the item action menu
     */
    store.getItemMenu();
});

//--------item menu
const item_menu_state = ref();

const toggleItemMenu = (event) => {
    item_menu_state.value.toggle(event);
};
//--------/item menu

const confirmDelete = () => {
    store.confirmDeleteItem();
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

                <Message severity="error"
                         class="p-container-message mb-2"
                         :closable="false"
                         icon="pi pi-trash"
                         v-if="store.item.deleted_at">

                    <div class="flex align-items-center justify-content-between">

                        <div>
                            Deleted {{ store.item.deleted_at }}
                        </div>

                        <div class="ml-3">
                            <Button label="Restore"
                                    class="p-button-sm"
                                    data-testid="tenantapps-view-restore"
                                    @click="store.itemBulkAction('bulk-restore')"/>
                        </div>

                    </div>

                </Message>

                <table class="w-full">
                    <tbody>
                    <VhViewRow label="id" :value="store.item.id" can_copy/>
                    <VhViewRow label="tenant" :value="store.item.tenant && store.item.tenant.name ? store.item.tenant.name : null"/>
                    <VhViewRow label="app" :value="store.item.app && store.item.app.name ? store.item.app.name : null"/>
                    <VhViewRow label="name" :value="store.item.name"/>
                    <VhViewRow label="slug" :value="store.item.slug" can_copy/>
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
                            data-testid="tenantapps-view-to-edit"
                            v-tooltip.top="'Update'"
                            @click="store.toEdit(store.item)"/>

                    <!--item_menu-->
                    <Button type="button"
                            class="p-button-sm"
                            icon="pi pi-angle-down"
                            data-testid="tenantapps-view-menu"
                            @click="toggleItemMenu"
                            aria-haspopup="true"/>

                    <Menu ref="item_menu_state"
                          :model="store.item_menu_list"
                          :popup="true"/>
                    <!--/item_menu-->

                    <Button class="p-button-sm p-button-danger"
                            icon="pi pi-trash"
                            data-testid="tenantapps-view-delete"
                            v-tooltip.top="'Delete'"
                            @click="confirmDelete()"/>

                    <Button class="p-button-sm p-button-primary"
                            icon="pi pi-times"
                            data-testid="tenantapps-view-to-list"
                            v-tooltip.top="'Back to list'"
                            @click="store.toList()"/>
                </div>

            </template>

            <div class="py-2 text-muted text-sm">
                Tenant App record details
            </div>

        </Panel>

    </div>

</template>
