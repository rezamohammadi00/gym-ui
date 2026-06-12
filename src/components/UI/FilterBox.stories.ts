import type { Meta, StoryObj } from '@storybook/vue3-vite'

import FilterBox from './FilterBox.vue'

const meta = {
  title: 'components/UI/FilterBox', // how it appears in Storybook's sidebar
  component: FilterBox, // tells Storybook which component this is about
  tags: ['autodocs'],
  //You can make the controls smarter with argTypes"
  // argTypes: {
  //   type: {
  //     control: 'select',
  //     options: ["error", "info"],
  //   }
  // }
} satisfies Meta<typeof FilterBox>

export default meta
type Story = StoryObj<typeof meta>

// Each named export = one story = one state = props
export const Default: Story = {
  parameters: {
    docs: {
      source: {
        code: `<FilterBox @filter="handler" />`,
      },
    },
  },
}
