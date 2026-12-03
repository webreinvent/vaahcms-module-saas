let routes = [];

import List from '../pages/tenantapps/List.vue'
import Form from '../pages/tenantapps/Form.vue'
import Item from '../pages/tenantapps/Item.vue'

let routes_list = {

    path: '/tenantapps',
    name: 'tenantapps.index',
    component: List,
    props: true,
    children: [
        {
            path: 'form/:id?',
            name: 'tenantapps.form',
            component: Form,
            props: true,
        },
        {
            path: 'view/:id?',
            name: 'tenantapps.view',
            component: Item,
            props: true,
        }
    ]
};

routes.push(routes_list);

export default routes;
