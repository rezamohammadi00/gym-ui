import type { Meta, StoryObj } from '@storybook/vue3-vite'

import BaseErrorCard from './BaseErrorCard.vue'

const meta = {
  title: 'components/UI/BaseErrorCard', // how it appears in Storybook's sidebar
  component: BaseErrorCard, // tells Storybook which component this is about
  tags: ['autodocs'],
  //You can make the controls smarter with argTypes"
  // argTypes: {
  //   type: {
  //     control: 'select',
  //     options: ["error", "info"],
  //   }
  // }
} satisfies Meta<typeof BaseErrorCard>

export default meta
type Story = StoryObj<typeof meta>

// Each named export = one story = one state = props
export const Default: Story = {
  parameters: {
    docs: {
      source: {
        code: `<BaseErrorCard @retry="handler" />`,
      },
    },
  },
}
