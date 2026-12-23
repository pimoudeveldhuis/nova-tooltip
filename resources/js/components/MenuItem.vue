<template>
  <div class="flex items-center">
    <component
      :is="component"
      v-bind="linkAttributes"
      class="w-full min-w-0 flex-1 flex min-h-8 px-1 py-1 rounded text-left text-gray-500 dark:text-gray-500 focus:outline-none focus:ring focus:ring-primary-200 dark:focus:ring-gray-600 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800"
      :data-active-link="item.active"
      :class="{
        'font-bold text-primary-500 dark:text-primary-500': item.active,
      }"
      @click="handleClick"
    >
      <span class="inline-block shrink-0 w-6 h-6" />
      <span class="flex-1 flex items-center w-full px-3 text-sm">
        {{ item.name }}
      </span>

      <span class="inline-block h-6 shrink-0">
        <Badge v-if="item.badge" :extra-classes="item.badge.typeClass">
          {{ item.badge.value }}
        </Badge>
      </span>
    </component>
    <TooltipIndicator
      v-if="item.data?.tooltip"
      :text="item.data.tooltip"
      :label="item.name"
      class="inline-flex ml-1"
    />
  </div>
</template>

<script>
import TooltipIndicator from './TooltipIndicator.vue'

export default {
  components: { TooltipIndicator },

  props: {
    item: { type: Object, required: true },
  },

  methods: {
    handleClick() {
      if (this.mainMenuShown) {
        this.$store.commit('toggleMainMenu')
      }
    },
  },

  computed: {
    mainMenuShown() {
      return this.$store.getters.mainMenuShown
    },

    requestMethod() {
      return this.item.method || 'GET'
    },

    component() {
      if (this.requestMethod !== 'GET') return 'FormButton'
      return this.item.external === true ? 'a' : 'Link'
    },

    linkAttributes() {
      const { tooltip, ...data } = this.item.data || {}
      const attributes = {
        href: this.item.path,
        method: this.requestMethod !== 'GET' ? this.requestMethod : null,
        headers: this.item.headers || null,
        data: Object.keys(data).length ? data : null,
        rel: this.component === 'a' ? 'noreferrer noopener' : null,
        target: this.item.target || null,
      }

      return Object.fromEntries(Object.entries(attributes).filter(([, value]) => Boolean(value)))
    },
  },
}
</script>
