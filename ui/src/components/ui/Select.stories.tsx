import type { Meta, StoryObj } from '@storybook/react'
import { Select } from './Select'

const meta: Meta<typeof Select> = {
  title: 'Primitives/Select',
  component: Select,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A select dropdown component with search, groups, and custom rendering.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    options: { control: 'object' },
    placeholder: { control: 'text' },
    label: { control: 'text' },
    error: { control: 'text' },
    hint: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    multiple: { control: 'boolean' },
    searchable: { control: 'boolean' },
    clearable: { control: 'boolean' },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    onChange: { action: 'changed' },
    onBlur: { action: 'blurred' },
    onFocus: { action: 'focused' },
  },
}

export default meta
type Story = StoryObj<typeof Select>

const defaultOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
  { value: 'option4', label: 'Option 4' },
  { value: 'option5', label: 'Option 5' },
]

const groupedOptions = [
  { label: 'Fruits', options: [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'orange', label: 'Orange' },
  ]},
  { label: 'Vegetables', options: [
    { value: 'carrot', label: 'Carrot' },
    { value: 'broccoli', label: 'Broccoli' },
    { value: 'spinach', label: 'Spinach' },
  ]},
  { label: 'Grains', options: [
    { value: 'rice', label: 'Rice' },
    { value: 'wheat', label: 'Wheat' },
  ]},
]

export const Default: Story = {
  args: {
    options: defaultOptions,
    placeholder: 'Select an option...',
  },
}

export const WithLabel: Story = {
  args: {
    label: 'Choose an option',
    options: defaultOptions,
    placeholder: 'Select...',
  },
}

export const WithValue: Story = {
  args: {
    options: defaultOptions,
    value: 'option2',
    placeholder: 'Select...',
  },
}

export const WithError: Story = {
  args: {
    label: 'Category',
    options: defaultOptions,
    placeholder: 'Select category',
    error: 'Please select a valid category',
    value: '',
  },
}

export const WithHint: Story = {
  args: {
    label: 'Priority',
    options: [
      { value: 'low', label: 'Low Priority' },
      { value: 'medium', label: 'Medium Priority' },
      { value: 'high', label: 'High Priority' },
      { value: 'urgent', label: 'Urgent' },
    ],
    placeholder: 'Select priority',
    hint: 'High priority items are processed first',
  },
}

export const Disabled: Story = {
  args: {
    options: defaultOptions,
    placeholder: 'Disabled select',
    disabled: true,
  },
}

export const Required: Story = {
  args: {
    label: 'Required Field',
    options: defaultOptions,
    placeholder: 'This field is required',
    required: true,
  },
}

export const Multiple: Story = {
  args: {
    label: 'Select multiple',
    options: defaultOptions,
    placeholder: 'Choose options...',
    multiple: true,
  },
}

export const Searchable: Story = {
  args: {
    label: 'Searchable select',
    options: Array.from({ length: 20 }, (_, i) => ({
      value: `option${i + 1}`,
      label: `Option ${i + 1}`,
    })),
    placeholder: 'Type to search...',
    searchable: true,
  },
}

export const Clearable: Story = {
  args: {
    label: 'With clear button',
    options: defaultOptions,
    placeholder: 'Select and clear',
    value: 'option1',
    clearable: true,
  },
}

export const Grouped: Story = {
  args: {
    label: 'Grouped options',
    options: groupedOptions,
    placeholder: 'Select from groups',
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
    options: defaultOptions,
    placeholder: 'Small select',
  },
}

export const Large: Story = {
  args: {
    size: 'lg',
    options: defaultOptions,
    placeholder: 'Large select',
  },
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '300px' }}>
      <Select size="sm" options={defaultOptions} placeholder="Small" />
      <Select size="md" options={defaultOptions} placeholder="Medium" />
      <Select size="lg" options={defaultOptions} placeholder="Large" />
    </div>
  ),
}

export const WithGroupsAndSearch: Story = {
  args: {
    label: 'Country',
    options: [
      { label: 'North America', options: [
        { value: 'us', label: 'United States' },
        { value: 'ca', label: 'Canada' },
        { value: 'mx', label: 'Mexico' },
      ]},
      { label: 'Europe', options: [
        { value: 'de', label: 'Germany' },
        { value: 'fr', label: 'France' },
        { value: 'it', label: 'Italy' },
        { value: 'es', label: 'Spain' },
      ]},
      { label: 'Asia', options: [
        { value: 'jp', label: 'Japan' },
        { value: 'cn', label: 'China' },
        { value: 'in', label: 'India' },
      ]},
    ],
    placeholder: 'Select country...',
    searchable: true,
  },
}

export const FormExample: Story = {
  render: () => (
    <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '320px' }}>
      <Select
        label="Department"
        placeholder="Select department"
        required
        options={[
          { value: 'eng', label: 'Engineering' },
          { value: 'design', label: 'Design' },
          { value: 'product', label: 'Product' },
          { value: 'marketing', label: 'Marketing' },
        ]}
      />
      <Select
        label="Role"
        placeholder="Select role"
        required
        options={[
          { value: 'junior', label: 'Junior' },
          { value: 'mid', label: 'Mid-level' },
          { value: 'senior', label: 'Senior' },
          { value: 'lead', label: 'Lead' },
        ]}
      />
      <Select
        label="Skills (multiple)"
        placeholder="Select skills"
        multiple
        searchable
        options={[
          { value: 'react', label: 'React' },
          { value: 'typescript', label: 'TypeScript' },
          { value: 'node', label: 'Node.js' },
          { value: 'python', label: 'Python' },
          { value: 'go', label: 'Go' },
          { value: 'rust', label: 'Rust' },
        ]}
      />
      <button type="submit" style={{ padding: '10px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        Submit Application
      </button>
    </form>
  ),
}