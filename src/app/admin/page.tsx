'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Product = any;

const blank = { name:'', description:'', category_id:'', selling_price:'', original_price:'', sku:'', size:'M', color:'', stock:'1', featured:false, new_arrival:true };

export default function AdminPage() {
  const [allowed,setAllowed]=useState(false);
  const [loading,setLoading]=useState(true);
  const [products,setProducts]=useState<Product[]>([]);
  const [categories,setCategories]=useState<any[]>([]);
  const [message,setMessage]=useState('');
  const [form,setForm]=useState(blank);
  const [editing,setEditing]=useState<any|null>(null);
  const [imageFile,setImageFile]=useState<File|null>(null);
  const [uploading,setUploading]=useState(false);
  const [adminEmail,setAdminEmail]=useState('');
  const [adminPassword,setAdminPassword]=useState('');
  const [loginError,setLoginError]=useState('');
  const fileRef=useRef<HTMLInputElement>(null);

  const refresh=async()=>{
    const s=createClient();
    const {data}=await s.from('products').select('*,categories(name),product_images(*),product_variants(*)').order('created_at',{ascending:false});
    setProducts(data||[]);
  };

  useEffect(()=>{
    const s=createClient();
    s.auth.getUser().then(async ({data})=>{
      if(!data.user){setLoading(false);return}
      const {data:profile}=await s.from('profiles').select('role').eq('id',data.user.id).maybeSingle();
      if(profile?.role==='admin'){
        setAllowed(true);
        const [{data:ps},{data:cs}]=await Promise.all([
          s.from('products').select('*,categories(name),product_images(*),product_variants(*)').order('created_at',{ascending:false}),
          s.from('categories').select('*').eq('active',true).order('sort_order')
        ]);
        setProducts(ps||[]);setCategories(cs||[]);
      }
      setLoading(false);
    });
  },[]);

  const adminLogin=async(e:React.FormEvent)=>{
    e.preventDefault();setLoginError('');
    const s=createClient();
    const {error}=await s.auth.signInWithPassword({email:adminEmail,password:adminPassword});
    if(error){setLoginError(error.message);return}
    const {data:{user}}=await s.auth.getUser();
    if(!user){setLoginError('Unable to verify the admin account.');return}
    const {data:profile}=await s.from('profiles').select('role').eq('id',user.id).maybeSingle();
    if(profile?.role!=='admin'){setLoginError('This account does not have administrator access.');await s.auth.signOut();return}
    setAllowed(true);
    const [{data:ps},{data:cs}]=await Promise.all([s.from('products').select('*,categories(name),product_images(*),product_variants(*)').order('created_at',{ascending:false}),s.from('categories').select('*').eq('active',true).order('sort_order')]);
    setProducts(ps||[]);setCategories(cs||[]);
  };

  const saveProduct=async(e:React.FormEvent)=>{
    e.preventDefault();setMessage('');setUploading(true);
    const s=createClient();
    const slug=(editing?.slug)||(`${form.name}`.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')+'-'+Date.now().toString(36));
    const payload={name:form.name,slug,description:form.description,category_id:form.category_id||null,selling_price:Number(form.selling_price),original_price:form.original_price?Number(form.original_price):null,sku:form.sku||null,featured:form.featured,new_arrival:form.new_arrival,active:true,archived_at:null};

    let productId=editing?.id;
    if(editing){
      const {error}=await s.from('products').update(payload).eq('id',editing.id);if(error){setUploading(false);setMessage(error.message);return}
    }else{
      const {data,error}=await s.from('products').insert(payload).select('id').single();
      if(error){setUploading(false);setMessage(error.message);return}productId=data.id;
    }

    if(imageFile){
      const ext=imageFile.name.split('.').pop()?.toLowerCase()||'jpg';
      const path=`${productId}/${Date.now()}.${ext}`;
      const {error:uploadError}=await s.storage.from('product-images').upload(path,imageFile,{cacheControl:'3600',upsert:false});
      if(uploadError){setUploading(false);setMessage(uploadError.message);return}
      const {data:url}=s.storage.from('product-images').getPublicUrl(path);
      await s.from('product_images').insert({product_id:productId,storage_path:path,public_url:url.publicUrl,alt_text:form.name,is_primary:true,sort_order:0});
    }

    const existing=editing?.product_variants?.find((v:any)=>v.size===form.size&&v.color===form.color);
    if(existing){
      await s.from('product_variants').update({stock_quantity:Number(form.stock)}).eq('id',existing.id);
    }else{
      await s.from('product_variants').upsert({product_id:productId,size:form.size||null,color:form.color||null,stock_quantity:Number(form.stock),low_stock_threshold:3},{onConflict:'product_id,size,color'});
    }

    setUploading(false);setEditing(null);setForm(blank);setImageFile(null);if(fileRef.current)fileRef.current.value='';setMessage(editing?'Product updated.':'Product added and published live.');await refresh();
  };

  const editProduct=(p:any)=>{
    const variant=p.product_variants?.[0];
    setEditing(p);setForm({name:p.name,description:p.description||'',category_id:p.category_id||'',selling_price:String(p.selling_price),original_price:p.original_price?String(p.original_price):'',sku:p.sku||'',size:variant?.size||'',color:variant?.color||'',stock:String(variant?.stock_quantity||0),featured:p.featured,new_arrival:p.new_arrival});window.scrollTo({top:0,behavior:'smooth'});
  };

  const deleteProduct=async(p:any)=>{
    if(!confirm(`Delete “${p.name}”? Existing order history will be preserved.`))return;
    const s=createClient();
    const {error}=await s.rpc('delete_product_safe',{p_product_id:p.id});
    if(error)setMessage(error.message);else{setMessage('Product deleted safely. Existing order history is preserved.');await refresh()}
  };

  if(loading)return <div className="min-h-[60vh] bg-[#f7f3eb] p-10">Loading admin dashboard…</div>;
  if(!allowed)return <div className="min-h-[72vh] bg-[#f1eadf] px-5 py-12"><div className="mx-auto max-w-md border border-[#ddd1c2] bg-[#fffdf8] p-7 shadow-[0_20px_60px_rgba(70,55,40,.10)] sm:p-9"><p className="text-xs uppercase tracking-[.18em] text-[#a76570]">Private workspace</p><h1 className="mt-2 font-serif text-4xl">Admin login</h1><p className="mt-3 text-sm leading-6 text-[#777068]">Sign in with the Jaivika owner account.</p><form onSubmit={adminLogin} className="mt-7 space-y-4"><label className="block text-xs uppercase tracking-[.12em] text-[#57504a]">Email<input required type="email" value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} className="mt-2 w-full border border-[#d5c7b5] bg-white px-4 py-3 text-sm normal-case"/></label><label className="block text-xs uppercase tracking-[.12em] text-[#57504a]">Password<input required type="password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} className="mt-2 w-full border border-[#d5c7b5] bg-white px-4 py-3 text-sm"/></label><button className="w-full bg-[#24211f] px-5 py-4 text-xs uppercase tracking-[.14em] text-white">Open admin dashboard</button>{loginError&&<p className="border border-[#dfcda8] bg-[#fbf5e8] px-4 py-3 text-sm text-[#7d5d39]">{loginError}</p>}</form></div></div>;

  const active=products.filter(p=>p.active&&!p.archived_at).length;
  const low=products.filter(p=>p.product_variants?.some((v:any)=>v.stock_quantity>0&&v.stock_quantity<=3)).length;
  const out=products.filter(p=>p.product_variants?.every((v:any)=>v.stock_quantity<=0)).length;

  return <div className="min-h-screen bg-[#f7f3eb]">
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="flex items-end justify-between"><div><p className="text-xs uppercase tracking-[.18em] text-[#a76570]">Private workspace</p><h1 className="mt-2 font-serif text-5xl">Jaivika Admin</h1></div><span className="rounded-full bg-[#e7efe5] px-3 py-2 text-xs text-[#58705b]">Secure</span></div>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{[['Total products',products.length],['Active',active],['Low stock',low],['Out of stock',out]].map(([l,v])=><div key={String(l)} className="border border-[#e1d7c8] bg-white p-5"><p className="text-xs uppercase tracking-[.12em] text-[#777068]">{l}</p><p className="mt-2 font-serif text-4xl">{v}</p></div>)}</div>
      {message&&<p className="mt-5 border border-[#dfcda8] bg-[#fffaf0] px-5 py-4 text-sm text-[#7d5d39]">{message}</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={saveProduct} className="h-fit border border-[#e1d7c8] bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-serif text-3xl">{editing?'Edit product':'Add product'}</h2>{editing&&<button type="button" onClick={()=>{setEditing(null);setForm(blank)}} className="text-xs underline">Cancel</button>}</div>
          <div className="mt-5 space-y-3">
            <input required placeholder="Product name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/>
            <textarea required placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="min-h-24 w-full border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/>
            <select required value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})} className="w-full border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm text-[#24211f]"> <option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <div className="grid grid-cols-2 gap-3"><input required type="number" step="0.01" placeholder="Selling price" value={form.selling_price} onChange={e=>setForm({...form,selling_price:e.target.value})} className="border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/><input type="number" step="0.01" placeholder="Original price" value={form.original_price} onChange={e=>setForm({...form,original_price:e.target.value})} className="border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/></div>
            <input placeholder="SKU" value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="w-full border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/>
            <div className="grid grid-cols-3 gap-2"><input placeholder="Size / Free" value={form.size} onChange={e=>setForm({...form,size:e.target.value})} className="border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/><input placeholder="Color" value={form.color} onChange={e=>setForm({...form,color:e.target.value})} className="border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/><input required type="number" min="0" placeholder="Stock" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} className="border border-[#ddd1c2] bg-[#fffdf8] px-3 py-3 text-sm"/></div>
            <label className="block border border-dashed border-[#d3c5b3] px-3 py-4 text-xs uppercase tracking-[.12em] text-[#777068]">Product image<input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>setImageFile(e.target.files?.[0]||null)} className="mt-2 block w-full text-xs"/></label>
            <label className="flex gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/>Featured product</label>
            <button disabled={uploading} className="w-full bg-[#24211f] px-5 py-4 text-xs uppercase tracking-[.14em] text-white disabled:opacity-50">{uploading?'Saving…':editing?'Update product':'Publish product'}</button>
          </div>
        </form>
        <div className="overflow-x-auto border border-[#e1d7c8] bg-white">
          <table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-[#e1d7c8] text-xs uppercase tracking-[.12em] text-[#777068]"><tr><th className="p-4">Product</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{products.map(p=>{const stock=p.product_variants?.reduce((n:number,v:any)=>n+(v.stock_quantity||0),0)||0;const image=p.product_images?.find((i:any)=>i.is_primary)||p.product_images?.[0];return <tr key={p.id} className="border-b border-[#eee7dc]"><td className="p-4"><div className="flex items-center gap-3">{image&&<img src={image.public_url} alt={p.name} className="h-14 w-12 object-cover"/>}<div><strong>{p.name}</strong><br/><span className="text-xs text-[#777068]">{p.categories?.name||'Uncategorized'}</span></div></div></td><td className="p-4">₹{Number(p.selling_price).toLocaleString('en-IN')}</td><td className="p-4"><span className={stock<=3?'text-[#a76570]':''}>{stock}</span></td><td className="p-4 text-right"><button onClick={()=>editProduct(p)} className="mr-4 text-xs underline">Edit</button><button onClick={()=>deleteProduct(p)} className="text-xs text-[#9a4d57] underline">Delete</button></td></tr>})}</tbody></table>
        </div>
      </div>
    </div>
  </div>;
}
