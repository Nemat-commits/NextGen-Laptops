import Link from 'next/link';
import Image from 'next/image';
import {Search} from 'lucide-react';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import MobileNavigation from '@/components/MobileNavigation';
import BrandMenu from '@/components/BrandMenu';
import StoreFooter from '@/components/StoreFooter';
import {catalog} from '@/lib/catalog';
import {availableBrands} from '@/lib/brands';
import {mainNavigation} from '@/lib/navigation';
import FloatingActions from '@/components/FloatingActions';
import ScrollReveal from '@/components/ScrollReveal';
import PageTransition from '@/components/PageTransition';

export default async function StoreLayout({children}:{children:React.ReactNode}){const {products}=await catalog();const brands=availableBrands(products);return <><div className="announcement"><div className="announce-inner"><span>YOUR FUTURE TECH PARTNER <i> / </i> ABBOTTABAD</span><span>Questions? Call <a href="tel:03215744034">0321 5744034</a></span></div></div><header className="header"><Link href="/" className="logo" aria-label="NextGen Laptops home"><Image src="/brand/nextgen-logo.webp" width={190} height={65} alt="NextGen Laptops" priority/></Link><nav className="nav" aria-label="Main navigation">{mainNavigation.filter(item=>item.href!=='/').map(item=><span className="nav-item" key={item.href}><Link href={item.href}>{item.label}</Link>{item.href==='/shop'&&<BrandMenu brands={brands}/>}</span>)}</nav><form className="header-search" action="/shop" method="get" role="search"><label className="visually-hidden" htmlFor="header-product-search">Search products from navigation</label><input id="header-product-search" type="search" name="q" placeholder="Search laptops..." autoComplete="off" maxLength={200}/><button type="submit" aria-label="Search products"><Search size={19} aria-hidden="true"/></button></form><div className="header-right"><a href="https://wa.me/923215744034" className="header-call" target="_blank" rel="noopener noreferrer" aria-label="Chat with NextGen Laptops on WhatsApp"><WhatsAppIcon size={18}/> <span>Chat on WhatsApp</span></a><MobileNavigation brands={brands}/></div></header><PageTransition>{children}</PageTransition><FloatingActions/><ScrollReveal/><StoreFooter brands={brands}/></>}
