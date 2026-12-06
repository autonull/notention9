import{j as e}from"./jsx-runtime-u17CrQMm.js";import{c as u,a as y}from"./tokens-BrdLREFx.js";import"./iframe-DCn31Kdd.js";import"./preload-helper-PPVm8Dsz.js";function p({variant:c="default",hover:h=!1,padding:x="md",className:g="",children:m,...v}){const r=y.card;return e.jsx("div",{className:u(r.base,r.variants[c],r.padding[x],h&&r.hover,g),...v,children:m})}const w={title:"Primitives/Card",component:p,parameters:{layout:"centered",docs:{description:{component:"A flexible card container with header, content, and footer slots."}}},tags:["autodocs"],argTypes:{variant:{control:"select",options:["default","outlined","elevated","filled"],description:"Card visual variant"},padding:{control:"select",options:["none","sm","md","lg"],description:"Internal padding"},interactive:{control:"boolean",description:"Enable hover/focus states"},className:{control:"text"}}},n={args:{children:e.jsxs("div",{children:[e.jsx("h3",{style:{margin:"0 0 8px",fontSize:"16px"},children:"Card Title"}),e.jsx("p",{style:{margin:0,color:"#666"},children:"This is a basic card with some content."})]})}},a={args:{children:e.jsxs(e.Fragment,{children:[e.jsx("div",{style:{padding:"16px",borderBottom:"1px solid #eee",fontWeight:600},children:"Card Header"}),e.jsx("div",{style:{padding:"16px"},children:e.jsx("p",{style:{margin:0},children:"Card content goes here."})})]})}},d={args:{variant:"outlined",children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Outlined Card"}),e.jsx("p",{style:{margin:0},children:"This card has an outlined border."})]})}},i={args:{variant:"elevated",children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Elevated Card"}),e.jsx("p",{style:{margin:0},children:"This card has a shadow for elevation."})]})}},t={args:{variant:"filled",children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px",color:"#fff"},children:"Filled Card"}),e.jsx("p",{style:{margin:0,color:"rgba(255,255,255,0.9)"},children:"This card has a filled background."})]})}},s={args:{interactive:!0,children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Interactive Card"}),e.jsx("p",{style:{margin:0},children:"Hover or focus to see the effect."})]})}},o={render:()=>e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"repeat(3, 1fr)",gap:"16px",width:"100%",maxWidth:"800px"},children:[e.jsx(p,{variant:"default",children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Card 1"}),e.jsx("p",{style:{margin:0,fontSize:"14px",color:"#666"},children:"Default variant with some content."})]})}),e.jsx(p,{variant:"outlined",children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Card 2"}),e.jsx("p",{style:{margin:0,fontSize:"14px",color:"#666"},children:"Outlined variant with border."})]})}),e.jsx(p,{variant:"elevated",children:e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Card 3"}),e.jsx("p",{style:{margin:0,fontSize:"14px",color:"#666"},children:"Elevated with shadow."})]})})]})},l={args:{children:e.jsxs(e.Fragment,{children:[e.jsxs("div",{style:{padding:"16px"},children:[e.jsx("h4",{style:{margin:"0 0 8px"},children:"Card with Footer"}),e.jsx("p",{style:{margin:0},children:"Content area with actions below."})]}),e.jsxs("div",{style:{display:"flex",gap:"8px",justifyContent:"flex-end",padding:"12px 16px",borderTop:"1px solid #eee"},children:[e.jsx("button",{style:{padding:"8px 16px",background:"transparent",border:"1px solid #ddd",borderRadius:"4px",cursor:"pointer"},children:"Cancel"}),e.jsx("button",{style:{padding:"8px 16px",background:"#0066cc",color:"white",border:"none",borderRadius:"4px",cursor:"pointer"},children:"Confirm"})]})]})}},S=["Default","WithHeader","Outlined","Elevated","Filled","Interactive","CardGrid","WithFooter"];n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    children: (
      <div>
        <h3 style={{ margin: '0 0 8px', fontSize: '16px' }}>Card Title</h3>
        <p style={{ margin: 0, color: '#666' }}>This is a basic card with some content.</p>
      </div>
    ),
  },
}`,...n.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    children: (
      <>
        <div style={{ padding: '16px', borderBottom: '1px solid #eee', fontWeight: 600 }}>
          Card Header
        </div>
        <div style={{ padding: '16px' }}>
          <p style={{ margin: 0 }}>Card content goes here.</p>
        </div>
      </>
    ),
  },
}`,...a.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'outlined',
    children: (
      <div style={{ padding: '16px' }}>
        <h4 style={{ margin: '0 0 8px' }}>Outlined Card</h4>
        <p style={{ margin: 0 }}>This card has an outlined border.</p>
      </div>
    ),
  },
}`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'elevated',
    children: (
      <div style={{ padding: '16px' }}>
        <h4 style={{ margin: '0 0 8px' }}>Elevated Card</h4>
        <p style={{ margin: 0 }}>This card has a shadow for elevation.</p>
      </div>
    ),
  },
}`,...i.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'filled',
    children: (
      <div style={{ padding: '16px' }}>
        <h4 style={{ margin: '0 0 8px', color: '#fff' }}>Filled Card</h4>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.9)' }}>This card has a filled background.</p>
      </div>
    ),
  },
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    interactive: true,
    children: (
      <div style={{ padding: '16px' }}>
        <h4 style={{ margin: '0 0 8px' }}>Interactive Card</h4>
        <p style={{ margin: 0 }}>Hover or focus to see the effect.</p>
      </div>
    ),
  },
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', width: '100%', maxWidth: '800px' }}>
      <Card variant="default">
        <div style={{ padding: '16px' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card 1</h4>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>Default variant with some content.</p>
        </div>
      </Card>
      <Card variant="outlined">
        <div style={{ padding: '16px' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card 2</h4>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>Outlined variant with border.</p>
        </div>
      </Card>
      <Card variant="elevated">
        <div style={{ padding: '16px' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card 3</h4>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>Elevated with shadow.</p>
        </div>
      </Card>
    </div>
  ),
}`,...o.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    children: (
      <>
        <div style={{ padding: '16px' }}>
          <h4 style={{ margin: '0 0 8px' }}>Card with Footer</h4>
          <p style={{ margin: 0 }}>Content area with actions below.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', padding: '12px 16px', borderTop: '1px solid #eee' }}>
          <button style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
          <button style={{ padding: '8px 16px', background: '#0066cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Confirm</button>
        </div>
      </>
    ),
  },
}`,...l.parameters?.docs?.source}}};export{o as CardGrid,n as Default,i as Elevated,t as Filled,s as Interactive,d as Outlined,l as WithFooter,a as WithHeader,S as __namedExportsOrder,w as default};
