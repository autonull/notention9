import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as W,R as F}from"./iframe-DCn31Kdd.js";import{a as U,c as n}from"./tokens-BrdLREFx.js";import"./preload-helper-PPVm8Dsz.js";const r=W.forwardRef(({label:w,error:t,hint:f,leftIcon:S,rightIcon:v,icon:o,fullWidth:T=!0,className:q="",id:N,touchTarget:L=!1,wrapperClassName:j,...R},D)=>{const P=`input-${Math.random().toString(36).slice(2)}`,p=N||P,I=t?`${p}-error`:void 0,E=f?`${p}-hint`:void 0,l=U.input;let s=S;!s&&o&&(typeof o=="function"?s=F.createElement(o,{className:"w-5 h-5"}):s=o);const a={...R};return delete a.icon,delete a.leftIcon,delete a.rightIcon,delete a.label,delete a.error,delete a.hint,delete a.fullWidth,delete a.touchTarget,delete a.wrapperClassName,e.jsxs("div",{className:n(!j&&T&&"w-full",j),children:[w&&e.jsx("label",{htmlFor:p,className:l.label,children:w}),e.jsxs("div",{className:"relative",children:[s&&e.jsx("div",{className:n(l.iconWrapper,"left-0 pl-3"),children:s}),e.jsx("input",{ref:D,id:p,className:n(l.base,l.padding,s?"pl-9":void 0,v?"pr-9":void 0,t?l.error:void 0,L?"py-3 text-base":void 0,q),"aria-invalid":t?"true":"false","aria-describedby":n(I,E),...a}),v&&e.jsx("div",{className:n(l.iconWrapper,"right-0 pr-3"),children:v})]}),t&&e.jsx("p",{id:I,className:l.errorText,role:"alert",children:t}),f&&!t&&e.jsx("p",{id:E,className:l.hintText,children:f})]})});r.displayName="Input";const B={title:"Primitives/Input",component:r,parameters:{layout:"centered",docs:{description:{component:"A flexible input component with label, error, and hint support."}}},tags:["autodocs"],argTypes:{type:{control:"select",options:["text","email","password","number","search","url"],description:"Input type"},size:{control:"select",options:["sm","md","lg"],description:"Input size"},disabled:{control:"boolean",description:"Disable the input"},required:{control:"boolean",description:"Mark as required"},error:{control:"text",description:"Error message to display"},hint:{control:"text",description:"Hint text below input"},label:{control:"text",description:"Label text"},placeholder:{control:"text",description:"Placeholder text"},value:{control:"text"},onChange:{action:"changed"},onBlur:{action:"blurred"},onFocus:{action:"focused"}}},i={args:{placeholder:"Enter text...",label:"Text Input"}},d={args:{label:"Email Address",type:"email",placeholder:"you@example.com",value:""}},c={args:{label:"Username",placeholder:"Enter username",value:"invalid@",error:"Username must be alphanumeric"}},u={args:{label:"Password",type:"password",placeholder:"Enter password",hint:"Must be at least 8 characters"}},m={args:{label:"Disabled Input",placeholder:"Cannot edit",disabled:!0,value:"Pre-filled value"}},h={args:{label:"Required Field",placeholder:"This is required",required:!0}},b={args:{size:"sm",placeholder:"Small input",label:"Small"}},x={args:{size:"lg",placeholder:"Large input",label:"Large"}},g={render:()=>e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"16px",width:"300px"},children:[e.jsx(r,{type:"text",label:"Text",placeholder:"Text input"}),e.jsx(r,{type:"email",label:"Email",placeholder:"Email input"}),e.jsx(r,{type:"password",label:"Password",placeholder:"Password input"}),e.jsx(r,{type:"number",label:"Number",placeholder:"Number input"}),e.jsx(r,{type:"search",label:"Search",placeholder:"Search input"}),e.jsx(r,{type:"url",label:"URL",placeholder:"URL input"})]})},y={render:()=>e.jsxs("form",{style:{display:"flex",flexDirection:"column",gap:"16px",width:"320px"},children:[e.jsx(r,{label:"Full Name",placeholder:"John Doe",required:!0}),e.jsx(r,{label:"Email",type:"email",placeholder:"john@example.com",required:!0}),e.jsx(r,{label:"Password",type:"password",placeholder:"••••••••",hint:"At least 8 characters",required:!0}),e.jsx(r,{label:"Bio",placeholder:"Tell us about yourself",hint:"Optional"}),e.jsx("button",{type:"submit",style:{padding:"10px",background:"#0066cc",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"},children:"Submit"})]})},C=["Default","WithLabel","WithError","WithHint","Disabled","Required","Small","Large","AllTypes","FormExample"];i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Enter text...',
    label: 'Text Input',
  },
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Email Address',
    type: 'email',
    placeholder: 'you@example.com',
    value: '',
  },
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Username',
    placeholder: 'Enter username',
    value: 'invalid@',
    error: 'Username must be alphanumeric',
  },
}`,...c.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Password',
    type: 'password',
    placeholder: 'Enter password',
    hint: 'Must be at least 8 characters',
  },
}`,...u.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Disabled Input',
    placeholder: 'Cannot edit',
    disabled: true,
    value: 'Pre-filled value',
  },
}`,...m.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Required Field',
    placeholder: 'This is required',
    required: true,
  },
}`,...h.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm',
    placeholder: 'Small input',
    label: 'Small',
  },
}`,...b.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'lg',
    placeholder: 'Large input',
    label: 'Large',
  },
}`,...x.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '300px' }}>
      <Input type="text" label="Text" placeholder="Text input" />
      <Input type="email" label="Email" placeholder="Email input" />
      <Input type="password" label="Password" placeholder="Password input" />
      <Input type="number" label="Number" placeholder="Number input" />
      <Input type="search" label="Search" placeholder="Search input" />
      <Input type="url" label="URL" placeholder="URL input" />
    </div>
  ),
}`,...g.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => (
    <form style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '320px' }}>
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
      <button type="submit" style={{ padding: '10px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
        Submit
      </button>
    </form>
  ),
}`,...y.parameters?.docs?.source}}};export{g as AllTypes,i as Default,m as Disabled,y as FormExample,x as Large,h as Required,b as Small,c as WithError,u as WithHint,d as WithLabel,C as __namedExportsOrder,B as default};
