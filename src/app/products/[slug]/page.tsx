import { Suspense } from 'react';
import ProductDetails from './product-details';

async function ProductRoute({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 return <ProductDetails slug={slug}/>;
}

export default function ProductPage({params}:{params:Promise<{slug:string}>}){
 return <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-20">Loading product…</div>}><ProductRoute params={params}/></Suspense>;
}
