<template>
  <Tooltip :triggers="['click']" @click.stop>
    <button
      type="button"
      :aria-label="'Info: ' + label"
      class="inline-flex align-middle rounded text-gray-400 dark:text-gray-500 focus:outline-none focus:ring"
    >
      <Icon name="question-mark-circle" type="mini" aria-hidden="true" />
    </button>

    <template #content>
      <TooltipContent v-html="text" />
    </template>
  </Tooltip>
</template>

<script>
import { Icon } from 'laravel-nova-ui'

export default {
  components: { Icon },

  props: {
    text: { type: String, required: true },
    label: { type: String, default: '' },
  },
}
</script>
