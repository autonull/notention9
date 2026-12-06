import{j as r}from"./jsx-runtime-u17CrQMm.js";import{B as e}from"./Button-DsYLGwi-.js";import"./iframe-DCn31Kdd.js";import"./preload-helper-PPVm8Dsz.js";import"./tokens-BrdLREFx.js";const x={title:"Primitives/Button",component:e,parameters:{layout:"centered",docs:{description:{component:"A versatile button component with multiple variants and sizes."}}},tags:["autodocs"],argTypes:{variant:{control:"select",options:["primary","secondary","ghost","danger","link"],description:"Visual style variant"},size:{control:"select",options:["sm","md","lg"],description:"Button size"},disabled:{control:"boolean",description:"Disable the button"},loading:{control:"boolean",description:"Show loading spinner"},fullWidth:{control:"boolean",description:"Make button full width"},onClick:{action:"clicked"}}},n={args:{children:"Primary Button",variant:"primary"}},a={args:{children:"Secondary Button",variant:"secondary"}},t={args:{children:"Ghost Button",variant:"ghost"}},s={args:{children:"Danger Button",variant:"danger"}},o={args:{children:"Link Button",variant:"link"}},i={args:{children:"Small Button",size:"sm"}},c={args:{children:"Large Button",size:"lg"}},d={args:{children:"Disabled Button",disabled:!0}},l={args:{children:"Loading...",loading:!0}},u={args:{children:"Full Width Button",fullWidth:!0},decorators:[g=>r.jsx("div",{style:{width:"300px"},children:r.jsx(g,{})})]},p={render:()=>r.jsxs("div",{style:{display:"flex",gap:"12px",flexWrap:"wrap"},children:[r.jsx(e,{variant:"primary",children:"Primary"}),r.jsx(e,{variant:"secondary",children:"Secondary"}),r.jsx(e,{variant:"ghost",children:"Ghost"}),r.jsx(e,{variant:"danger",children:"Danger"}),r.jsx(e,{variant:"link",children:"Link"})]})},m={render:()=>r.jsxs("div",{style:{display:"flex",gap:"12px",alignItems:"center"},children:[r.jsx(e,{size:"sm",children:"Small"}),r.jsx(e,{size:"md",children:"Medium"}),r.jsx(e,{size:"lg",children:"Large"})]})},L=["Primary","Secondary","Ghost","Danger","Link","Small","Large","Disabled","Loading","FullWidth","AllVariants","AllSizes"];n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Primary Button',
    variant: 'primary',
  },
}`,...n.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Secondary Button',
    variant: 'secondary',
  },
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Ghost Button',
    variant: 'ghost',
  },
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Danger Button',
    variant: 'danger',
  },
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Link Button',
    variant: 'link',
  },
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Small Button',
    size: 'sm',
  },
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Large Button',
    size: 'lg',
  },
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Disabled Button',
    disabled: true,
  },
}`,...d.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Loading...',
    loading: true,
  },
}`,...l.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    children: 'Full Width Button',
    fullWidth: true,
  },
  decorators: [
    (Story) => (
      <div style={{ width: '300px' }}>
        <Story />
      </div>
    ),
  ],
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
}`,...p.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
}`,...m.parameters?.docs?.source}}};export{m as AllSizes,p as AllVariants,s as Danger,d as Disabled,u as FullWidth,t as Ghost,c as Large,o as Link,l as Loading,n as Primary,a as Secondary,i as Small,L as __namedExportsOrder,x as default};
