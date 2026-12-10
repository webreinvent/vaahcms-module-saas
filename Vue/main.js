import {createApp, markRaw} from 'vue';
import { createPinia, PiniaVuePlugin  } from 'pinia'
import { definePreset } from '@openvue/themes';
import Nide from '@openvue/themes/nide';

//-------------OpenVue Imports

import PrimeVue from "openvue/config";
import AutoComplete from 'openvue/autocomplete';
import Badge from 'openvue/badge';
import Button from 'openvue/button';
import Card from 'openvue/card';
import Checkbox from 'openvue/checkbox';
import Column from 'openvue/column';
import ConfirmDialog from 'openvue/confirmdialog';
import ConfirmationService from 'openvue/confirmationservice';
import DataTable from 'openvue/datatable';
import DatePicker from 'openvue/datepicker';
import DialogService from 'openvue/dialogservice';
import Divider from 'openvue/divider';
import Drawer from 'openvue/drawer';
import InputText from 'openvue/inputtext';
import InputGroup from 'openvue/inputgroup';
import InputNumber from 'openvue/inputnumber';
import Menu from 'openvue/menu';
import Menubar from 'openvue/menubar';
import Message from 'openvue/message';
import Paginator from 'openvue/paginator';
import Panel from 'openvue/panel';
import ProgressBar from 'openvue/progressbar';
import RadioButton from 'openvue/radiobutton';
import Ripple from 'openvue/ripple';
import Select from 'openvue/select';
import StyleClass from 'openvue/styleclass';
import Tag from 'openvue/tag';
import Textarea from 'openvue/textarea';
import ToggleSwitch from 'openvue/toggleswitch';
import Toast from 'openvue/toast';
import ToastService from 'openvue/toastservice';
import Tooltip from 'openvue/tooltip';
//-------------/OpenVue Imports


//-------------APP
import App from './layouts/App.vue'
import router from './routes/router'

const app = createApp(App);

const pinia = createPinia();
pinia.use(({ store }) => {
    store.$router = markRaw(router)
});
app.use(pinia);
app.use(PiniaVuePlugin);
app.use(router);
//-------------/APP

// The Saas renders inside the shared vaahtwo admin layout, which already loads
// the canonical OpenVue stylesheet (build/index.css) with the `.app-dark` dark
// mode. The module app must register the SAME preset the admin uses — Nide plus
// the admin's density tokens (the core's `VaahPreset`) — using the correct
// `theme:` config shape (prefix / darkModeSelector / cssLayer). It is defined
// inline here (rather than imported from a separate theme file) so the module
// keeps the admin's theme without adding a file to the vaahvue submodule.
const DENSITY = {
    baseText: '1rem',
    controlHeight: '2.5714rem',
    rowHeight: '2.2857rem',
    gridStep: '0.5714rem',
};
const VAAH_OVERRIDES = {
    extend: {
        vaah: { density: { ...DENSITY } },
    },
    css: ({ dt }) => `
.p-button:not(.p-button-sm):not(.p-button-lg),
.p-inputtext {
    font-size: ${dt('vaah.density.baseText')};
    height: ${dt('vaah.density.controlHeight')};
}

.p-datatable {
    font-size: ${dt('vaah.density.baseText')};
}

.p-datatable .p-datatable-tbody tr {
    height: ${dt('vaah.density.rowHeight')};
}

.vc-dense {
    font-size: ${dt('vaah.density.baseText')};
}

.vc-dense .p-button,
.vc-dense .p-inputtext {
    font-size: ${dt('vaah.density.baseText')};
    height: ${dt('vaah.density.controlHeight')};
}

.vc-dense .p-datatable {
    font-size: ${dt('vaah.density.baseText')};
}

.vc-dense .p-datatable .p-datatable-tbody tr {
    height: ${dt('vaah.density.rowHeight')};
}
`,
};
const VaahPreset = definePreset(Nide, VAAH_OVERRIDES);
const THEME_OPTIONS = {
    prefix: 'p',
    darkModeSelector: '.app-dark',
    cssLayer: {
        name: 'openvue',
        order: 'reset, openvue',
    },
};
//-------------OpenVue Use
app.use(PrimeVue, {
    ripple: true,
    theme: {
        preset: VaahPreset,
        options: THEME_OPTIONS,
    },
});
app.use(ConfirmationService);
app.use(ToastService);
app.use(DialogService);

app.directive('tooltip', Tooltip);
app.directive('ripple', Ripple);
app.directive('styleclass', StyleClass);

app.component('AutoComplete', AutoComplete);
app.component('Badge', Badge);
app.component('Button', Button);
app.component('Card', Card);
app.component('Checkbox', Checkbox);
app.component('Column', Column);
app.component('ConfirmDialog', ConfirmDialog);
app.component('DataTable', DataTable);
app.component('DatePicker', DatePicker);
app.component('Divider', Divider);
app.component('Drawer', Drawer);
app.component('InputNumber', InputNumber);
app.component('InputText', InputText);
app.component('InputGroup', InputGroup);
app.component('Menu', Menu);
app.component('Menubar', Menubar);
app.component('Message', Message);
app.component('Paginator', Paginator);
app.component('Panel', Panel);
app.component('ProgressBar', ProgressBar);
app.component('RadioButton', RadioButton);
app.component('Select', Select);
app.component('Tag', Tag);
app.component('Textarea', Textarea);
app.component('ToggleSwitch', ToggleSwitch);
app.component('Toast', Toast);
//-------------/OpenVue Use

// Plain unlayered <style> overrides. OpenVue's theme `css` override strips
// `::selection` rules, so a text-selection color must be injected here.
// A fixed blue tint (not white, and not --p-primary-color, which the
// neutral theme sets to #171717) so the highlight is visible on light
// input backgrounds as well as the dark topnav. Unlayered rules also
// reliably win over the layered `p-button-sm` sizing, so the panel-header
// Create/Sync buttons are forced to the admin control height/font to match
// the core "User" list.
const selectionStyle = document.createElement('style');
selectionStyle.textContent =
    '#appSaas ::selection { background: rgba(28,88,253,0.25); color: inherit; }\n' +
    '#appSaas ::-moz-selection { background: rgba(28,88,253,0.25); color: inherit; }\n' +
    '#appSaas .saas-panel-action { height: 2.5714rem; font-size: 1rem; }\n' +
    '#appSaas .saas-form-actions .p-button { height: 2.5714rem; font-size: 1rem; }\n' +
    /* InputNumber & AutoComplete render a padded wrapper; drop the padding so
       their inner input fills the column width like the InputText/Select fields. */
    '#appSaas .p-inputnumber, #appSaas .p-autocomplete { padding: 0; }';
document.head.appendChild(selectionStyle);

app.mount('#appSaas')


export { app }
