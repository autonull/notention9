import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as C}from"./iframe-DCn31Kdd.js";import{c as L,a as T,b as t}from"./tokens-BrdLREFx.js";import"./preload-helper-PPVm8Dsz.js";function s({src:a,alt:r,name:A,size:B="md",shape:P="circle",status:w,statusPosition:U="bottom-right",className:k="",...R}){const D=T.avatar,[E,J]=C.useState(!1);C.useEffect(()=>{J(!1)},[a]);const I=!!a&&!E,O={online:t.status.online,offline:t.status.offline,busy:t.status.busy,away:t.status.away},N={"bottom-right":"bottom-0 right-0","top-right":"top-0 right-0","bottom-left":"bottom-0 left-0","top-left":"top-0 left-0"},W=A?.split(" ").map(M=>M[0]).join("").toUpperCase().slice(0,2);return e.jsxs("div",{className:L("relative inline-flex shrink-0",k),...R,children:[e.jsx("div",{className:L("overflow-hidden bg-neutral-800 flex items-center justify-center text-white font-medium","border-2 border-neutral-700",D.sizes[B],P==="circle"?"rounded-full":"rounded-xl"),"aria-label":A||r,children:I?e.jsx("img",{src:a,alt:r||A||"",className:"w-full h-full object-cover",onError:()=>J(!0)}):W?e.jsx("span",{children:W}):e.jsx("svg",{className:"w-1/2 h-1/2 text-neutral-400",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"})})}),w&&e.jsx("span",{className:L("absolute rounded-full border-2 border-neutral-950",D.statusSizes[B],O[w],N[U]),"aria-label":`Status: ${w}`})]})}const H={title:"Primitives/Avatar",component:s,parameters:{layout:"centered",docs:{description:{component:"Avatar component for displaying user/profile images with fallback initials."}}},tags:["autodocs"],argTypes:{size:{control:"select",options:["xs","sm","md","lg","xl"],description:"Avatar size"},shape:{control:"select",options:["circle","square","rounded"],description:"Avatar shape"},src:{control:"text",description:"Image URL"},alt:{control:"text",description:"Alt text for image"},name:{control:"text",description:"User name for fallback initials"},status:{control:"select",options:["online","offline","busy","away",void 0],description:"Online status indicator"},statusPosition:{control:"select",options:["bottom-right","bottom-left","top-right","top-left"],description:"Position of status indicator"},border:{control:"boolean",description:"Show border around avatar"}}},n={args:{name:"John Doe",size:"md"}},o={args:{src:"https://api.dicebear.com/7.x/avataaars/svg?seed=John",alt:"John Doe",name:"John Doe",size:"md"}},i={args:{name:"JD",size:"sm"}},m={args:{name:"Jane Smith",size:"lg"}},c={args:{name:"Alex Johnson",size:"xl"}},l={args:{name:"A",size:"xs"}},d={render:()=>e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:"16px"},children:[e.jsx(s,{name:"XS",size:"xs"}),e.jsx(s,{name:"SM",size:"sm"}),e.jsx(s,{name:"MD",size:"md"}),e.jsx(s,{name:"LG",size:"lg"}),e.jsx(s,{name:"XL",size:"xl"})]})},u={args:{name:"Square",shape:"square",size:"md"}},p={args:{name:"Rounded",shape:"rounded",size:"md"}},g={args:{name:"Online User",status:"online",size:"md"}},x={args:{name:"Offline User",status:"offline",size:"md"}},f={args:{name:"Busy User",status:"busy",size:"md"}},h={args:{name:"Away User",status:"away",size:"md"}},z={render:()=>e.jsxs("div",{style:{display:"flex",gap:"24px",alignItems:"center"},children:[e.jsx(s,{name:"BR",status:"online",statusPosition:"bottom-right",size:"lg"}),e.jsx(s,{name:"BL",status:"online",statusPosition:"bottom-left",size:"lg"}),e.jsx(s,{name:"TR",status:"online",statusPosition:"top-right",size:"lg"}),e.jsx(s,{name:"TL",status:"online",statusPosition:"top-left",size:"lg"})]})},S={args:{name:"Bordered",border:!0,size:"md"}},v={args:{name:"Alexander Hamilton",size:"md"}},y={args:{name:"Cher",size:"md"}},b={args:{name:"José María",size:"md"}},j={render:()=>e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:"12px",width:"300px"},children:[{name:"Alice Cooper",status:"online"},{name:"Bob Dylan",status:"offline"},{name:"Carol King",status:"busy"},{name:"David Bowie",status:"away"},{name:"Eve Cassidy",status:"online"}].map((a,r)=>e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:"12px",padding:"8px",borderRadius:"8px",background:"#f5f5f5"},children:[e.jsx(s,{name:a.name,status:a.status,size:"md"}),e.jsxs("div",{children:[e.jsx("div",{style:{fontWeight:500},children:a.name}),e.jsx("div",{style:{fontSize:"12px",color:"#666",textTransform:"capitalize"},children:a.status})]})]},r))})},K=["Default","WithImage","Small","Large","ExtraLarge","ExtraSmall","AllSizes","Square","Rounded","WithStatusOnline","WithStatusOffline","WithStatusBusy","WithStatusAway","StatusPositions","WithBorder","LongName","SingleName","SpecialCharacters","UserList"];n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'John Doe',
    size: 'md',
  },
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    src: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    alt: 'John Doe',
    name: 'John Doe',
    size: 'md',
  },
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'JD',
    size: 'sm',
  },
}`,...i.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Jane Smith',
    size: 'lg',
  },
}`,...m.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Alex Johnson',
    size: 'xl',
  },
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'A',
    size: 'xs',
  },
}`,...l.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <Avatar name="XS" size="xs" />
      <Avatar name="SM" size="sm" />
      <Avatar name="MD" size="md" />
      <Avatar name="LG" size="lg" />
      <Avatar name="XL" size="xl" />
    </div>
  ),
}`,...d.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Square',
    shape: 'square',
    size: 'md',
  },
}`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Rounded',
    shape: 'rounded',
    size: 'md',
  },
}`,...p.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Online User',
    status: 'online',
    size: 'md',
  },
}`,...g.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Offline User',
    status: 'offline',
    size: 'md',
  },
}`,...x.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Busy User',
    status: 'busy',
    size: 'md',
  },
}`,...f.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Away User',
    status: 'away',
    size: 'md',
  },
}`,...h.parameters?.docs?.source}}};z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
      <Avatar name="BR" status="online" statusPosition="bottom-right" size="lg" />
      <Avatar name="BL" status="online" statusPosition="bottom-left" size="lg" />
      <Avatar name="TR" status="online" statusPosition="top-right" size="lg" />
      <Avatar name="TL" status="online" statusPosition="top-left" size="lg" />
    </div>
  ),
}`,...z.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Bordered',
    border: true,
    size: 'md',
  },
}`,...S.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Alexander Hamilton',
    size: 'md',
  },
}`,...v.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'Cher',
    size: 'md',
  },
}`,...y.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    name: 'José María',
    size: 'md',
  },
}`,...b.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '300px' }}>
      {[
        { name: 'Alice Cooper', status: 'online' as const },
        { name: 'Bob Dylan', status: 'offline' as const },
        { name: 'Carol King', status: 'busy' as const },
        { name: 'David Bowie', status: 'away' as const },
        { name: 'Eve Cassidy', status: 'online' as const },
      ].map((user, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', borderRadius: '8px', background: '#f5f5f5' }}>
          <Avatar name={user.name} status={user.status} size="md" />
          <div>
            <div style={{ fontWeight: 500 }}>{user.name}</div>
            <div style={{ fontSize: '12px', color: '#666', textTransform: 'capitalize' }}>{user.status}</div>
          </div>
        </div>
      ))}
    </div>
  ),
}`,...j.parameters?.docs?.source}}};export{d as AllSizes,n as Default,c as ExtraLarge,l as ExtraSmall,m as Large,v as LongName,p as Rounded,y as SingleName,i as Small,b as SpecialCharacters,u as Square,z as StatusPositions,j as UserList,S as WithBorder,o as WithImage,h as WithStatusAway,f as WithStatusBusy,x as WithStatusOffline,g as WithStatusOnline,K as __namedExportsOrder,H as default};
