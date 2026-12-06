import{I as s,s as n}from"./iframe-DCn31Kdd.js";import{B as p}from"./Button-BF7VWwM2.js";import"./preload-helper-PPVm8Dsz.js";import"./jsx-runtime-u17CrQMm.js";n();const{fn:u}=__STORYBOOK_MODULE_TEST__,o=s.meta({title:"Example/Button",component:p,parameters:{layout:"centered"},tags:["autodocs"],argTypes:{backgroundColor:{control:"color"}},args:{onClick:u()}}),r=o.story({args:{primary:!0,label:"Button"}}),t=o.story({args:{label:"Button"}}),a=o.story({args:{size:"large",label:"Button"}}),e=o.story({args:{size:"small",label:"Button"}}),g=["Primary","Secondary","Large","Small"];r.input.parameters={...r.input.parameters,docs:{...r.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    primary: true,
    label: 'Button',
  },
})`,...r.input.parameters?.docs?.source}}};t.input.parameters={...t.input.parameters,docs:{...t.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    label: 'Button',
  },
})`,...t.input.parameters?.docs?.source}}};a.input.parameters={...a.input.parameters,docs:{...a.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    size: 'large',
    label: 'Button',
  },
})`,...a.input.parameters?.docs?.source}}};e.input.parameters={...e.input.parameters,docs:{...e.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    size: 'small',
    label: 'Button',
  },
})`,...e.input.parameters?.docs?.source}}};export{a as Large,r as Primary,t as Secondary,e as Small,g as __namedExportsOrder};
