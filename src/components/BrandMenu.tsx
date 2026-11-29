'use client';
import Link from 'next/link';
import {ChevronDown} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {brandHref} from '@/lib/brands';

export default function BrandMenu({brands,mobile=false,onNavigate}:{brands:string[],mobile?:boolean,onNavigate?:()=>void}){
 const [open,setOpen]=useState(false);
 const container=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null),hoverOpened=useRef(false);
 useEffect(()=>{
  if(!open)return;
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.stopPropagation();setOpen(false);button.current?.focus()}};
  const outside=(event:PointerEvent)=>{if(!container.current?.contains(event.target as Node))setOpen(false)};
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);
  return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside)};
 },[open]);
 if(!brands.length)return null;
 return <div className={'brand-menu'+(mobile?' brand-menu--mobile':'')} ref={container}
  onPointerEnter={event=>{if(!mobile&&event.pointerType==='mouse'){hoverOpened.current=!open;setOpen(true)}}}
  onPointerLeave={event=>{if(!mobile&&event.pointerType==='mouse'){hoverOpened.current=false;if(!(container.current?.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible')))setOpen(false)}}}>
  <button type="button" ref={button} className="brand-menu-toggle" aria-expanded={open} onClick={event=>{if(!mobile&&event.detail>0&&hoverOpened.current){hoverOpened.current=false;setOpen(true);return}hoverOpened.current=false;setOpen(value=>!value)}}>Brands <ChevronDown size={15} aria-hidden="true"/></button>
  {open&&<div className="brand-menu-list">{brands.map(brand=><Link key={brand} href={brandHref(brand)} onClick={()=>{setOpen(false);onNavigate?.()}}>{brand}</Link>)}</div>}
 </div>;
}
