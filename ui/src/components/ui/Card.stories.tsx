import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from './Card'

const meta: Meta<typeof Card> = {
  title: 'Primitives/Card',
  component: Card,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A flexible card container with header, content, and footer slots.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outlined', 'elevated', 'gradient'],
      description: 'Card visual variant',
    },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
      description: 'Internal padding',
    },
    className: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof Card>

export const Default: Story = {
  args: {
    children: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>Card Title</h3>
        <p style={{ margin: 0, color: '#666' }}>This is a basic card with some content.</p>
      </div>
    ),
  },
}

export const WithHeader: Story = {
  args: {
    children: (
      <>
        <div style={{ padding: '1rem', borderBottom: '1px solid #eee', fontWeight: 600 }}>
          Card Header
        </div>
        <div style={{ padding: '1rem' }}>
          <p style={{ margin: 0 }}>Card content goes here.</p>
        </div>
      </>
    ),
  },
}

export const Outlined: Story = {
  args: {
    variant: 'outlined',
    children: (
      <div style={{ padding: '1rem' }}>
        <h4 style={{ margin: '0 0 8px' }}>Outlined Card</h4>
        <p style={{ margin: 0 }}>This card has an outlined border.</p>
      </div>
    ),
  },
}

export const Elevated: Story = {
  args: {
    variant: 'elevated',
    children: (
      <div style={{ padding: '1rem' }}>
        <h4 style={{ margin: '0 0 8px' }}>Elevated Card</h4>
        <p style={{ margin: 0 }}>This card has a shadow for elevation.</p>
      </div>
    ),
  },
}

export const Filled: Story = {
  args: {
    variant: 'gradient',
    children: (
      <div style={{ padding: '1rem' }}>
        <h4 style={{ margin: '0 0 8px', color: '#fff' }}>Filled Card</h4>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.9)' }}>This card has a filled background.</p>
      </div>
    ),
  },
}

export const Interactive: Story = {
  args: {
    hover: true,
    children: (
      <div style={{ padding: '1rem' }}>
        <h4 style={{ margin: '0 0 8px' }}>Interactive Card</h4>
        <p style={{ margin: 0 }}>Hover or focus to see the effect.</p>
      </div>
    ),
  },
}

export const CardGrid: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', width: '100%', maxWidth: '50rem' }}>
      <Card variant="default">
        <div style={{ padding: '1rem' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card 1</h4>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#666' }}>Default variant with some content.</p>
        </div>
      </Card>
      <Card variant="outlined">
        <div style={{ padding: '1rem' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card 2</h4>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#666' }}>Outlined variant with border.</p>
        </div>
      </Card>
      <Card variant="elevated">
        <div style={{ padding: '1rem' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card 3</h4>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#666' }}>Elevated with shadow.</p>
        </div>
      </Card>
    </div>
  ),
}

export const WithFooter: Story = {
  args: {
    children: (
      <>
        <div style={{ padding: '1rem' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card with Footer</h4>
          <p style={{ margin: 0 }}>Content area with actions below.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', padding: '12px 16px', borderTop: '1px solid #eee' }}>
          <button style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #ddd', borderRadius: '0.25rem', cursor: 'pointer' }}>Cancel</button>
          <button style={{ padding: '8px 16px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '0.25rem', cursor: 'pointer' }}>Confirm</button>
        </div>
      </>
    ),
  },
}