import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input } from './Input'

const meta: Meta<typeof Input> = {
  title: 'Primitives/Input',
  component: Input,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A flexible input component with label, error, and hint support.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'search', 'url'],
      description: 'Input type',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Input size',
    },
    disabled: {
      control: 'boolean',
      description: 'Disable the input',
    },
    required: {
      control: 'boolean',
      description: 'Mark as required',
    },
    error: {
      control: 'text',
      description: 'Error message to display',
    },
    hint: {
      control: 'text',
      description: 'Hint text below input',
    },
    label: {
      control: 'text',
      description: 'Label text',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
    },
    value: { control: 'text' },
    onChange: { action: 'changed' },
    onBlur: { action: 'blurred' },
    onFocus: { action: 'focused' },
  },
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: {
    placeholder: 'Enter text...',
    label: 'Text Input',
  },
}

export const WithLabel: Story = {
  args: {
    label: 'Email Address',
    type: 'email',
    placeholder: 'you@example.com',
    value: '',
  },
}

export const WithError: Story = {
  args: {
    label: 'Username',
    placeholder: 'Enter username',
    value: 'invalid@',
    error: 'Username must be alphanumeric',
  },
}

export const WithHint: Story = {
  args: {
    label: 'Password',
    type: 'password',
    placeholder: 'Enter password',
    hint: 'Must be at least 8 characters',
  },
}

export const Disabled: Story = {
  args: {
    label: 'Disabled Input',
    placeholder: 'Cannot edit',
    disabled: true,
    value: 'Pre-filled value',
  },
}

export const Required: Story = {
  args: {
    label: 'Required Field',
    placeholder: 'This is required',
    required: true,
  },
}

export const Small: Story = {
  args: {
    placeholder: 'Small input',
    label: 'Small',
    wrapperClassName: 'max-w-[10rem]',
  },
}

export const Large: Story = {
  args: {
    placeholder: 'Large input',
    label: 'Large',
    wrapperClassName: 'max-w-[20rem]',
  },
}

export const AllTypes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '18.75rem' }}>
      <Input type="text" label="Text" placeholder="Text input" />
      <Input type="email" label="Email" placeholder="Email input" />
      <Input type="password" label="Password" placeholder="Password input" />
      <Input type="number" label="Number" placeholder="Number input" />
      <Input type="search" label="Search" placeholder="Search input" />
      <Input type="url" label="URL" placeholder="URL input" />
    </div>
  ),
}

export const FormExample: Story = {
  render: () => (
    <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '20rem' }}>
      <Input
        label="Full Name"
        placeholder="John Doe"
        required
      />
      <Input
        label="Email"
        type="email"
        placeholder="john@example.com"
        required
      />
      <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        hint="At least 8 characters"
        required
      />
      <Input
        label="Bio"
        placeholder="Tell us about yourself"
        hint="Optional"
      />
      <button type="submit" style={{ padding: '0.625rem', background: '#0066cc', color: 'white', border: 'none', borderRadius: '0.25rem', cursor: 'pointer' }}>
        Submit
      </button>
    </form>
  ),
}