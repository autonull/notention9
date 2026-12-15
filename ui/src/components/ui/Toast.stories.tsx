import type { Meta, StoryObj } from '@storybook/react-vite'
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
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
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
    title: { control: 'text' },
    message: { control: 'text' },
    action: { control: 'text' },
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
    action: { label: 'Refresh', onClick: () => {} },
    duration: 0,
    onClose: () => {},
  },
}

export const Persistent: Story = {
  args: {
    type: 'warning',
    title: 'Unsaved Changes',
    message: 'You have unsaved changes that will be lost if you leave.',
    duration: 0,
    action: { label: 'Save Now', onClick: () => {} },
    onClose: () => {},
  },
}

export const AllVariants: Story = {
  render: () => (
    <ToastProvider>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '21.875rem' }}>
        <Toast id="success" type="success" title="Success" message="Operation completed successfully" duration={5000} onClose={() => {}} />
        <Toast id="error" type="error" title="Error" message="Something went wrong" duration={5000} onClose={() => {}} />
        <Toast id="warning" type="warning" title="Warning" message="Please review your input" duration={5000} onClose={() => {}} />
        <Toast id="info" type="info" title="Info" message="New update available" duration={5000} onClose={() => {}} />
      </div>
    </ToastProvider>
  ),
}

export const DifferentPositions: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
      <ToastProvider>
        <Toast id="top-right" type="success" title="Top Right" message="Default position" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast id="top-left" type="success" title="Top Left" message="Left aligned" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast id="bottom-right" type="info" title="Bottom Right" message="Bottom right corner" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast id="bottom-left" type="info" title="Bottom Left" message="Bottom left corner" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast id="top-center" type="warning" title="Top Center" message="Centered at top" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast id="bottom-center" type="warning" title="Bottom Center" message="Centered at bottom" duration={8000} onClose={() => {}} />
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