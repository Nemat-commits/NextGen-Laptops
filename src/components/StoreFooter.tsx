import Link from 'next/link';
import Image from 'next/image';
import {MapPin, Phone} from 'lucide-react';
import SocialLinks from '@/components/SocialLinks';
import {brandHref, brandLogo} from '@/lib/brands';

export default function StoreFooter({brands}:{brands:string[]}){
 return <footer className="site-footer">
  <div className="site-footer-inner">
   <div className="footer-top">
    <div className="footer-brand">
     <Link href="/" className="footer-logo" aria-label="NextGen Laptops home"><Image src="/brand/nextgen-logo.webp" width={290} height={99} alt="NextGen Laptops"/></Link>
     <p>Your Future Tech Partner in Abbottabad.</p>
     <SocialLinks muted/>
    </div>
    <div className="footer-side">
     <div className="footer-navigation">
      <nav className="footer-column footer-explore" aria-label="Explore">
       <strong>EXPLORE</strong>
       <Link href="/shop">All laptops</Link>
       <Link href="/about">About us</Link>
       <Link href="/#visit">Visit us</Link>
      </nav>
      {brands.length>0&&<nav className="footer-column footer-brands" aria-label="Browse by brand">
       <strong>SHOP BY BRAND</strong>
       {brands.map(brand=>{const logo=brandLogo(brand);return <Link href={brandHref(brand)} key={brand}>{logo&&<Image className="footer-brand-mark" src={logo} width={44} height={24} alt="" aria-hidden="true"/>}<span>{brand} laptops</span></Link>})}
      </nav>}
     </div>
     <div className="footer-contact">
      <strong>COME SAY HELLO</strong>
      <div className="footer-contact-details">
       <div className="footer-phones"><a href="tel:03215744034"><Phone size={15} aria-hidden="true"/><span>0321 5744034</span></a><a href="tel:03141989739"><Phone size={15} aria-hidden="true"/><span>0314 1989739</span></a></div>
       <p><MapPin size={15} aria-hidden="true"/><span>Jadoon Plaza Phase 2 area<br/>Mandian, Abbottabad<br/><small>Please confirm before visiting.</small></span></p>
      </div>
     </div>
    </div>
   </div>
   <div className="footer-bottom"><span>© {new Date().getFullYear()} NextGen Laptops</span><span>ABBOTTABAD, PAKISTAN</span></div>
  </div>
 </footer>;
}
