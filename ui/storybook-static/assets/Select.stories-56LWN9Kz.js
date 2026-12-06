import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as A}from"./iframe-DCn31Kdd.js";import{a as D,c as C}from"./tokens-BrdLREFx.js";import"./preload-helper-PPVm8Dsz.js";const a=A.forwardRef(({label:f,error:o,options:k,children:w,className:W="",leftIcon:j,...P},R)=>{const r=D.input;return e.jsxs("div",{className:W,children:[f&&e.jsx("label",{className:r.label,children:f}),e.jsxs("div",{className:"relative",children:[j&&e.jsx("div",{className:C(r.iconWrapper,"left-0 pl-3"),children:j}),e.jsx("select",{ref:R,className:C(r.base,r.padding,"appearance-none",j?"pl-10":"px-3","pr-10",o&&r.error),...P,children:k?k.map(O=>e.jsx("option",{value:O.value,children:O.label},O.value)):w}),e.jsx("div",{className:C(r.iconWrapper,"right-0 pr-3"),children:e.jsx("svg",{className:"w-4 h-4",fill:"none",stroke:"currentColor",viewBox:"0 0 24 24",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M19 9l-7 7-7-7"})})})]}),o&&e.jsx("p",{className:r.errorText,children:o})]})});a.displayName="Select";const E={title:"Primitives/Select",component:a,parameters:{layout:"centered",docs:{description:{component:"A select dropdown component with search, groups, and custom rendering."}}},tags:["autodocs"],argTypes:{options:{control:"object"},placeholder:{control:"text"},label:{control:"text"},error:{control:"text"},hint:{control:"text"},disabled:{control:"boolean"},required:{control:"boolean"},multiple:{control:"boolean"},searchable:{control:"boolean"},clearable:{control:"boolean"},size:{control:"select",options:["sm","md","lg"]},onChange:{action:"changed"},onBlur:{action:"blurred"},onFocus:{action:"focused"}}},l=[{value:"option1",label:"Option 1"},{value:"option2",label:"Option 2"},{value:"option3",label:"Option 3"},{value:"option4",label:"Option 4"},{value:"option5",label:"Option 5"}],L=[{label:"Fruits",options:[{value:"apple",label:"Apple"},{value:"banana",label:"Banana"},{value:"orange",label:"Orange"}]},{label:"Vegetables",options:[{value:"carrot",label:"Carrot"},{value:"broccoli",label:"Broccoli"},{value:"spinach",label:"Spinach"}]},{label:"Grains",options:[{value:"rice",label:"Rice"},{value:"wheat",label:"Wheat"}]}],n={args:{options:l,placeholder:"Select an option..."}},t={args:{label:"Choose an option",options:l,placeholder:"Select..."}},s={args:{options:l,value:"option2",placeholder:"Select..."}},i={args:{label:"Category",options:l,placeholder:"Select category",error:"Please select a valid category",value:""}},c={args:{label:"Priority",options:[{value:"low",label:"Low Priority"},{value:"medium",label:"Medium Priority"},{value:"high",label:"High Priority"},{value:"urgent",label:"Urgent"}],placeholder:"Select priority",hint:"High priority items are processed first"}},p={args:{options:l,placeholder:"Disabled select",disabled:!0}},u={args:{label:"Required Field",options:l,placeholder:"This field is required",required:!0}},d={args:{label:"Select multiple",options:l,placeholder:"Choose options...",multiple:!0}},b={args:{label:"Searchable select",options:Array.from({length:20},(f,o)=>({value:`option${o+1}`,label:`Option ${o+1}`})),placeholder:"Type to search...",searchable:!0}},m={args:{label:"With clear button",options:l,placeholder:"Select and clear",value:"option1",clearable:!0}},h={args:{label:"Grouped options",options:L,placeholder:"Select from groups"}},g={args:{size:"sm",options:l,placeholder:"Small select"}},v={args:{size:"lg",options:l,placeholder:"Large select"}},S={render:()=>e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"16px",width:"300px"},children:[e.jsx(a,{size:"sm",options:l,placeholder:"Small"}),e.jsx(a,{size:"md",options:l,placeholder:"Medium"}),e.jsx(a,{size:"lg",options:l,placeholder:"Large"})]})},x={args:{label:"Country",options:[{label:"North America",options:[{value:"us",label:"United States"},{value:"ca",label:"Canada"},{value:"mx",label:"Mexico"}]},{label:"Europe",options:[{value:"de",label:"Germany"},{value:"fr",label:"France"},{value:"it",label:"Italy"},{value:"es",label:"Spain"}]},{label:"Asia",options:[{value:"jp",label:"Japan"},{value:"cn",label:"China"},{value:"in",label:"India"}]}],placeholder:"Select country...",searchable:!0}},y={render:()=>e.jsxs("form",{style:{display:"flex",flexDirection:"column",gap:"16px",width:"320px"},children:[e.jsx(a,{label:"Department",placeholder:"Select department",required:!0,options:[{value:"eng",label:"Engineering"},{value:"design",label:"Design"},{value:"product",label:"Product"},{value:"marketing",label:"Marketing"}]}),e.jsx(a,{label:"Role",placeholder:"Select role",required:!0,options:[{value:"junior",label:"Junior"},{value:"mid",label:"Mid-level"},{value:"senior",label:"Senior"},{value:"lead",label:"Lead"}]}),e.jsx(a,{label:"Skills (multiple)",placeholder:"Select skills",multiple:!0,searchable:!0,options:[{value:"react",label:"React"},{value:"typescript",label:"TypeScript"},{value:"node",label:"Node.js"},{value:"python",label:"Python"},{value:"go",label:"Go"},{value:"rust",label:"Rust"}]}),e.jsx("button",{type:"submit",style:{padding:"10px",background:"#0066cc",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"},children:"Submit Application"})]})},G=["Default","WithLabel","WithValue","WithError","WithHint","Disabled","Required","Multiple","Searchable","Clearable","Grouped","Small","Large","AllSizes","WithGroupsAndSearch","FormExample"];n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    options: defaultOptions,
    placeholder: 'Select an option...',
  },
}`,...n.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Choose an option',
    options: defaultOptions,
    placeholder: 'Select...',
  },
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    options: defaultOptions,
    value: 'option2',
    placeholder: 'Select...',
  },
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Category',
    options: defaultOptions,
    placeholder: 'Select category',
    error: 'Please select a valid category',
    value: '',
  },
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
}`,...c.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    options: defaultOptions,
    placeholder: 'Disabled select',
    disabled: true,
  },
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Required Field',
    options: defaultOptions,
    placeholder: 'This field is required',
    required: true,
  },
}`,...u.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Select multiple',
    options: defaultOptions,
    placeholder: 'Choose options...',
    multiple: true,
  },
}`,...d.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Searchable select',
    options: Array.from({ length: 20 }, (_, i) => ({
      value: \`option\${i + 1}\`,
      label: \`Option \${i + 1}\`,
    })),
    placeholder: 'Type to search...',
    searchable: true,
  },
}`,...b.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'With clear button',
    options: defaultOptions,
    placeholder: 'Select and clear',
    value: 'option1',
    clearable: true,
  },
}`,...m.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Grouped options',
    options: groupedOptions,
    placeholder: 'Select from groups',
  },
}`,...h.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm',
    options: defaultOptions,
    placeholder: 'Small select',
  },
}`,...g.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'lg',
    options: defaultOptions,
    placeholder: 'Large select',
  },
}`,...v.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '300px' }}>
      <Select size="sm" options={defaultOptions} placeholder="Small" />
      <Select size="md" options={defaultOptions} placeholder="Medium" />
      <Select size="lg" options={defaultOptions} placeholder="Large" />
    </div>
  ),
}`,...S.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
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
}`,...x.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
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
}`,...y.parameters?.docs?.source}}};export{S as AllSizes,m as Clearable,n as Default,p as Disabled,y as FormExample,h as Grouped,v as Large,d as Multiple,u as Required,b as Searchable,g as Small,i as WithError,x as WithGroupsAndSearch,c as WithHint,t as WithLabel,s as WithValue,G as __namedExportsOrder,E as default};
