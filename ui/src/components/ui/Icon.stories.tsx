import type { Meta, StoryObj } from '@storybook/react-vite'
import * as Icons from './icons'

const iconComponents = Object.entries(Icons).filter(([key, value]) => 
  typeof value === 'function' && key.endsWith('Icon')
)

const meta: Meta = {
  title: 'Primitives/Icon',
  component: Icons.HomeIcon,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Icon components using inline SVGs from the icon registry. Each icon is a separate React component.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    name: {
      control: 'select',
      options: iconComponents.map(([key]) => key),
      description: 'Icon name from registry',
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Icon size',
    },
    color: { control: 'color', description: 'Icon color (overrides currentColor)' },
  },
}

export default meta
type Story = StoryObj<typeof Icons.HomeIcon>

const iconNames = iconComponents.map(([key]) => key).sort()

const IconWrapper = ({ name, ...props }: { name: string; [key: string]: unknown }) => {
  const Component = Icons[name as keyof typeof Icons]
  if (!Component) return null
  return <Component {...props} />
}

export const Default: Story = {
  render: () => <IconWrapper name="HomeIcon" size="md" />,
}

export const AllIcons: Story = {
  render: () => (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', 
      gap: '1rem',
      maxWidth: '50rem'
    }}>
      {iconNames.map(name => (
        <div key={name} style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: '0.5rem',
          padding: '0.75rem',
          border: '1px solid #eee',
          borderRadius: '0.5rem'
        }}>
          <IconWrapper name={name} size="lg" />
          <span style={{ fontSize: '0.6875rem', textAlign: 'center', wordBreak: 'break-word' }}>{name.replace('Icon', '')}</span>
        </div>
      ))}
    </div>
  ),
}

export const CommonIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
      <IconWrapper name="HomeIcon" size="xl" />
      <IconWrapper name="UserIcon" size="xl" />
      <IconWrapper name="SettingsIcon" size="xl" />
      <IconWrapper name="SearchIcon" size="xl" />
      <IconWrapper name="MenuIcon" size="xl" />
      <IconWrapper name="CloseIcon" size="xl" />
      <IconWrapper name="PlusIcon" size="xl" />
      <IconWrapper name="MinusIcon" size="xl" />
      <IconWrapper name="CheckIcon" size="xl" />
      <IconWrapper name="XIcon" size="xl" />
      <IconWrapper name="ArrowLeftIcon" size="xl" />
      <IconWrapper name="ArrowRightIcon" size="xl" />
      <IconWrapper name="ArrowUpIcon" size="xl" />
      <IconWrapper name="ArrowDownIcon" size="xl" />
    </div>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <IconWrapper name="HomeIcon" size="xs" />
      <IconWrapper name="HomeIcon" size="sm" />
      <IconWrapper name="HomeIcon" size="md" />
      <IconWrapper name="HomeIcon" size="lg" />
      <IconWrapper name="HomeIcon" size="xl" />
    </div>
  ),
}

export const WithColors: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <IconWrapper name="HomeIcon" size="xl" color="#0066cc" />
      <IconWrapper name="UserIcon" size="xl" color="#28a745" />
      <IconWrapper name="SettingsIcon" size="xl" color="#dc3545" />
      <IconWrapper name="WarningIcon" size="xl" color="#ffc107" />
      <IconWrapper name="InfoIcon" size="xl" color="#17a2b8" />
      <IconWrapper name="CheckIcon" size="xl" color="#28a745" />
    </div>
  ),
}

export const InteractiveIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
      {['HomeIcon', 'UserIcon', 'SettingsIcon', 'SearchIcon', 'BellIcon', 'MailIcon', 'HeartIcon', 'StarIcon'].map(name => (
        <button
          key={name}
          style={{
            padding: '0.75rem',
            border: '1px solid #ddd',
            borderRadius: '0.5rem',
            background: 'white',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#f5f5f5'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
        >
          <IconWrapper name={name} size="lg" />
        </button>
      ))}
    </div>
  ),
}

export const NavigationIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      {[
        { name: 'HomeIcon', label: 'Home' },
        { name: 'CompassIcon', label: 'Explore' },
        { name: 'MessageSquareIcon', label: 'Messages' },
        { name: 'BellIcon', label: 'Notifications' },
        { name: 'BookmarkIcon', label: 'Saved' },
        { name: 'UserIcon', label: 'Profile' },
        { name: 'SettingsIcon', label: 'Settings' },
        { name: 'LogOutIcon', label: 'Logout' },
      ].map(item => (
        <div key={item.name} style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: '0.25rem',
          padding: '0.75rem',
          border: '1px solid #eee',
          borderRadius: '0.5rem',
          minWidth: '5rem'
        }}>
          <IconWrapper name={item.name} size="lg" />
          <span style={{ fontSize: '0.75rem', textAlign: 'center' }}>{item.label}</span>
        </div>
      ))}
    </div>
  ),
}

export const EditorIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
      {[
        'BoldIcon', 'ItalicIcon', 'UnderlineIcon', 'StrikethroughIcon',
        'CodeIcon', 'CodeBlockIcon', 'QuoteIcon', 'Heading1Icon', 'Heading2Icon', 'Heading3Icon',
        'ListOrderedIcon', 'ListUnorderedIcon', 'ListTodoIcon',
        'LinkIcon', 'ImageIcon', 'TableIcon', 'DividerIcon',
        'UndoIcon', 'RedoIcon',
        'AlignLeftIcon', 'AlignCenterIcon', 'AlignRightIcon', 'AlignJustifyIcon',
        'IndentIcon', 'OutdentIcon',
      ].map(name => (
        <button
          key={name}
          style={{
            padding: '0.5rem',
            border: '1px solid transparent',
            borderRadius: '0.25rem',
            background: 'transparent',
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f0f0'; e.currentTarget.style.borderColor = '#ddd'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
        >
          <IconWrapper name={name} size="md" />
        </button>
      ))}
    </div>
  ),
}

export const AllIconsGrid: Story = {
  render: () => (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', 
      gap: '1rem',
      maxWidth: '50rem'
    }}>
      {iconNames.map(name => (
        <div key={name} style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: '0.5rem',
          padding: '0.75rem',
          border: '1px solid #eee',
          borderRadius: '0.5rem'
        }}>
          <IconWrapper name={name} size="lg" />
          <span style={{ fontSize: '0.6875rem', textAlign: 'center', wordBreak: 'break-word' }}>{name.replace('Icon', '')}</span>
        </div>
      ))}
    </div>
  ),
}