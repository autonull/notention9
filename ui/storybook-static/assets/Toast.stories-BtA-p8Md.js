import{j as e}from"./jsx-runtime-u17CrQMm.js";import{R as A,r as u}from"./iframe-DCn31Kdd.js";import{c as f,a as W}from"./tokens-BrdLREFx.js";import{B as O}from"./Button-DsYLGwi-.js";import"./preload-helper-PPVm8Dsz.js";const E={neutral:{text:"text-[var(--app-muted)]",surface:"bg-[var(--app-raised)]",border:"border-[var(--app-line)]",dot:"bg-[var(--app-faint)]",bar:"bg-[var(--app-muted)]"},accent:{text:"text-[var(--app-accent-text)]",surface:"bg-[var(--app-accent-soft)]",border:"border-[var(--app-accent-line)]",dot:"bg-[var(--app-accent)]",bar:"bg-[var(--app-accent)]"},success:{text:"text-emerald-300",surface:"bg-emerald-500/10",border:"border-emerald-500/25",dot:"bg-emerald-400",bar:"bg-emerald-500"},warning:{text:"text-amber-300",surface:"bg-amber-500/10",border:"border-amber-500/25",dot:"bg-amber-400",bar:"bg-amber-500"},danger:{text:"text-red-300",surface:"bg-red-500/10",border:"border-red-500/25",dot:"bg-red-400",bar:"bg-red-500"}};function s({id:o,message:m,type:n="info",duration:r=4e3,onClose:l,action:t,actions:p,persistent:a=!1,title:g}){const[c,h]=A.useState(!1),[D,I]=A.useState(100);A.useEffect(()=>{if(a)return;const L=Date.now()+r,M=()=>{const F=Date.now(),N=Math.max(0,L-F),H=N/r*100;I(H),N>0&&!c?requestAnimationFrame(M):N<=0&&l(o)},U=setTimeout(()=>{c||l(o)},r);return c||requestAnimationFrame(M),()=>clearTimeout(U)},[o,r,l,a,c]);const R=W.toast,d=W.button,B={info:"accent",success:"success",warning:"warning",error:"danger"}[n],z={info:e.jsx("svg",{className:"w-5 h-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"})}),success:e.jsx("svg",{className:"w-5 h-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"})}),warning:e.jsx("svg",{className:"w-5 h-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"})}),error:e.jsx("svg",{className:"w-5 h-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"})})},Y=p??(t?[t]:[]);return e.jsxs("div",{className:f(R.base,E[B].border,"bg-[var(--app-panel)] text-[var(--app-text)]"),role:"alert","aria-live":a?"assertive":"polite",onMouseEnter:()=>h(!0),onMouseLeave:()=>h(!1),children:[!a&&r>0&&e.jsx("div",{className:f("absolute bottom-0 left-0 h-1 transition-all duration-100",E[B].bar),style:{width:`${D}%`}}),e.jsx("div",{className:"flex-shrink-0 mt-0.5",children:z[n]}),e.jsxs("div",{className:"flex-1 min-w-0",children:[g&&e.jsx("p",{className:"text-sm font-semibold mb-1",children:g}),e.jsx("p",{className:"text-sm font-medium",children:m})]}),Y.map(({label:S,onClick:L})=>e.jsx("button",{onClick:()=>{L(),l(o)},className:f(d.base,d.sizes.sm,d.variants.ghost,"flex-shrink-0"),children:S},S)),e.jsx("button",{onClick:()=>l(o),className:f(d.base,d.sizes.xs,d.variants.ghost,"flex-shrink-0"),"aria-label":"Dismiss",children:e.jsx("svg",{className:"w-4 h-4",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M6 18L18 6M6 6l12 12"})})})]})}const q=u.createContext(void 0);function i({children:o}){const[m,n]=u.useState([]),r=u.useCallback(t=>{n(p=>p.filter(a=>a.id!==t))},[]),l=u.useCallback((t,p="info",a=3e3,g={})=>{const c=crypto.randomUUID();return n(h=>[...h,{id:c,message:t,type:p,duration:a,...g}]),c},[]);return e.jsxs(q.Provider,{value:{addToast:l,removeToast:r},children:[o,e.jsx("div",{className:"fixed bottom-4 right-4 flex flex-col gap-2 z-50 pointer-events-none",children:m.map(t=>e.jsx("div",{className:"pointer-events-auto w-full max-w-sm",children:e.jsx(s,{id:t.id,message:t.message,type:t.type,duration:t.duration,actions:t.actions,persistent:t.persistent,title:t.title,onClose:()=>r(t.id)})},t.id))})]})}const K={title:"Primitives/Toast",component:s,decorators:[o=>e.jsx(i,{children:e.jsx(o,{})}),o=>{const[m,n]=u.useState(!1);return e.jsxs("div",{children:[e.jsx("div",{style:{display:"flex",gap:"8px",flexWrap:"wrap",marginBottom:"16px"},children:e.jsx(O,{onClick:()=>n(!0),children:"Show Toast"})}),e.jsx(o,{show:m,onClose:()=>n(!1)})]})}],parameters:{layout:"centered",docs:{description:{component:"Toast notification component with multiple variants and auto-dismiss."}}},tags:["autodocs"],argTypes:{type:{control:"select",options:["success","error","warning","info"],description:"Toast variant"},duration:{control:"number",description:"Auto-dismiss duration in ms (0 = no auto-dismiss)"},position:{control:"select",options:["top-right","top-left","bottom-right","bottom-left","top-center","bottom-center"],description:"Toast position"},title:{control:"text"},message:{control:"text"},action:{control:"text"},onAction:{action:"action clicked"}}},x={args:{type:"success",title:"Success!",message:"Your changes have been saved successfully.",duration:5e3,onClose:()=>{}}},v={args:{type:"error",title:"Error",message:"Failed to save changes. Please try again.",duration:8e3,onClose:()=>{}}},b={args:{type:"warning",title:"Warning",message:"Your session will expire in 5 minutes.",duration:1e4,onClose:()=>{}}},y={args:{type:"info",title:"Information",message:"New features are available. Check the updates page.",duration:6e3,onClose:()=>{}}},w={args:{type:"info",title:"Update Available",message:"A new version of the app is ready.",action:"Refresh",duration:0,onAction:()=>{},onClose:()=>{}}},C={args:{type:"warning",title:"Unsaved Changes",message:"You have unsaved changes that will be lost if you leave.",duration:0,action:"Save Now",onAction:()=>{},onClose:()=>{}}},T={render:()=>e.jsx(i,{children:e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"8px",width:"350px"},children:[e.jsx(s,{type:"success",title:"Success",message:"Operation completed successfully",duration:5e3,onClose:()=>{}}),e.jsx(s,{type:"error",title:"Error",message:"Something went wrong",duration:5e3,onClose:()=>{}}),e.jsx(s,{type:"warning",title:"Warning",message:"Please review your input",duration:5e3,onClose:()=>{}}),e.jsx(s,{type:"info",title:"Info",message:"New update available",duration:5e3,onClose:()=>{}})]})})},j={render:()=>e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"repeat(2, 1fr)",gap:"16px"},children:[e.jsx(i,{children:e.jsx(s,{type:"success",title:"Top Right",message:"Default position",position:"top-right",duration:8e3,onClose:()=>{}})}),e.jsx(i,{children:e.jsx(s,{type:"success",title:"Top Left",message:"Left aligned",position:"top-left",duration:8e3,onClose:()=>{}})}),e.jsx(i,{children:e.jsx(s,{type:"info",title:"Bottom Right",message:"Bottom right corner",position:"bottom-right",duration:8e3,onClose:()=>{}})}),e.jsx(i,{children:e.jsx(s,{type:"info",title:"Bottom Left",message:"Bottom left corner",position:"bottom-left",duration:8e3,onClose:()=>{}})}),e.jsx(i,{children:e.jsx(s,{type:"warning",title:"Top Center",message:"Centered at top",position:"top-center",duration:8e3,onClose:()=>{}})}),e.jsx(i,{children:e.jsx(s,{type:"warning",title:"Bottom Center",message:"Centered at bottom",position:"bottom-center",duration:8e3,onClose:()=>{}})})]})},k={args:{type:"info",title:"Long Message Example",message:"This is a very long message that demonstrates how the toast handles text wrapping and overflow. The toast should expand to accommodate the content while maintaining a reasonable maximum width. It should also handle multiple lines gracefully without breaking the layout or cutting off content.",duration:15e3,onClose:()=>{}}},P={args:{type:"info",title:"Persistent Toast",message:"This toast will not auto-dismiss. You must click the close button or call the onClose handler programmatically.",duration:0,onClose:()=>{}}},Q=["Success","Error","Warning","Info","WithAction","Persistent","AllVariants","DifferentPositions","LongMessage","NoAutoDismiss"];x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'success',
    title: 'Success!',
    message: 'Your changes have been saved successfully.',
    duration: 5000,
    onClose: () => {},
  },
}`,...x.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'error',
    title: 'Error',
    message: 'Failed to save changes. Please try again.',
    duration: 8000,
    onClose: () => {},
  },
}`,...v.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'warning',
    title: 'Warning',
    message: 'Your session will expire in 5 minutes.',
    duration: 10000,
    onClose: () => {},
  },
}`,...b.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'info',
    title: 'Information',
    message: 'New features are available. Check the updates page.',
    duration: 6000,
    onClose: () => {},
  },
}`,...y.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'info',
    title: 'Update Available',
    message: 'A new version of the app is ready.',
    action: 'Refresh',
    duration: 0,
    onAction: () => {},
    onClose: () => {},
  },
}`,...w.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'warning',
    title: 'Unsaved Changes',
    message: 'You have unsaved changes that will be lost if you leave.',
    duration: 0,
    action: 'Save Now',
    onAction: () => {},
    onClose: () => {},
  },
}`,...C.parameters?.docs?.source}}};T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => (
    <ToastProvider>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '350px' }}>
        <Toast type="success" title="Success" message="Operation completed successfully" duration={5000} onClose={() => {}} />
        <Toast type="error" title="Error" message="Something went wrong" duration={5000} onClose={() => {}} />
        <Toast type="warning" title="Warning" message="Please review your input" duration={5000} onClose={() => {}} />
        <Toast type="info" title="Info" message="New update available" duration={5000} onClose={() => {}} />
      </div>
    </ToastProvider>
  ),
}`,...T.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
      <ToastProvider>
        <Toast type="success" title="Top Right" message="Default position" position="top-right" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="success" title="Top Left" message="Left aligned" position="top-left" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="info" title="Bottom Right" message="Bottom right corner" position="bottom-right" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="info" title="Bottom Left" message="Bottom left corner" position="bottom-left" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="warning" title="Top Center" message="Centered at top" position="top-center" duration={8000} onClose={() => {}} />
      </ToastProvider>
      <ToastProvider>
        <Toast type="warning" title="Bottom Center" message="Centered at bottom" position="bottom-center" duration={8000} onClose={() => {}} />
      </ToastProvider>
    </div>
  ),
}`,...j.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'info',
    title: 'Long Message Example',
    message: 'This is a very long message that demonstrates how the toast handles text wrapping and overflow. The toast should expand to accommodate the content while maintaining a reasonable maximum width. It should also handle multiple lines gracefully without breaking the layout or cutting off content.',
    duration: 15000,
    onClose: () => {},
  },
}`,...k.parameters?.docs?.source}}};P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'info',
    title: 'Persistent Toast',
    message: 'This toast will not auto-dismiss. You must click the close button or call the onClose handler programmatically.',
    duration: 0,
    onClose: () => {},
  },
}`,...P.parameters?.docs?.source}}};export{T as AllVariants,j as DifferentPositions,v as Error,y as Info,k as LongMessage,P as NoAutoDismiss,C as Persistent,x as Success,b as Warning,w as WithAction,Q as __namedExportsOrder,K as default};
