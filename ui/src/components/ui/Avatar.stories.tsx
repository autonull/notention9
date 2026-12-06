import type { Meta, StoryObj } from '@storybook/react'
import { Avatar } from './Avatar'

const meta: Meta<typeof Avatar> = {
  title: 'Primitives/Avatar',
  component: Avatar,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Avatar component for displaying user/profile images with fallback initials.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Avatar size',
    },
    shape: {
      control: 'select',
      options: ['circle', 'square', 'rounded'],
      description: 'Avatar shape',
    },
    src: { control: 'text', description: 'Image URL' },
    alt: { control: 'text', description: 'Alt text for image' },
    name: { control: 'text', description: 'User name for fallback initials' },
    status: {
      control: 'select',
      options: ['online', 'offline', 'busy', 'away', undefined],
      description: 'Online status indicator',
    },
    statusPosition: {
      control: 'select',
      options: ['bottom-right', 'bottom-left', 'top-right', 'top-left'],
      description: 'Position of status indicator',
    },
    border: { control: 'boolean', description: 'Show border around avatar' },
  },
}

export default meta
type Story = StoryObj<typeof Avatar>

export const Default: Story = {
  args: {
    name: 'John Doe',
    size: 'md',
  },
}

export const WithImage: Story = {
  args: {
    src: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    alt: 'John Doe',
    name: 'John Doe',
    size: 'md',
  },
}

export const Small: Story = {
  args: {
    name: 'JD',
    size: 'sm',
  },
}

export const Large: Story = {
  args: {
    name: 'Jane Smith',
    size: 'lg',
  },
}

export const ExtraLarge: Story = {
  args: {
    name: 'Alex Johnson',
    size: 'xl',
  },
}

export const ExtraSmall: Story = {
  args: {
    name: 'A',
    size: 'xs',
  },
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <Avatar name="XS" size="xs" />
      <Avatar name="SM" size="sm" />
      <Avatar name="MD" size="md" />
      <Avatar name="LG" size="lg" />
      <Avatar name="XL" size="xl" />
    </div>
  ),
}

export const Square: Story = {
  args: {
    name: 'Square',
    shape: 'square',
    size: 'md',
  },
}

export const Rounded: Story = {
  args: {
    name: 'Rounded',
    shape: 'rounded',
    size: 'md',
  },
}

export const WithStatusOnline: Story = {
  args: {
    name: 'Online User',
    status: 'online',
    size: 'md',
  },
}

export const WithStatusOffline: Story = {
  args: {
    name: 'Offline User',
    status: 'offline',
    size: 'md',
  },
}

export const WithStatusBusy: Story = {
  args: {
    name: 'Busy User',
    status: 'busy',
    size: 'md',
  },
}

export const WithStatusAway: Story = {
  args: {
    name: 'Away User',
    status: 'away',
    size: 'md',
  },
}

export const StatusPositions: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
      <Avatar name="BR" status="online" statusPosition="bottom-right" size="lg" />
      <Avatar name="BL" status="online" statusPosition="bottom-left" size="lg" />
      <Avatar name="TR" status="online" statusPosition="top-right" size="lg" />
      <Avatar name="TL" status="online" statusPosition="top-left" size="lg" />
    </div>
  ),
}

export const WithBorder: Story = {
  args: {
    name: 'Bordered',
    border: true,
    size: 'md',
  },
}

export const LongName: Story = {
  args: {
    name: 'Alexander Hamilton',
    size: 'md',
  },
}

export const SingleName: Story = {
  args: {
    name: 'Cher',
    size: 'md',
  },
}

export const SpecialCharacters: Story = {
  args: {
    name: 'José María',
    size: 'md',
  },
}

export const UserList: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '300px' }}>
      {[
        { name: 'Alice Cooper', status: 'online' as const },
        { name: 'Bob Dylan', status: 'offline' as const },
        { name: 'Carol King', status: 'busy' as const },
        { name: 'David Bowie', status: 'away' as const },
        { name: 'Eve Cassidy', status: 'online' as const },
      ].map((user, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', borderRadius: '8px', background: '#f5f5f5' }}>
          <Avatar name={user.name} status={user.status} size="md" />
          <div>
            <div style={{ fontWeight: 500 }}>{user.name}</div>
            <div style={{ fontSize: '12px', color: '#666', textTransform: 'capitalize' }}>{user.status}</div>
          </div>
        </div>
      ))}
    </div>
  ),
}