/** Human-readable base; the server appends a random suffix to avoid collisions. */
export function productSlugBase(title:string,cpu:string,ram:string,storage:string):string {
 const clean=(value:string)=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
 const number=(value:string)=>/^\d+$/.test(value)?String(Number(value)):value;
 // Reserve space for the actual memory and storage even when the title is long.
 const specs=[ram?`${number(ram)}gb`:'',storage?`${number(storage)}gb`:''].map(clean).filter(Boolean).join('-');
 const prefix=clean([title,cpu].filter(Boolean).join(' '));
 const maxPrefix=Math.max(0,180-(specs?specs.length+1:0));
 const result=[prefix.slice(0,maxPrefix).replace(/-+$/,''),specs].filter(Boolean).join('-');
 return result.slice(0,180).replace(/-+$/,'')||'product';
}
