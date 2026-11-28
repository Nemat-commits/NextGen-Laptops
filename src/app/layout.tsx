import type {Metadata} from 'next';
import {siteDescription,siteName,siteUrl} from '@/lib/seo';
import '@fontsource-variable/inter';
import './globals.css';
export const metadata:Metadata={metadataBase:new URL(siteUrl),title:{default:'NextGen Laptops Abbottabad | Your Future Tech Partner',template:'%s | NextGen Laptops'},description:siteDescription,openGraph:{type:'website',siteName,title:'NextGen Laptops Abbottabad | Your Future Tech Partner',description:siteDescription,images:['/brand/nextgen-logo.webp']},twitter:{card:'summary_large_image'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" id="top"><body>{children}</body></html>}
