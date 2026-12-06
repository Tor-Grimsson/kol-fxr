// plan 98 1.4: the Figma side of the check. Paste into use_figma (read-only) with the file's session.
// Edit SCREENS to 2 or 3 screens: a call returns at most 48 KB, and the guard on the last line says TOO BIG past 47000.
// Per instance it returns one row: set~x,y,w,h~props~icon~hex/alpha~effectiveOpacity~visible~opacityOwn~published
const SCREENS=[['home','347:8720'],['home-menu','350:11219'],['home-search','351:8847']]
const OUT=[]
for(const [NAME,SID] of SCREENS){
const s=await figma.getNodeByIdAsync(SID); let pg=s; while(pg.type!=='PAGE')pg=pg.parent; if(figma.currentPage!==pg) await figma.setCurrentPageAsync(pg)
const ox=s.absoluteTransform[0][2], oy=s.absoluteTransform[1][2]
const r1=v=>Math.round(v*10)/10
const hex=c=>[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')
const effOp=n=>{let o=1,m=n;while(m&&m!==s){o*=('opacity' in m?m.opacity:1);m=m.parent}return Math.round(o*100)/100}
const vis=n=>{let m=n;while(m&&m!==s){if(m.visible===false)return 0;m=m.parent}return 1}
const ink=n=>{const v=n.findOne(x=>x.type==='VECTOR'||x.type==='BOOLEAN_OPERATION'); const pnt=(v?.strokes?.find(p=>p.visible!==false))||(v?.fills?.find(p=>p.visible!==false)); return pnt?.color?hex(pnt.color)+'/'+r1(pnt.opacity??1):''}
const rows=[]
for (const n of s.findAllWithCriteria({types:['INSTANCE']})) {
  const mc = await n.getMainComponentAsync(); if(!mc) continue
  const set = mc.parent?.type==='COMPONENT_SET'?mc.parent:mc
  if (/^[a-z0-9-]+$/.test(set.name) && n.parent?.type==='INSTANCE' && n.parent.name==='IconLoader') continue
  const pr=[]
  for (const [k,v] of Object.entries(n.componentProperties)) { const kk=k.split('#')[0]
    let val = v.type==='INSTANCE_SWAP' ? (await figma.getNodeByIdAsync(v.value))?.name : v.type==='SLOT' ? 'true' : String(v.value); pr.push(kk+'='+val) }
  let icon='', fill=''
  const bare=/^[a-z0-9-]+$/.test(set.name)
  if (set.name==='IconLoader' || bare) { const g=set.name==='IconLoader'?n.findOne(x=>x.type==='INSTANCE'):n; const gm=g?await g.getMainComponentAsync():null; icon=gm?(gm.parent?.type==='COMPONENT_SET'?gm.parent.name:gm.name):''; fill=ink(n) }
  let b
  if (set.name==='Menu') { const bs=n.children.filter(c=>c.visible).map(c=>c.absoluteBoundingBox); const x=Math.min(...bs.map(q=>q.x)),y=Math.min(...bs.map(q=>q.y)); b={x,y,width:Math.max(...bs.map(q=>q.x+q.width))-x,height:Math.max(...bs.map(q=>q.y+q.height))-y} }
  else b=((bare && n.parent?.type==='FRAME' && n.parent.name==='chevron') ? n.parent : n).absoluteBoundingBox
  rows.push([set.name,[r1(b.x-ox),r1(b.y-oy),r1(b.width),r1(b.height)].join(','),pr.join('|'),icon,fill,effOp(n),vis(n),(!n.boundVariables?.opacity&&Math.abs(n.opacity-mc.opacity)>0.01)?1:0,mc.remote?1:0].join('~'))
}
OUT.push('@@'+NAME+'\n'+rows.join('\n'))
}
const t='MULTI\n'+OUT.join('\n'); return t.length>47000?'TOO BIG '+t.length:t
