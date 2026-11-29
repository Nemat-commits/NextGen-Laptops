'use client';
import {useState} from 'react';
import Image from 'next/image';

export default function ProductGallery({title,cover,extras}:{title:string;cover:string|null;extras?:string[]}){
 const images=cover?[cover,...(extras||[]).filter(Boolean).slice(0,2)]:[];
 const [selected,setSelected]=useState(0);
 const current=images[selected]||images[0];
 return <div className="product-gallery">
  <div className="detail-image"><Image src={current||'/laptop-placeholder.svg'} alt={current?`${title}, photo ${selected+1}`:'Product photo pending'} fill sizes="(max-width:800px) 100vw, 50vw" unoptimized={!!current}/></div>
  {images.length>1&&<div className="gallery-thumbnails" aria-label="Product photos">{images.map((src,index)=><button type="button" key={`${src}-${index}`} aria-label={`View photo ${index+1} of ${images.length}`} aria-pressed={selected===index} onClick={()=>setSelected(index)}><Image src={src} alt="" width={90} height={70} unoptimized/></button>)}</div>}
 </div>;
}
