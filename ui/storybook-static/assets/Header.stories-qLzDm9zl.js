import{I as a,s}from"./iframe-DCn31Kdd.js";import{H as n}from"./Header-DUwfb4Qt.js";import"./preload-helper-PPVm8Dsz.js";import"./jsx-runtime-u17CrQMm.js";import"./Button-BF7VWwM2.js";s();const{fn:o}=__STORYBOOK_MODULE_TEST__,t=a.meta({title:"Example/Header",component:n,tags:["autodocs"],parameters:{layout:"fullscreen"},args:{onLogin:o(),onLogout:o(),onCreateAccount:o()}}),e=t.story({args:{user:{name:"Jane Doe"}}}),r=t.story(),g=["LoggedIn","LoggedOut"];e.input.parameters={...e.input.parameters,docs:{...e.input.parameters?.docs,source:{originalSource:`meta.story({
  args: {
    user: {
      name: 'Jane Doe',
    },
  },
})`,...e.input.parameters?.docs?.source}}};r.input.parameters={...r.input.parameters,docs:{...r.input.parameters?.docs,source:{originalSource:"meta.story()",...r.input.parameters?.docs?.source}}};export{e as LoggedIn,r as LoggedOut,g as __namedExportsOrder};
