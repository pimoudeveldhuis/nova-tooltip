const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const { test } = require('node:test')
const { runInNewContext } = require('node:vm')
const Vue = require('vue')

function loadComponents() {
    const components = new Map()
    const icon = {}
    runInNewContext(readFileSync(resolve(__dirname, '../dist/js/tool.js'), 'utf8'), {
        Vue,
        LaravelNovaUi: { Icon: icon },
        LaravelNova: {
            HandlesValidationErrors: {},
            CopiesToClipboard: {},
            FieldValue: {},
            mapProps: names => Object.fromEntries(names.map(name => [name, {}])),
        },
        Nova: {
            booting: callback => callback({
                component: (name, component) => components.set(name, component),
            }),
        },
    })
    return { components, icon }
}

const plain = value => JSON.parse(JSON.stringify(value))

function menuContext(item) {
    const { components } = loadComponents()
    const menu = components.get('MenuItem')
    const context = { item }
    context.requestMethod = menu.computed.requestMethod.call(context)
    context.component = menu.computed.component.call(context)
    return { menu, context }
}

test('the classic bundle registers 4 precompiled Nova components and uses the Nova 5 icon', () => {
    const { components, icon } = loadComponents()
    assert.deepEqual([...components.keys()], ['DefaultField','PanelItem','ResourceTableHeader','MenuItem'])
    for (const component of components.values()) {
        assert.equal(typeof component.render, 'function')
        assert.equal(component.template, undefined)
        const indicator = component.components.TooltipIndicator
        assert.equal(typeof indicator.render, 'function')
        assert.equal(indicator.components.Icon, icon)
    }
})

test('form labels honor an explicitly empty label and caller overrides', () => {
    const { components } = loadComponents()
    const label = components.get('DefaultField').computed.fieldLabel
    assert.equal(label.call({fieldName:'',field:{name:'Name'}}), '')
    assert.equal(label.call({fieldName:'Custom',field:{name:'Name'}}), 'Custom')
    assert.equal(label.call({field:{name:'Naam'}}), 'Naam')
    assert.equal(label.call({field:{singularLabel:'Record'}}), 'Record')
})

test('menu tooltip metadata is excluded from requests and other data is preserved', () => {
    const data = { tooltip:'<b>Help</b>', filter:'open', count:0, enabled:false }
    const { menu, context } = menuContext({path:'/nova/resources/orders',data})
    assert.equal(context.component, 'Link')
    assert.deepEqual(plain(menu.computed.linkAttributes.call(context)), {
        href:'/nova/resources/orders',
        data:{filter:'open',count:0,enabled:false},
    })
    assert.equal(data.tooltip, '<b>Help</b>')
    const empty = menuContext({path:'/nova/resources/orders',data:{tooltip:'Help'}})
    assert.deepEqual(plain(empty.menu.computed.linkAttributes.call(empty.context)), {href:'/nova/resources/orders'})
})

test('external and POST menu links keep their target, method, headers and payload', () => {
    const external = menuContext({path:'https://example.test',external:true,target:'_blank'})
    assert.equal(external.context.component, 'a')
    assert.deepEqual(plain(external.menu.computed.linkAttributes.call(external.context)), {
        href:'https://example.test',rel:'noreferrer noopener',target:'_blank',
    })
    const action = menuContext({path:'/action',method:'POST',data:{tooltip:'Help',action:'run'},headers:{'X-Test':'yes'}})
    assert.equal(action.context.component, 'FormButton')
    assert.deepEqual(plain(action.menu.computed.linkAttributes.call(action.context)), {
        href:'/action',method:'POST',data:{action:'run'},headers:{'X-Test':'yes'},
    })
})

test('table sorting and initial checkbox-column state follow Nova 5 behavior', () => {
    const { components } = loadComponents()
    const header = components.get('ResourceTableHeader')
    const calls = []
    const field = { attribute:'name',sortable:true }
    const context = {shouldShowCheckboxes:true,$emit:(...args)=>calls.push(args)}
    header.beforeMount.call(context)
    context.shouldShowCheckboxes = false
    assert.equal(context.initializingWithShowCheckboxes, true)
    header.methods.requestOrderByChange.call(context, field)
    header.methods.resetOrderBy.call(context, field)
    assert.deepEqual(calls, [['order',field],['reset-order-by',field]])
})

test('normal menu navigation closes the mobile menu only when open', () => {
    const { components } = loadComponents()
    const commits = []
    const context = {mainMenuShown:false,$store:{commit:name=>commits.push(name)}}
    components.get('MenuItem').methods.handleClick.call(context)
    assert.deepEqual(commits, [])
    context.mainMenuShown = true
    components.get('MenuItem').methods.handleClick.call(context)
    assert.deepEqual(commits, ['toggleMainMenu'])
})

test('detail copy actions pass the original field value to Nova clipboard handling', () => {
    const { components } = loadComponents()
    const copied = []
    components.get('PanelItem').methods.copy.call({
        field:{value:'Original value'},
        copyValueToClipboard:value=>copied.push(value),
    })
    assert.deepEqual(copied, ['Original value'])
})
