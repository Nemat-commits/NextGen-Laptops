'use client';
import {useRef,useState} from 'react';
import Image from 'next/image';
import {ChevronLeft,ChevronRight} from 'lucide-react';

export default function ProductGallery({title,cover,extras}:{title:string;cover:string|null;extras?:string[]}){
 const images=cover?[cover,...(extras||[]).filter(Boolean).slice(0,2)]:[];
 const [selected,setSelected]=useState(0);
 const [failedSrc,setFailedSrc]=useState<string|null>(null);
 const touchStart=useRef<{x:number;y:number}|null>(null);
 const currentIndex=selected<images.length?selected:0;
 const current=images[currentIndex];
 const move=(direction:number)=>setSelected(index=>((index<images.length?index:0)+direction+images.length)%images.length);
 return <div className="product-gallery">
  <div className="detail-image" onTouchStart={event=>{if(event.touches.length===1)touchStart.current={x:event.touches[0].clientX,y:event.touches[0].clientY};else touchStart.current=null}} onTouchEnd={event=>{
   const start=touchStart.current;touchStart.current=null;
   if(!start||images.length<2||event.changedTouches.length!==1)return;
   const dx=event.changedTouches[0].clientX-start.x,dy=event.changedTouches[0].clientY-start.y;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1);
  }} onTouchCancel={()=>{touchStart.current=null}}>
   <Image src={current&&current!==failedSrc?current:'/laptop-placeholder.svg'} alt={current&&current!==failedSrc?`${title}, photo ${currentIndex+1}`:'Product photo not available'} fill sizes="(max-width:800px) 100vw, 50vw" unoptimized={!!current&&current!==failedSrc} onError={()=>{if(current)setFailedSrc(current)}}/>
   {images.length>1&&<><button type="button" className="gallery-arrow gallery-arrow--previous" aria-label="Previous photo" onClick={()=>move(-1)}><ChevronLeft size={22} aria-hidden="true"/></button><button type="button" className="gallery-arrow gallery-arrow--next" aria-label="Next photo" onClick={()=>move(1)}><ChevronRight size={22} aria-hidden="true"/></button></>}
  </div>
  {images.length>1&&<><p className="visually-hidden" aria-live="polite">Photo {currentIndex+1} of {images.length}</p><div className="gallery-thumbnails" aria-label="Product photos">{images.map((src,index)=><button type="button" key={`${src}-${index}`} aria-label={`View photo ${index+1} of ${images.length}`} aria-pressed={currentIndex===index} onClick={()=>setSelected(index)}><Image src={src} alt="" width={90} height={70} unoptimized/></button>)}</div></>}
 </div>;
}
