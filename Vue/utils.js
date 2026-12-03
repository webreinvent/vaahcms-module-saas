import moment from 'moment-timezone';
import {vaah} from './vaahvue/pinia/vaah';

/**
 * The Saas backend (like the old Vue-2 VaahHelper) speaks the
 * `{status: 'success'|'failed', data, messages, errors}` response contract,
 * while the shared `vaah()` pinia store only understands the Cms
 * `{success, messages, errors}` contract. This wrapper runs a request
 * through `vaah().ajax` and then toasts according to the Saas contract.
 */
export function saasAjax(url, callback = null, options = {}) {
    let vaahStore = vaah();

    return vaahStore.ajax(url, (data, res) => {
        processSaasResponse(res);

        if (callback) {
            callback(data, res);
        }
    }, options);
}

function processSaasResponse(res) {
    let vaahStore = vaah();
    let body = res && res.data;

    if (!body) {
        return;
    }

    if (body.status === 'failed') {
        if (body.messages) {
            vaahStore.toastErrors(body.messages);
        }
        if (body.errors) {
            vaahStore.toastErrors(body.errors);
        }
    }

    if (body.status === 'success') {
        if (body.messages) {
            vaahStore.toastSuccess(body.messages);
        }
        if (body.errors) {
            vaahStore.toastErrors(body.errors);
        }
    }
}

let timezone = null;

try {
    timezone = document.getElementById('app_timezone').getAttribute('content');
} catch (e) {
    timezone = null;
}

if (timezone) {
    moment.tz.setDefault(timezone);
}

/**
 * "MMM DD" style relative-to-today date formatting, same rules as the
 * old VaahHelper.localTimeShortFormat.
 */
export function localTimeShortFormat(value) {
    if (!value) {
        return null;
    }

    let date = moment(value);
    let current = moment();

    if (date.isSame(current, 'day')) {
        return date.format('h:mm:ss A');
    } else if (date.isSame(current, 'year')) {
        return date.format('MMM D');
    } else {
        return date.format('MMM D YYYY');
    }
}

export function limitString(string, characters) {
    if (string != "" && string != null) {
        if (string.length > characters) {
            string = string.substring(0, characters) + "...";
        }
    }

    return string;
}

export function pluckFromObject(obj, key) {
    if (Object.keys(obj).length < 1) {
        return false;
    }

    let list = [];
    for (let index in obj) {
        if (obj[index][key]) {
            list.push(obj[index][key]);
        }
    }

    return list;
}

export function removeEmpty(query) {
    let result = {};
    for (let key in query) {
        if (query[key] !== null && query[key] !== '') {
            result[key] = query[key];
        }
    }
    return result;
}
