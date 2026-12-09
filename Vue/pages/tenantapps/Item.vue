<script setup>
import {onMounted, ref} from "vue";
import {useRoute} from 'vue-router';

import {useTenantAppStore} from '../../stores/store-tenantapps'
import {localTimeShortFormat} from '../../utils'
import {vaah} from '../../vaahvue/pinia/vaah'

import VhViewRow from '../../vaahvue/vue-three/primeflex/VhViewRow.vue';

const store = useTenantAppStore();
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

const copyId = () => {
    useVaah.copy(store.item.id);
};

/**
 * Render a raw item value: datetime strings are shown in local
 * short format, everything else as-is.
 */
const formatValue = (value) => {
    if (value === null || value === undefined) {
        return '';
    }
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}[T ]/.test(value)) {
        return localTimeShortFormat(value);
    }
    return value;
};

</script>
<template>

    <div class="col-5">

        <Panel v-if="store && store.item" class="vc-dense">

            <template class="p-1" #header>

                <div class="flex flex-row">
                    <div class="font-semibold vc-text-16">
                        {{ store.item.name || 'Details' }}
                    </div>
                </div>

            </template>

            <template #icons>

                <div class="p-inputgroup">

                    <Button class="p-button-sm"
                            :label="'#' + store.item.id"
                            data-testid="tenantapps-view-item_id"
                            @click="copyId"/>

                    <Button class="p-button-sm"
                            label="Edit"
                            icon="pi pi-pencil"
                            data-testid="tenantapps-view-to-edit"
                            @click="store.toEdit(store.item)"/>

                    <!--item_menu-->
                    <Button type="button"
                            class="p-button-sm"
                            icon="pi pi-angle-down"
                            aria-label="Show actions menu"
                            data-testid="tenantapps-view-menu"
                            @click="toggleItemMenu"
                            aria-haspopup="true"/>

                    <Menu ref="item_menu_state"
                          :model="store.item_menu_list"
                          :popup="true"/>
                    <!--/item_menu-->

                    <Button class="p-button-sm"
                            icon="pi pi-times"
                            aria-label="Back to list"
                            data-testid="tenantapps-view-to-list"
                            @click="store.toList()"/>
                </div>

            </template>

            <div class="mt-2">

                <Message severity="error"
                         class="p-container-message"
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

                <!--
                    Tenant / app cross-data, matching the reference View
                    page (Tenant Name, Server, Database state flags,
                    Created By, App version, change-status button, ...).
                -->
                <div class="p-datatable p-component tenantapps-item-stripes">
                    <table class="p-datatable-table">
                        <tbody class="p-datatable-tbody">

                    <VhViewRow label="tenant name"
                               :value="store.item.tenant && store.item.tenant.name ? store.item.tenant.name : ''"/>

                    <tr>
                        <td style="width: 150px"><b>Is Tenant Active</b></td>
                        <td colspan="2">
                            <Tag v-if="store.item.tenant && store.item.tenant.is_active === 1"
                                 value="Yes" severity="success"/>
                            <Tag v-else value="No" severity="danger"/>
                        </td>
                    </tr>

                    <VhViewRow label="server"
                               :value="store.item.tenant && store.item.tenant.server && store.item.tenant.server.name ? store.item.tenant.server.name : ''"
                               can_copy/>

                    <tr>
                        <td style="width: 150px"><b>Is Server Active</b></td>
                        <td colspan="2">
                            <Tag v-if="store.item.tenant && store.item.tenant.server && store.item.tenant.server.is_active === 1"
                                 value="Yes" severity="success"/>
                            <Tag v-else value="No" severity="danger"/>
                        </td>
                    </tr>

                    <VhViewRow label="database"
                               :value="store.item.tenant ? store.item.tenant.database_name : ''"
                               can_copy/>

                    <VhViewRow label="database username"
                               :value="store.item.tenant ? store.item.tenant.database_username : ''"
                               can_copy/>

                    <tr>
                        <td style="width: 150px"><b>Database Created</b></td>
                        <td colspan="2">
                            <Tag v-if="store.item.tenant && store.item.tenant.is_database_created_at"
                                 value="Yes" severity="success"/>
                            <Tag v-else value="No" severity="danger"/>
                        </td>
                    </tr>

                    <tr>
                        <td style="width: 150px"><b>Database User Created</b></td>
                        <td colspan="2">
                            <Tag v-if="store.item.tenant && store.item.tenant.is_database_user_created_at"
                                 value="Yes" severity="success"/>
                            <Tag v-else value="No" severity="danger"/>
                        </td>
                    </tr>

                    <tr>
                        <td style="width: 150px"><b>User Assigned To Database</b></td>
                        <td colspan="2">
                            <Tag v-if="store.item.tenant && store.item.tenant.is_database_user_assigned_at"
                                 value="Yes" severity="success"/>
                            <Tag v-else value="No" severity="danger"/>
                        </td>
                    </tr>

                    <VhViewRow label="created by"
                               :value="store.item.tenant ? store.item.tenant.created_by_user : null"
                               type="user"/>

                    <VhViewRow label="created at"
                               :value="store.item.tenant ? formatValue(store.item.tenant.created_at) : ''"/>

                    <VhViewRow label="app name"
                               :value="store.item.app ? store.item.app.name : ''"/>

                    <VhViewRow label="app slug"
                               :value="store.item.app ? store.item.app.slug : ''"
                               can_copy/>

                    <tr>
                        <td style="width: 150px"><b>Installed Vs Current</b></td>
                        <td colspan="2">
                            <Tag v-if="store.item.app && store.item.app.version_number > store.item.version_number"
                                 :value="store.item.version + ' / ' + store.item.app.version"
                                 severity="danger"/>
                            <Tag v-else
                                 :value="store.item.version + ' / ' + (store.item.app ? store.item.app.version : '')"/>
                        </td>
                    </tr>

                    <tr>
                        <td style="width: 150px"><b>Is Active</b></td>
                        <td colspan="2">
                            <Button class="p-button-sm"
                                    :class="store.item.is_active === 1 ? 'p-button-success' : 'p-button-danger'"
                                    data-testid="tenantapps-view-change-status"
                                    v-tooltip.top="'Change Status'"
                                    @click="store.changeStatus(store.item.id)">
                                {{ store.item.is_active === 1 ? 'Yes' : 'No' }}
                            </Button>
                        </td>
                    </tr>

                    <VhViewRow label="last migrated"
                               :value="formatValue(store.item.last_migrated_at)"/>

                    <VhViewRow label="last seeded"
                               :value="formatValue(store.item.last_seeded_at)"/>

                    <VhViewRow label="notes"
                               :value="store.item.notes"/>

                        </tbody>
                    </table>
                </div>

            </div>

        </Panel>

    </div>

</template>

<style scoped>
/* Local replacement for the v3 striped-row class on this hand-rolled view
   table (same pattern as the core users Item page): the v4 striped rule
   targets a row class only the <DataTable> component emits, so plain
   <tr> rows are striped here, bound to the same theme token the engine
   uses for stripedRows, identical in light and dark. */
.tenantapps-item-stripes :deep(tr:nth-child(odd)) {
    background: var(--p-datatable-row-striped-background);
}
</style>
