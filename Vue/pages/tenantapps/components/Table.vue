<script setup>
import { localTimeShortFormat } from '../../../utils'
import { useTenantAppStore } from '../../../stores/store-tenantapps'

const store = useTenantAppStore();

</script>

<template>

    <div v-if="store.list">
        <!--table-->
        <DataTable :value="store.list.data"
                   dataKey="id"
                   class="p-datatable-sm"
                   v-model:selection="store.bulk_action.selected_items"
                   stripedRows
                   responsiveLayout="scroll">

            <Column selectionMode="multiple"
                    headerStyle="width: 3em">
            </Column>

            <Column field="id" header="ID"
                    :style="{width: '50px'}">
            </Column>

            <Column field="tenant" header="Tenant">
                <template #body="prop">
                    {{ prop.data.tenant && prop.data.tenant.name ? prop.data.tenant.name : '' }}
                </template>
            </Column>

            <Column field="app" header="App">
                <template #body="prop">
                    {{ prop.data.app && prop.data.app.name ? prop.data.app.name : '' }}
                </template>
            </Column>

            <Column field="version" header="Install/Current Version"
                    style="width:180px;">
                <template #body="prop">
                    <Tag v-if="prop.data.app && prop.data.app.version_number > prop.data.version_number"
                         :value="prop.data.version + ' / ' + (prop.data.app ? prop.data.app.version : '')"
                         severity="danger"></Tag>
                    <Tag v-else
                         :value="prop.data.version + ' / ' + (prop.data.app ? prop.data.app.version : '')"></Tag>
                </template>
            </Column>

            <Column field="is_active" header="Is Active"
                    style="width:120px;">
                <template #body="prop">
                    <Button class="p-button-sm"
                            :class="prop.data.is_active === 1 ? 'p-button-success' : 'p-button-danger'"
                            data-testid="tenantapps-table-change-status"
                            v-tooltip.top="'Change Status'"
                            @click="store.changeStatus(prop.data.id)">
                        {{ prop.data.is_active === 1 ? 'Yes' : 'No' }}
                    </Button>
                </template>
            </Column>

            <Column field="updated_at" header="Updated At"
                    style="width:150px;">
                <template #body="prop">
                    {{ localTimeShortFormat(prop.data.updated_at) }}
                </template>
            </Column>

            <Column header="Actions"
                    style="width:100px;">

                <template #body="prop">
                    <div class="p-inputgroup">

                        <Button class="p-button-tiny p-button-text"
                                data-testid="tenantapps-table-to-view"
                                v-tooltip.top="'View'"
                                @click="store.toView(prop.data)"
                                icon="pi pi-eye" />

                        <Button class="p-button-tiny p-button-text"
                                data-testid="tenantapps-table-to-edit"
                                v-tooltip.top="'Update'"
                                @click="store.toEdit(prop.data)"
                                icon="pi pi-pencil" />

                    </div>
                </template>
            </Column>

            <template #empty>
                <div class="p-3 text-center text-muted">
                    Nothing here.
                </div>
            </template>

        </DataTable>
        <!--/table-->

        <!--paginator-->
        <Paginator :rows="20"
                   :totalRecords="store.list.total"
                   @page="store.paginate($event)"
                   class="bg-white-alpha-0 py-2"
                   template="PrevPageLink PageLinks NextPageLink"
                   :pt="{ root: 'p-0 pt-1'}"
        >
        </Paginator>
        <!--/paginator-->

    </div>

</template>
