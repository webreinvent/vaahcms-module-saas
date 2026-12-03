<script setup>

import {ref} from 'vue';
import moment from 'moment-timezone';

import { useServerStore } from '../../../stores/store-servers'
import VhFieldVertical from './../../../vaahvue/vue-three/primeflex/VhFieldVertical.vue'

const store = useServerStore();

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

            <VhFieldVertical >
                <template #label>
                    <b>Sort By:</b>
                </template>

                <Select v-model="store.query.sort_by"
                        class="p-inputtext-sm"
                        @change="store.setFilter()">
                    <option value="">- Sort by -</option>
                    <option value="id">Id</option>
                    <option value="name">Name</option>
                    <option value="slug">Slug</option>
                    <option value="updated_at">Updated at</option>
                </Select>

            </VhFieldVertical>

            <Divider/>

            <VhFieldVertical >
                <template #label>
                    <b>Sort Order:</b>
                </template>

                <div class="field-radiobutton">
                    <RadioButton name="sort-order-desc"
                                 value="desc"
                                 data-testid="servers-filters-sort-order-desc"
                                 @change="store.setFilter()"
                                 v-model="store.query.sort_order" />
                    <label for="sort-order-desc">Descending</label>
                </div>
                <div class="field-radiobutton">
                    <RadioButton name="sort-order-asc"
                                 value="asc"
                                 data-testid="servers-filters-sort-order-asc"
                                 @change="store.setFilter()"
                                 v-model="store.query.sort_order" />
                    <label for="sort-order-asc">Ascending</label>
                </div>

            </VhFieldVertical>

            <Divider/>

            <VhFieldVertical >
                <template #label>
                    <b>Trashed:</b>
                </template>

                <div class="field-radiobutton">
                    <RadioButton name="trashed-include"
                                 value="1"
                                 data-testid="servers-filters-trashed-include"
                                 @change="store.setFilter()"
                                 v-model="store.query.trashed" />
                    <label for="trashed-include">Include Trashed</label>
                </div>

            </VhFieldVertical>

            <Divider/>

            <VhFieldVertical >
                <template #label>
                    <b>Updated Between:</b>
                </template>

                <DatePicker v-model="date_from"
                            placeholder="From"
                            data-testid="servers-filters-date-from"
                            class="p-inputtext-sm"
                            @onBlur="setDateFrom(date_from)" />

                <DatePicker v-model="date_to"
                            placeholder="To"
                            data-testid="servers-filters-date-to"
                            class="p-inputtext-sm"
                            @onBlur="setDateTo(date_to)" />

            </VhFieldVertical>

        </Drawer>

    </div>
</template>
