import type { Meta, StoryObj } from '@storybook/vue3-vite'

import BaseToast from './BaseToast.vue'

const meta = {
  title: 'components/UI/BaseToast', // how it appears in Storybook's sidebar
  component: BaseToast, // tells Storybook which component this is about
  tags: ['autodocs'],
  //You can make the controls smarter with argTypes"
  // argTypes: {
  //   type: {
  //     control: 'select',
  //     options: ["error", "info"],
  //   }
  // }
} satisfies Meta<typeof BaseToast>

export default meta
type Story = StoryObj<typeof meta>

// Each named export = one story = one state = props
export const Default: Story = {
  args: {
    message: 'message',
  },
}
