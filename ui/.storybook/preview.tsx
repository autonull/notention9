import { definePreview } from '@storybook/react-vite'
import type { Preview } from '@storybook/react'
import '../src/index.css'

const preview: Preview = {
  decorators: [],
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: ['light', 'dark'],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#ffffff' },
        { name: 'dark', value: '#1a1a2e' },
        { name: 'terminal', value: '#0d1117' },
      ],
    },
    layout: 'centered',
  },
}

export default definePreview(preview)