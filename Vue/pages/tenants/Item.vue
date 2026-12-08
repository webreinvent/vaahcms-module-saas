<script setup>
import {onMounted, ref} from "vue";
import {useRoute} from 'vue-router';

import {useTenantStore} from '../../stores/store-tenants'
import {localTimeShortFormat} from '../../utils'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useTenantStore();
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

                <div class="flex flex-row align-items-center py-1">
                    <div class="p-panel-title">
                        <span>
                            {{ store.item.name || 'Details' }}
                        </span>
                    </div>
                    <div class="p-panel-title ml-2 text-muted text-sm">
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

                    <!--item_menu-->
                    <Button type="button"
                            class="p-button-sm"
                            icon="pi pi-angle-down"
                            data-testid="tenants-view-menu"
                            @click="toggleItemMenu"
                            aria-haspopup="true"/>

                    <Menu ref="item_menu_state"
                          :model="store.item_menu_list"
                          :popup="true"/>
                    <!--/item_menu-->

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
                                    data-testid="tenants-view-restore"
                                    @click="store.itemBulkAction('bulk-restore')"/>
                        </div>

                    </div>

                </Message>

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

</template>
