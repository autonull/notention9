import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Modal } from './Modal'
import { Button } from './Button'

const meta: Meta<typeof Modal> = {
  title: 'Primitives/Modal',
  component: Modal,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A modal dialog component with portal rendering, focus trap, and animations.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    isOpen: { control: 'boolean' },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
      description: 'Modal width',
    },
    closeOnOverlayClick: {
      control: 'boolean',
      description: 'Close when clicking overlay',
    },
    showCloseButton: {
      control: 'boolean',
      description: 'Show close button in header',
    },
  },
  decorators: [
    (Story) => {
      const [open, setOpen] = useState(false)
      return (
        <div>
          <Button onClick={() => setOpen(true)}>Open Modal</Button>
          <Story isOpen={open} onClose={() => setOpen(false)} />
        </div>
      )
    },
  ],
}

export default meta
type Story = StoryObj<typeof Modal>

export const Default: Story = {
  args: {
    children: (
      <div style={{ padding: '1.5rem' }}>
        <h3 style={{ margin: '0 0 16px' }}>Modal Title</h3>
        <p style={{ margin: 0, color: '#666' }}>This is a modal dialog with some content. You can put forms, confirmations, or any other content here.</p>
      </div>
    ),
    onClose: () => {},
  },
}

export const WithActions: Story = {
  args: {
    children: (
      <div style={{ padding: '1.5rem' }}>
        <h3 style={{ margin: '0 0 16px' }}>Confirm Action</h3>
        <p style={{ margin: '0 0 24px', color: '#666' }}>Are you sure you want to proceed? This action cannot be undone.</p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button onClick={() => {}} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #ddd', borderRadius: '0.375rem', cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => {}} style={{ padding: '10px 20px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>Delete</button>
        </div>
      </div>
    ),
    onClose: () => {},
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
    children: (
      <div style={{ padding: '1.25rem' }}>
        <h4 style={{ margin: '0 0 12px' }}>Small Modal</h4>
        <p style={{ margin: 0, color: '#666', fontSize: '0.875rem' }}>This is a small modal for brief confirmations.</p>
      </div>
    ),
    onClose: () => {},
  },
}

export const Large: Story = {
  args: {
    size: 'lg',
    children: (
      <div style={{ padding: '1.5rem' }}>
        <h3 style={{ margin: '0 0 16px' }}>Large Modal</h3>
        <p style={{ margin: '0 0 16px', color: '#666' }}>This modal is wider and suitable for forms or detailed content.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input placeholder="Name" style={{ padding: '0.625rem', border: '1px solid #ddd', borderRadius: '0.375rem' }} />
          <input placeholder="Email" style={{ padding: '0.625rem', border: '1px solid #ddd', borderRadius: '0.375rem' }} />
          <textarea placeholder="Message" rows={4} style={{ padding: '0.625rem', border: '1px solid #ddd', borderRadius: '0.375rem', resize: 'vertical' }} />
        </div>
      </div>
    ),
    onClose: () => {},
  },
}

export const FullScreen: Story = {
  args: {
    size: 'full',
    children: (
      <div style={{ padding: '1.5rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0 }}>Full Screen Modal</h3>
          <button onClick={() => {}} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <p style={{ color: '#666', marginBottom: '1rem' }}>This modal takes the full viewport. Great for complex workflows.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ padding: '1.25rem', background: '#f5f5f5', borderRadius: '0.5rem', textAlign: 'center' }}>
                Item {i}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    onClose: () => {},
  },
}

export const NoCloseButton: Story = {
  args: {
    showCloseButton: false,
    closeOnOverlayClick: false,
    children: (
      <div style={{ padding: '1.5rem', textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 16px' }}>Cannot Close</h3>
        <p style={{ margin: '0 0 24px', color: '#666' }}>This modal cannot be closed via overlay click, escape key, or close button.</p>
        <button onClick={() => {}} style={{ padding: '10px 24px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>Complete Action to Close</button>
      </div>
    ),
    onClose: () => {},
  },
}

export const FormModal: Story = {
  args: {
    size: 'md',
    children: (
      <form style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3 style={{ margin: '0 0 8px' }}>Create New Note</h3>
        <p style={{ margin: '0 0 16px', color: '#666', fontSize: '0.875rem' }}>Fill in the details below to create a new note.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Title</label>
          <input placeholder="Enter title" style={{ padding: '0.625rem', border: '1px solid #ddd', borderRadius: '0.375rem' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Content</label>
          <textarea placeholder="Write your note..." rows={4} style={{ padding: '0.625rem', border: '1px solid #ddd', borderRadius: '0.375rem', resize: 'vertical' }} />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button type="button" style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #ddd', borderRadius: '0.375rem', cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '10px 20px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer' }}>Create Note</button>
        </div>
      </form>
    ),
    onClose: () => {},
  },
}