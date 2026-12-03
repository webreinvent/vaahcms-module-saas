<script setup>
import {onMounted} from 'vue';

onMounted(() => {
    document.title = 'Dashboard - Saas';
});
</script>

<template>

    <div class="grid">

        <div class="col-12">
            <Panel class="is-small">

                <template class="p-1" #header>

                    <div class="flex flex-row">
                        <div class="p-panel-title">
                            <span>Dashboard</span>
                        </div>
                    </div>

                </template>

                <div class="p-3">
                    <Message severity="info" variant="simple">
                        Your <b>Saas</b> module's dashboard is ready!
                    </Message>
                </div>

            </Panel>
        </div>

    </div>

</template>
