<script setup>
import {vaah} from '../../../vaahvue/pinia/vaah'
import { localTimeShortFormat } from '../../../utils'
import { useTenantStore } from '../../../stores/store-tenants'
import { useTenantAppStore } from '../../../stores/store-tenantapps'

const store = useTenantStore();
const tenantAppsStore = useTenantAppStore();
const useVaah = vaah();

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

            <Column field="name" header="Name">
                <template #body="prop">
                    <b :class="{'text-danger': prop.data.deleted_at}">
                        {{ prop.data.name }}
                    </b>
                </template>
            </Column>

            <Column field="slug" header="Slug">
                <template #body="prop">
                    <div class="p-inputgroup">
                        <span class="p-inputtext-sm">{{ prop.data.slug }}</span>
                        <Button class="p-button-tiny p-button-text"
                                data-testid="tenants-table-copy-slug"
                                v-tooltip.top="'Copy Slug'"
                                icon="pi pi-copy"
                                @click="useVaah.copy(prop.data.slug)" />
                    </div>
                </template>
            </Column>

            <Column field="count_apps" header="Apps"
                    style="width:120px;">
                <template #body="prop">
                    <Button class="p-button-sm p-button-outlined"
                            data-testid="tenants-table-to-tenantapps"
                            v-tooltip.top="'View Apps'"
                            @click="tenantAppsStore.toIndexWithSearch(prop.data.name)">
                        {{ prop.data.count_apps_active }} / {{ prop.data.count_apps }}
                    </Button>
                </template>
            </Column>

            <Column field="is_active" header="Is Active"
                    style="width:120px;">
                <template #body="prop">
                    <Button class="p-button-sm"
                            :class="prop.data.is_active === 1 ? 'p-button-success' : 'p-button-danger'"
                            data-testid="tenants-table-change-status"
                            v-tooltip.top="'Change Status'"
                            :disabled="prop.data.deleted_at ? true : false"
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
                                data-testid="tenants-table-to-view"
                                v-tooltip.top="'View'"
                                @click="store.toView(prop.data)"
                                icon="pi pi-eye" />

                        <Button class="p-button-tiny p-button-text"
                                data-testid="tenants-table-to-edit"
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
