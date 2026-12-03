<script setup>

import {ref} from 'vue';
import moment from 'moment-timezone';

import { useTenantStore } from '../../../stores/store-tenants'
import VhFieldVertical from './../../../vaahvue/vue-three/primeflex/VhFieldVertical.vue'

const store = useTenantStore();

//---------select options (OpenVue Select reads the `options` prop, not <option> slots)
const sort_by_options = [
    {label: "- Sort by -", value: ""},
    {label: "Id", value: "id"},
    {label: "Name", value: "name"},
    {label: "Slug", value: "slug"},
    {label: "Updated at", value: "updated_at"},
];
const sort_order_options = [
    {label: "Descending", value: "desc"},
    {label: "Ascending", value: "asc"},
];

//---------date range
const date_from = ref(null);
const date_to = ref(null);

const setDateFrom = (value) => {
    if (value) {
        store.query.from = moment(value).format('YYYY-MM-DD');
    } else {
        store.query.from = null;
    }
    store.setFilter();
};

const setDateTo = (value) => {
    if (value) {
        store.query.to = moment(value).format('YYYY-MM-DD');
    } else {
        store.query.to = null;
    }
    store.setFilter();
};
//---------/date range

</script>

<template>
    <div>

        <Drawer v-model:visible="store.show_filters"
                 position="right">

            <VhFieldVertical>
                <template #label>
                    <b>Sort By:</b>
                </template>

                <Select v-model="store.query.sort_by"
                        :options="sort_by_options"
                        optionLabel="label"
                        optionValue="value"
                        class="p-inputtext-sm w-full"
                        data-testid="tenants-filters-sort-by"
                        placeholder="- Sort by -"
                        @change="store.setFilter()">
                </Select>

            </VhFieldVertical>

            <Divider/>

            <VhFieldVertical>
                <template #label>
                    <b>Sort Order:</b>
                </template>

                <Select v-model="store.query.sort_order"
                        :options="sort_order_options"
                        optionLabel="label"
                        optionValue="value"
                        class="p-inputtext-sm w-full"
                        data-testid="tenants-filters-sort-order"
                        @change="store.setFilter()">
                </Select>

            </VhFieldVertical>

            <Divider/>

            <VhFieldVertical>
                <template #label>
                    <b>Trashed:</b>
                </template>

                <div class="field-checkbox flex align-items-center gap-2">
                    <Checkbox v-model="store.query.trashed"
                              binary
                              inputId="tenants-filters-trashed"
                              data-testid="tenants-filters-trashed"
                              @change="store.setFilter()"/>
                    <label for="tenants-filters-trashed">Include Trashed</label>
                </div>

            </VhFieldVertical>

            <Divider/>

            <VhFieldVertical>
                <template #label>
                    <b>Updated Between:</b>
                </template>

                <DatePicker v-model="date_from"
                            placeholder="From"
                            data-testid="tenants-filters-date-from"
                            class="p-inputtext-sm w-full"
                            @onBlur="setDateFrom(date_from)" />

                <DatePicker v-model="date_to"
                            placeholder="To"
                            data-testid="tenants-filters-date-to"
                            class="p-inputtext-sm w-full"
                            @onBlur="setDateTo(date_to)" />

            </VhFieldVertical>

        </Drawer>

    </div>
</template>
