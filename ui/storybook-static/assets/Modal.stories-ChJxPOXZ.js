import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as a}from"./iframe-DCn31Kdd.js";import{a as w,c as C}from"./tokens-BrdLREFx.js";import{B as R}from"./Button-DsYLGwi-.js";import"./preload-helper-PPVm8Dsz.js";function S(o,r,n={}){const c=a.useRef(null),i=n.ref??c,d=a.useRef(null),p=n.autoFocus??!0;return a.useEffect(()=>(o?(d.current=document.activeElement,p&&setTimeout(()=>i.current?.focus(),0)):d.current?.focus(),()=>{d.current?.focus()}),[o,p,i]),a.useEffect(()=>{if(!o)return;const x=t=>{if(t.key==="Escape"&&r?.(),t.key==="Tab"){const l=i.current?.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');if(l?.length){const u=l[0],m=l[l.length-1];t.shiftKey&&document.activeElement===u?(t.preventDefault(),m.focus()):!t.shiftKey&&document.activeElement===m&&(t.preventDefault(),u.focus())}}};return document.addEventListener("keydown",x),()=>document.removeEventListener("keydown",x)},[o,r]),i}function z({isOpen:o,onClose:r,title:n,description:c,children:i,footer:d,size:p="md",placement:x="center",closeOnOverlayClick:t=!0,showCloseButton:l=!0,className:u="",bodyVariant:m="default"}){const k=S(o,r),s=w.modal;return a.useEffect(()=>(o?document.body.style.overflow="hidden":document.body.style.overflow="",()=>{document.body.style.overflow=""}),[o]),o?e.jsxs("div",{className:C("fixed inset-0 z-[500] flex justify-center p-4",x==="top"?"items-start pt-[15vh]":"items-center"),role:"dialog","aria-modal":"true","aria-labelledby":n?"modal-title":void 0,"aria-describedby":c?"modal-description":void 0,children:[e.jsx("div",{className:s.backdrop,onClick:t?r:void 0,"aria-hidden":"true"}),e.jsxs("div",{ref:k,tabIndex:-1,className:C(s.container,s.sizes[p],u),children:[(n||l)&&e.jsxs("div",{className:s.header,children:[e.jsxs("div",{children:[n&&e.jsx("h2",{id:"modal-title",className:"text-lg font-semibold text-[var(--app-text)]",children:n}),c&&e.jsx("p",{id:"modal-description",className:"mt-1 text-sm text-[var(--app-muted)]",children:c})]}),l&&e.jsx("button",{onClick:r,className:s.closeButton,"aria-label":"Close",children:e.jsx("svg",{className:"w-5 h-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M6 18L18 6M6 6l12 12"})})})]}),e.jsx("div",{className:m==="flush"?s.bodyFlush:s.body,children:i}),d&&e.jsx("div",{className:s.footer,children:d})]})]}):null}const B={title:"Primitives/Modal",component:z,parameters:{layout:"centered",docs:{description:{component:"A modal dialog component with portal rendering, focus trap, and animations."}}},tags:["autodocs"],argTypes:{open:{control:"boolean"},size:{control:"select",options:["sm","md","lg","xl","full"],description:"Modal width"},closeOnOverlayClick:{control:"boolean",description:"Close when clicking overlay"},closeOnEscape:{control:"boolean",description:"Close on Escape key"},showCloseButton:{control:"boolean",description:"Show close button in header"}},decorators:[o=>{const[r,n]=a.useState(!1);return e.jsxs("div",{children:[e.jsx(R,{onClick:()=>n(!0),children:"Open Modal"}),e.jsx(o,{open:r,onClose:()=>n(!1)})]})}]},g={args:{children:e.jsxs("div",{style:{padding:"24px"},children:[e.jsx("h3",{style:{margin:"0 0 16px"},children:"Modal Title"}),e.jsx("p",{style:{margin:0,color:"#666"},children:"This is a modal dialog with some content. You can put forms, confirmations, or any other content here."})]}),onClose:()=>{}}},f={args:{children:e.jsxs("div",{style:{padding:"24px"},children:[e.jsx("h3",{style:{margin:"0 0 16px"},children:"Confirm Action"}),e.jsx("p",{style:{margin:"0 0 24px",color:"#666"},children:"Are you sure you want to proceed? This action cannot be undone."}),e.jsxs("div",{style:{display:"flex",gap:"12px",justifyContent:"flex-end"},children:[e.jsx("button",{onClick:()=>{},style:{padding:"10px 20px",background:"transparent",border:"1px solid #ddd",borderRadius:"6px",cursor:"pointer"},children:"Cancel"}),e.jsx("button",{onClick:()=>{},style:{padding:"10px 20px",background:"#dc3545",color:"white",border:"none",borderRadius:"6px",cursor:"pointer"},children:"Delete"})]})]}),onClose:()=>{}}},h={args:{size:"sm",children:e.jsxs("div",{style:{padding:"20px"},children:[e.jsx("h4",{style:{margin:"0 0 12px"},children:"Small Modal"}),e.jsx("p",{style:{margin:0,color:"#666",fontSize:"14px"},children:"This is a small modal for brief confirmations."})]}),onClose:()=>{}}},y={args:{size:"lg",children:e.jsxs("div",{style:{padding:"24px"},children:[e.jsx("h3",{style:{margin:"0 0 16px"},children:"Large Modal"}),e.jsx("p",{style:{margin:"0 0 16px",color:"#666"},children:"This modal is wider and suitable for forms or detailed content."}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"12px"},children:[e.jsx("input",{placeholder:"Name",style:{padding:"10px",border:"1px solid #ddd",borderRadius:"6px"}}),e.jsx("input",{placeholder:"Email",style:{padding:"10px",border:"1px solid #ddd",borderRadius:"6px"}}),e.jsx("textarea",{placeholder:"Message",rows:4,style:{padding:"10px",border:"1px solid #ddd",borderRadius:"6px",resize:"vertical"}})]})]}),onClose:()=>{}}},b={args:{size:"full",children:e.jsxs("div",{style:{padding:"24px",height:"100%",display:"flex",flexDirection:"column"},children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px",paddingBottom:"16px",borderBottom:"1px solid #eee"},children:[e.jsx("h3",{style:{margin:0},children:"Full Screen Modal"}),e.jsx("button",{onClick:()=>{},style:{background:"none",border:"none",fontSize:"24px",cursor:"pointer"},children:"×"})]}),e.jsxs("div",{style:{flex:1,overflow:"auto"},children:[e.jsx("p",{style:{color:"#666",marginBottom:"16px"},children:"This modal takes the full viewport. Great for complex workflows."}),e.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))",gap:"16px"},children:[1,2,3,4,5,6].map(o=>e.jsxs("div",{style:{padding:"20px",background:"#f5f5f5",borderRadius:"8px",textAlign:"center"},children:["Item ",o]},o))})]})]}),onClose:()=>{}}},v={args:{showCloseButton:!1,closeOnOverlayClick:!1,closeOnEscape:!1,children:e.jsxs("div",{style:{padding:"24px",textAlign:"center"},children:[e.jsx("h3",{style:{margin:"0 0 16px"},children:"Cannot Close"}),e.jsx("p",{style:{margin:"0 0 24px",color:"#666"},children:"This modal cannot be closed via overlay click, escape key, or close button."}),e.jsx("button",{onClick:()=>{},style:{padding:"10px 24px",background:"#0066cc",color:"white",border:"none",borderRadius:"6px",cursor:"pointer"},children:"Complete Action to Close"})]}),onClose:()=>{}}},j={args:{size:"md",children:e.jsxs("form",{style:{padding:"24px",display:"flex",flexDirection:"column",gap:"16px"},children:[e.jsx("h3",{style:{margin:"0 0 8px"},children:"Create New Note"}),e.jsx("p",{style:{margin:"0 0 16px",color:"#666",fontSize:"14px"},children:"Fill in the details below to create a new note."}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"8px"},children:[e.jsx("label",{style:{fontSize:"14px",fontWeight:500},children:"Title"}),e.jsx("input",{placeholder:"Enter title",style:{padding:"10px",border:"1px solid #ddd",borderRadius:"6px"}})]}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"8px"},children:[e.jsx("label",{style:{fontSize:"14px",fontWeight:500},children:"Content"}),e.jsx("textarea",{placeholder:"Write your note...",rows:4,style:{padding:"10px",border:"1px solid #ddd",borderRadius:"6px",resize:"vertical"}})]}),e.jsxs("div",{style:{display:"flex",gap:"12px",justifyContent:"flex-end",marginTop:"8px"},children:[e.jsx("button",{type:"button",style:{padding:"10px 20px",background:"transparent",border:"1px solid #ddd",borderRadius:"6px",cursor:"pointer"},children:"Cancel"}),e.jsx("button",{type:"submit",style:{padding:"10px 20px",background:"#0066cc",color:"white",border:"none",borderRadius:"6px",cursor:"pointer"},children:"Create Note"})]})]}),onClose:()=>{}}},A=["Default","WithActions","Small","Large","FullScreen","NoCloseButton","FormModal"];g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    children: (
      <div style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 16px' }}>Modal Title</h3>
        <p style={{ margin: 0, color: '#666' }}>This is a modal dialog with some content. You can put forms, confirmations, or any other content here.</p>
      </div>
    ),
    onClose: () => {},
  },
}`,...g.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    children: (
      <div style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 16px' }}>Confirm Action</h3>
        <p style={{ margin: '0 0 24px', color: '#666' }}>Are you sure you want to proceed? This action cannot be undone.</p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={() => {}} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => {}} style={{ padding: '10px 20px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
        </div>
      </div>
    ),
    onClose: () => {},
  },
}`,...f.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'sm',
    children: (
      <div style={{ padding: '20px' }}>
        <h4 style={{ margin: '0 0 12px' }}>Small Modal</h4>
        <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>This is a small modal for brief confirmations.</p>
      </div>
    ),
    onClose: () => {},
  },
}`,...h.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'lg',
    children: (
      <div style={{ padding: '24px' }}>
        <h3 style={{ margin: '0 0 16px' }}>Large Modal</h3>
        <p style={{ margin: '0 0 16px', color: '#666' }}>This modal is wider and suitable for forms or detailed content.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input placeholder="Name" style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }} />
          <input placeholder="Email" style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }} />
          <textarea placeholder="Message" rows={4} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px', resize: 'vertical' }} />
        </div>
      </div>
    ),
    onClose: () => {},
  },
}`,...y.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'full',
    children: (
      <div style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0 }}>Full Screen Modal</h3>
          <button onClick={() => {}} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <p style={{ color: '#666', marginBottom: '16px' }}>This modal takes the full viewport. Great for complex workflows.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ padding: '20px', background: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
                Item {i}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    onClose: () => {},
  },
}`,...b.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    showCloseButton: false,
    closeOnOverlayClick: false,
    closeOnEscape: false,
    children: (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 16px' }}>Cannot Close</h3>
        <p style={{ margin: '0 0 24px', color: '#666' }}>This modal cannot be closed via overlay click, escape key, or close button.</p>
        <button onClick={() => {}} style={{ padding: '10px 24px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Complete Action to Close</button>
      </div>
    ),
    onClose: () => {},
  },
}`,...v.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'md',
    children: (
      <form style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ margin: '0 0 8px' }}>Create New Note</h3>
        <p style={{ margin: '0 0 16px', color: '#666', fontSize: '14px' }}>Fill in the details below to create a new note.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '14px', fontWeight: 500 }}>Title</label>
          <input placeholder="Enter title" style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '14px', fontWeight: 500 }}>Content</label>
          <textarea placeholder="Write your note..." rows={4} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px', resize: 'vertical' }} />
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button type="button" style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '10px 20px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Create Note</button>
        </div>
      </form>
    ),
    onClose: () => {},
  },
}`,...j.parameters?.docs?.source}}};export{g as Default,j as FormModal,b as FullScreen,y as Large,v as NoCloseButton,h as Small,f as WithActions,A as __namedExportsOrder,B as default};
