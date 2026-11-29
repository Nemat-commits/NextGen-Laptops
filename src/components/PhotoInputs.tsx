'use client';
import {useEffect,useRef,useState} from 'react';

const maxUploadSize=1024*1024;
const maxSourceSize=30*1024*1024;
const maxDimension=2000;
const maxPixels=60_000_000;

/** Prepare an upload in the browser, before any bytes are sent to storage. */
async function preparePhoto(file:File):Promise<{file:File,fallback:boolean}> {
 if(file.size>maxSourceSize)throw new Error('Please choose an image no larger than 30 MB.');
 if(file.type&&!file.type.startsWith('image/'))throw new Error('Please choose an image file.');
 const url=URL.createObjectURL(file);
 try {
  const image=new Image();image.src=url;
  try{await image.decode()}catch{throw new Error('This image could not be opened. Try a JPEG, PNG or WebP photo instead.')}
  const width=image.naturalWidth,height=image.naturalHeight;
  if(!width||!height||width*height>maxPixels)throw new Error('This photo has too many pixels to process safely. Please resize it first.');
  // Keep already-optimized WebP files without a second lossy encoding.
  if(file.type==='image/webp'&&file.size<=maxUploadSize&&Math.max(width,height)<=maxDimension)return {file,fallback:false};
  let scale=Math.min(1,maxDimension/Math.max(width,height));
  for(let attempt=0;attempt<8;attempt++){
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
   const context=canvas.getContext('2d');if(!context)throw new Error('Image processing is unavailable in this browser.');
   context.drawImage(image,0,0,canvas.width,canvas.height);
   // Browsers without WebP encoding return PNG instead; check the actual MIME type.
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',0.82));
   if(!blob||!['image/webp','image/png'].includes(blob.type))throw new Error('This browser could not prepare the image. Try another browser.');
   if(blob.size<=maxUploadSize){
    const fallback=blob.type!=='image/webp';
    return {file:new File([blob],fallback?'product-photo.png':'product-photo.webp',{type:blob.type}),fallback};
   }
   scale*=0.75;
  }
  throw new Error('This image could not be reduced below 1 MB. Please resize it first.');
 } finally {URL.revokeObjectURL(url)}
}

export default function PhotoInputs({slot,onBusyChange,onErrorChange,onHasPhoto}:{slot:number;onBusyChange:(busy:boolean)=>void;onErrorChange:(error:boolean)=>void;onHasPhoto:(selected:boolean)=>void}) {
 const gallery=useRef<HTMLInputElement>(null),camera=useRef<HTMLInputElement>(null),sequence=useRef(0);
 const [preview,setPreview]=useState(''),[message,setMessage]=useState('');
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview]);
 useEffect(()=>()=>{sequence.current++},[]);
 const show=(file:File|null)=>setPreview(file?URL.createObjectURL(file):'');
 const select=async(input:HTMLInputElement,other:HTMLInputElement|null,source:'camera'|'file')=>{
  const file=input.files?.[0],current=++sequence.current;
  if(other)other.value='';show(null);onHasPhoto(false);setMessage('');onErrorChange(false);
  if(!file){onBusyChange(false);return}
  onBusyChange(true);setMessage('Preparing photo for upload…');
  try {
   const result=await preparePhoto(file);if(current!==sequence.current)return;
   if(result.file!==file){
    // The prepared file must be the one submitted by the normal form.
    try{const transfer=new DataTransfer();transfer.items.add(result.file);input.files=transfer.files}
    catch{throw new Error('This browser cannot attach the prepared image. Try another browser.')}
    if(!input.files?.length||input.files[0].type!==result.file.type)throw new Error('This browser cannot attach the prepared image. Try another browser.');
   }
   show(result.file);onHasPhoto(true);setMessage(`${source==='camera'?'Camera photo':'Image'} ready: ${result.fallback?'optimized PNG (WebP encoding not supported by this browser)':'WebP'} · ${(result.file.size/1024/1024).toFixed(2)} MB`);
  } catch(error) {
   if(current!==sequence.current)return;
   input.value='';onErrorChange(true);setMessage(error instanceof Error?error.message:'Could not prepare this photo. Try another image or browser.');
  } finally {if(current===sequence.current)onBusyChange(false)}
 };
 return <div className="wide">
  <label>Choose an image (up to 30 MB)<input ref={gallery} name={slot===0?'image_file':`image_file_${slot}`} type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{void select(event.currentTarget,camera.current,'file')}}/></label>
  <label>Or take a photo with your camera<input ref={camera} name={slot===0?'camera_file':`camera_file_${slot}`} type="file" accept="image/*" capture="environment" onChange={event=>{void select(event.currentTarget,gallery.current,'camera')}}/></label>
  <p className="photo-help" aria-live="polite">{message||'Photos are resized and converted to WebP on your device before upload (up to 1 MB). If your browser cannot encode WebP, an optimized PNG is used instead.'}</p>
  {preview&&<img className="photo-preview" src={preview} alt="Selected product photo preview"/>}
  {(preview||message)&&<button type="button" className="clear-photo" onClick={()=>{++sequence.current;if(gallery.current)gallery.current.value='';if(camera.current)camera.current.value='';show(null);onHasPhoto(false);setMessage('');onErrorChange(false);onBusyChange(false)}}>Clear selected photo</button>}
 </div>;
}
