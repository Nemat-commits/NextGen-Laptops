import {redirect} from 'next/navigation';
import {brandHref} from '@/lib/brands';

// Keep a convenient brand URL while using the same live collection and filters.
export default function Microsoft(){redirect(brandHref('Microsoft'))}
