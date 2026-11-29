'use client';
import {useEffect,useState} from 'react';
import PhotoInputs from './PhotoInputs';

type Slot={id:number;url:string;selected:boolean;busy:boolean;error:boolean;key:number};
export default function ProductPhotoEditor({urls,resetCount,onStatusChange}:{urls:string[];resetCount:number;onStatusChange:(busy:boolean,error:boolean)=>void}){
 const [slots,setSlots]=useState<Slot[]>(()=>Array.from({length:3},(_,id)=>({id,url:urls[id]||'',selected:false,busy:false,error:false,key:0})));
 const [dragging,setDragging]=useState<number|null>(null);
 useEffect(()=>{if(resetCount)setSlots(previous=>previous.map(slot=>({...slot,selected:false,busy:false,error:false,key:slot.key+1})))},[resetCount]);
 const busy=slots.some(s=>s.busy),error=slots.some(s=>s.error);
 useEffect(()=>onStatusChange(busy,error),[busy,error,onStatusChange]);
 const update=(id:number,changes:Partial<Slot>)=>setSlots(previous=>previous.map(s=>s.id===id?{...s,...changes}:s));
 const ordered=[...slots.filter(s=>s.url.trim()||s.selected),...slots.filter(s=>!s.url.trim()&&!s.selected)];
 const move=(id:number,target:number)=>{
  if(id===target)return;
  const from=ordered.findIndex(s=>s.id===id),to=ordered.findIndex(s=>s.id===target);
  if(from<0||to<0||!(ordered[from].selected||ordered[from].url.trim())||!(ordered[to].selected||ordered[to].url.trim()))return;
  const next=[...ordered];const [item]=next.splice(from,1);next.splice(to,0,item);setSlots(next);
 };
 const filled=ordered.filter(s=>s.selected||s.url.trim());
 return <section className="wide product-photo-editor" aria-label="Product photos">
  <h3>Product photos</h3><p>Up to three photos. The leftmost photo is the cover shown in the shop. Drag photos or use the move buttons to reorder them.</p>
  <input type="hidden" name="photo_order" value={ordered.map(s=>s.id).join(',')}/>
  <div className="photo-slots">{ordered.map(slot=>{
   const active=!!(slot.url.trim()||slot.selected),position=filled.findIndex(s=>s.id===slot.id);
   return <div className="photo-slot" key={slot.id} onDragOver={e=>{if(active&&dragging!==null)e.preventDefault()}} onDrop={e=>{e.preventDefault();if(dragging!==null)move(dragging,slot.id);setDragging(null)}}>
    <div className="photo-slot-heading"><strong>{active?(position===0?'Cover photo':`Photo ${position+1}`):'Add a photo'}</strong>{active&&<span draggable onDragStart={e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(slot.id));setDragging(slot.id)}} onDragEnd={()=>setDragging(null)} className="photo-drag" aria-hidden="true">⠿ Drag</span>}</div>
    {slot.url&&!slot.selected&&<img className="photo-preview" src={slot.url} alt={position===0?'Current cover photo':'Current product photo'}/>}
    <label>Photo URL (optional)<input name={slot.id===0?'image_url':`image_url_${slot.id}`} value={slot.url} onChange={e=>update(slot.id,{url:e.target.value})} placeholder="https://…"/></label>
    <PhotoInputs key={slot.key} slot={slot.id} onBusyChange={busy=>update(slot.id,{busy})} onErrorChange={error=>update(slot.id,{error})} onHasPhoto={selected=>update(slot.id,{selected})}/>
    {active&&<div className="photo-slot-actions"><button type="button" disabled={position<=0||slot.busy} onClick={()=>move(slot.id,filled[position-1].id)} aria-label={`Move photo ${position+1} left`}>← Move left</button><button type="button" disabled={position>=filled.length-1||slot.busy} onClick={()=>move(slot.id,filled[position+1].id)} aria-label={`Move photo ${position+1} right`}>Move right →</button><button type="button" disabled={slot.busy} onClick={()=>update(slot.id,{url:'',selected:false,error:false,key:slot.key+1})}>Remove photo</button></div>}
   </div>;
  })}</div>
 </section>;
}
