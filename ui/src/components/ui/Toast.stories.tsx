import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Toast } from './Toast'
import { ToastProvider } from '../contexts/ToastProvider'
import { Button } from './Button'

const meta: Meta<typeof Toast> = {
  title: 'Primitives/Toast',
  component: Toast,
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
    (Story) => {
      const [show, setShow] = useState(false)
      return (
        <div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <Button onClick={() => setShow(true)}>Show Toast</Button>
          </div>
          <Story show={show} onClose={() => setShow(false)} />
        </div>
      )
    },
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Toast notification component with multiple variants and auto-dismiss.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['success', 'error', 'warning', 'info'],
      description: 'Toast variant',
    },
    duration: {
      control: 'number',
      description: 'Auto-dismiss duration in ms (0 = no auto-dismiss)',
    },
    position: {
      control: 'select',
      options: ['top-right', 'top-left', 'bottom-right', 'bottom-left', 'top-center', 'bottom-center'],
      description: 'Toast position',
    },
    title: { control: 'text' },
    message: { control: 'text' },
    action: { control: 'text' },
    onAction: { action: 'action clicked' },
  },
}

export default meta
type Story = StoryObj<typeof Toast>

export const Success: Story = {
  args: {
    type: 'success',
    title: 'Success!',
    message: 'Your changes have been saved successfully.',
    duration: 5000,
    onClose: () => {},
  },
}

export const Error: Story = {
  args: {
    type: 'error',
    title: 'Error',
    message: 'Failed to save changes. Please try again.',
    duration: 8000,
    onClose: () => {},
  },
}

export const Warning: Story = {
  args: {
    type: 'warning',
    title: 'Warning',
    message: 'Your session will expire in 5 minutes.',
    duration: 10000,
    onClose: () => {},
  },
}

export const Info: Story = {
  args: {
    type: 'info',
    title: 'Information',
    message: 'New features are available. Check the updates page.',
    duration: 6000,
    onClose: () => {},
  },
}

export const WithAction: Story = {
  args: {
    type: 'info',
    title: 'Update Available',
    message: 'A new version of the app is ready.',
    action: 'Refresh',
    duration: 0,
    onAction: () => {},
    onClose: () => {},
  },
}

export const Persistent: Story = {
  args: {
    type: 'warning',
    title: 'Unsaved Changes',
    message: 'You have unsaved changes that will be lost if you leave.',
    duration: 0,
    action: 'Save Now',
    onAction: () => {},
    onClose: () => {},
  },
}

export const AllVariants: Story = {
  render: () => (
    <ToastProvider>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '350px' }}>
        <Toast type="success" title="Success" message="Operation completed successfully" duration={5000} onClose={() => {}} />
        <Toast type="error" title="Error" message="Something went wrong" duration={5000} onClose={() => {}} />
        <Toast type="warning" title="Warning" message="Please review your input" duration={5000} onClose={() => {}} />
        <Toast type="info" title="Info" message="New update available" duration={5000} onClose={() => {}} />
      </div>
    </ToastProvider>
  ),
}

export const DifferentPositions: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
      <ToastProvider>
        <Toast type="success" title="Top Right" message="Default position" position="top-right" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="success" title="Top Left" message="Left aligned" position="top-left" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="info" title="Bottom Right" message="Bottom right corner" position="bottom-right" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="info" title="Bottom Left" message="Bottom left corner" position="bottom-left" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="warning" title="Top Center" message="Centered at top" position="top-center" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="warning" title="Bottom Center" message="Centered at bottom" position="bottom-center" duration={8000} onClose={() => {}} />
      </ToastProvider>
    </div>
  ),
}

export const LongMessage: Story = {
  args: {
    type: 'info',
    title: 'Long Message Example',
    message: 'This is a very long message that demonstrates how the toast handles text wrapping and overflow. The toast should expand to accommodate the content while maintaining a reasonable maximum width. It should also handle multiple lines gracefully without breaking the layout or cutting off content.',
    duration: 15000,
    onClose: () => {},
  },
}

export const NoAutoDismiss: Story = {
  args: {
    type: 'info',
    title: 'Persistent Toast',
    message: 'This toast will not auto-dismiss. You must click the close button or call the onClose handler programmatically.',
    duration: 0,
    onClose: () => {},
  },
}