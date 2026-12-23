import DefaultField from './components/DefaultField.vue'
import PanelItem from './components/PanelItem.vue'
import ResourceTableHeader from './components/ResourceTableHeader.vue'
import MenuItem from './components/MenuItem.vue'

Nova.booting((app) => {
    app.component('DefaultField', DefaultField)
    app.component('PanelItem', PanelItem)
    app.component('ResourceTableHeader', ResourceTableHeader)
    app.component('MenuItem', MenuItem)
})
