import type { Meta, StoryObj } from '@storybook/react-vite'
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
    label: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    multiple: { control: 'boolean' },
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
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'orange', label: 'Orange' },
  { value: 'carrot', label: 'Carrot' },
  { value: 'broccoli', label: 'Broccoli' },
  { value: 'spinach', label: 'Spinach' },
  { value: 'rice', label: 'Rice' },
  { value: 'wheat', label: 'Wheat' },
]

export const Default: Story = {
  args: {
    options: defaultOptions,
  },
}

export const WithLabel: Story = {
  args: {
    label: 'Choose an option',
    options: defaultOptions,
  },
}

export const WithValue: Story = {
  args: {
    options: defaultOptions,
    value: 'option2',
  },
}

export const WithError: Story = {
  args: {
    label: 'Category',
    options: defaultOptions,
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
  },
}

export const Disabled: Story = {
  args: {
    options: defaultOptions,
    disabled: true,
  },
}

export const Required: Story = {
  args: {
    label: 'Required Field',
    options: defaultOptions,
    required: true,
  },
}

export const Multiple: Story = {
  args: {
    label: 'Select multiple',
    options: defaultOptions,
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
  },
}

export const Clearable: Story = {
  args: {
    label: 'With clear button',
    options: defaultOptions,
    value: 'option1',
  },
}

export const Grouped: Story = {
  args: {
    label: 'Grouped options',
    options: groupedOptions,
  },
}

export const Small: Story = {
  args: {
    label: 'Small select',
    options: defaultOptions,
  },
}

export const Large: Story = {
  args: {
    label: 'Large select',
    options: defaultOptions,
  },
}

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '18.75rem' }}>
      <Select label="Small" options={defaultOptions} />
      <Select label="Medium" options={defaultOptions} />
      <Select label="Large" options={defaultOptions} />
    </div>
  ),
}

export const WithGroupsAndSearch: Story = {
  args: {
    label: 'Country',
    options: [
      { value: 'us', label: 'United States' },
      { value: 'ca', label: 'Canada' },
      { value: 'mx', label: 'Mexico' },
      { value: 'de', label: 'Germany' },
      { value: 'fr', label: 'France' },
      { value: 'it', label: 'Italy' },
      { value: 'es', label: 'Spain' },
      { value: 'jp', label: 'Japan' },
      { value: 'cn', label: 'China' },
      { value: 'in', label: 'India' },
    ],
  },
}

export const FormExample: Story = {
  render: () => (
    <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '20rem' }}>
      <Select
        label="Department"
       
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
       
        multiple
        options={[
          { value: 'react', label: 'React' },
          { value: 'typescript', label: 'TypeScript' },
          { value: 'node', label: 'Node.js' },
          { value: 'python', label: 'Python' },
          { value: 'go', label: 'Go' },
          { value: 'rust', label: 'Rust' },
        ]}
      />
      <button type="submit" style={{ padding: '0.625rem', background: '#0066cc', color: 'white', border: 'none', borderRadius: '0.25rem', cursor: 'pointer' }}>
        Submit Application
      </button>
    </form>
  ),
}