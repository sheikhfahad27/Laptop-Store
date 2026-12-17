import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import {Routes,Route,Link,Outlet,useNavigate,useLocation,useParams} from 'react-router-dom';
import {api,money,imagePath} from './api';
import Chatbot from './components/Chatbot';

const Store=createContext(null);
const useStore=()=>useContext(Store);

function App(){
 const [user,setUser]=useState(null);
 const [cart,setCart]=useState([]);
 const [categories,setCategories]=useState([]);
 const [toast,setToast]=useState('');

 const refresh=async()=>{
  try{
   const [me,c,ca]=await Promise.all([
    api('/auth/me'),
    api('/cart'),
    api('/categories')
   ]);
   setUser(me.user);
   setCart(c.items||[]);
   setCategories(ca);
  }catch{
   setUser(null);
  }
 };

 useEffect(()=>{refresh()},[]);

 const notify=m=>{
  setToast(m);
  setTimeout(()=>setToast(''),2800);
 };

 const add=async(id,quantity=1)=>{
  const r=await api('/cart/items',{
   method:'POST',
   body:JSON.stringify({productId:id,quantity})
  });
  setCart(r.items);
  notify('Added to your cart.');
 };

 const value={user,setUser,cart,setCart,categories,refresh,notify,add};

 return <Store.Provider value={value}>
  <Header/>
  <main>
   <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/product/:id" element={<ProductDetails/>}/>
    <Route path="/cart" element={<Cart/>}/>
    <Route path="/checkout" element={<Checkout/>}/>
    <Route path="/success/:number" element={<Success/>}/>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route path="/my-orders" element={<MyOrders/>}/>
    <Route path="/track-order" element={<TrackOrder/>}/>
    <Route path="/admin" element={<AdminLayout/>}>
     <Route index element={<Dashboard/>}/>
     <Route path="products" element={<AdminProducts/>}/>
     <Route path="categories" element={<AdminCategories/>}/>
     <Route path="orders" element={<AdminOrders/>}/>
    </Route>
    <Route path="*" element={
     <div className="container py-5">
      <h2>Page not found</h2>
      <Link to="/">Back to shop</Link>
     </div>
    }/>
   </Routes>
  </main>
  <Footer/>
    {toast&&<div className="toast-message">
   <i className="bi bi-check-circle-fill me-2"/>{toast}
  </div>}

  <Chatbot />

 </Store.Provider>;
}

function Header(){
 const {user,cart,setUser,setCart}=useStore();
 const [q,setQ]=useState('');
 const nav=useNavigate();

 const logout=async()=>{
  try{
   await api('/auth/logout',{method:'POST'});
  }catch{}

  sessionStorage.removeItem('authToken');
  setUser(null);
  setCart([]);
  nav('/');
 };

 return <header className="site-header">
  <div className="container nav-wrap">
   <Link to="/" className="brand">
    <span className="brand-mark"><i className="bi bi-laptop"/></span>
    Laptop<span>Store</span>
   </Link>

   <form className="search-box" onSubmit={e=>{
    e.preventDefault();
    nav(`/?search=${encodeURIComponent(q)}`);
   }}>
    <i className="bi bi-search"/>
    <input value={q} onChange={e=>setQ(e.target.value)}
     placeholder="Search products, brands and more..."/>
    <button>Search</button>
   </form>

   <div className="nav-actions">
    <Link to="/cart" className="icon-link">
     <i className="bi bi-bag"/>
     <span>Cart</span>
     <b className="cart-count">{cart.reduce((n,x)=>n+x.quantity,0)}</b>
    </Link>

    {user?
     <div className="dropdown">
      <button className="icon-link dropdown-toggle" data-bs-toggle="dropdown">
       <i className="bi bi-person-circle"/>
       <span>{user.fullName.split(' ')[0]}</span>
      </button>
      <ul className="dropdown-menu dropdown-menu-end">
       <li><span className="dropdown-item-text small text-muted">{user.email}</span></li>
       {user.role==='Admin'&&
        <li><Link className="dropdown-item" to="/admin">Admin dashboard</Link></li>}
       <li><Link className="dropdown-item" to="/my-orders">My orders</Link></li>
       <li><button className="dropdown-item" onClick={logout}>Sign out</button></li>
      </ul>
     </div>
     :
     <Link className="icon-link" to="/login">
      <i className="bi bi-person"/><span>Sign in</span>
     </Link>
    }
   </div>
  </div>

  <div className="category-strip">
   <div className="container d-flex gap-4 overflow-auto">
    <Link to="/">Shop all</Link>
    <Link to="/track-order">Track order</Link>
    <Link to="/?category=1">Business Laptops</Link>
    <Link to="/?category=2">Gaming Laptops</Link>
    <Link to="/?category=3">Student Laptops</Link>
    <Link to="/?category=4">Apple MacBooks</Link>
    <span className="ms-auto d-none d-md-inline">
     Free delivery on orders over Rs. 50,000
    </span>
   </div>
  </div>
 </header>;
}

function Footer(){
 return <footer className="footer">
  <div className="container footer-inner">
   <div>
    <Link to="/" className="brand text-white">Laptop<span>Store</span></Link>
    <p>Find the right laptop for work, study and play.</p>
   </div>
   <div className="footer-links">
    <Link to="/">Shop</Link>
    <Link to="/my-orders">My orders</Link>
    <Link to="/track-order">Track order</Link>
    <Link to="/cart">Shopping cart</Link>
   </div>
   <small>© {new Date().getFullYear()} Laptop Store. All rights reserved.</small>
  </div>
 </footer>;
}

function ProductCard({p}){
 const {add}=useStore();

 return <article className="product-card">
  <Link to={`/product/${p.id}`} className="product-image">
   <img src={imagePath(p.imageUrl)} alt={p.name}/>
   {p.isFeatured===1||p.isFeatured===true?
    <span className="product-tag">Featured</span>:null}
  </Link>
  <div className="product-info">
   <small>{p.categoryName||'Essentials'}</small>
   <Link to={`/product/${p.id}`} className="product-name">{p.name}</Link>
   <div className="d-flex justify-content-between align-items-center mt-2">
    <strong>{money(p.price)}</strong>
    <button className="add-btn" disabled={p.stock<=0}
     onClick={()=>add(p.id)} aria-label="Add to cart">
     <i className="bi bi-plus-lg"/>
    </button>
   </div>
   <small className={p.stock<=5?'text-warning-emphasis':''}>
    {p.stock>0?`${p.stock} in stock`:'Out of stock'}
   </small>
  </div>
 </article>;
}

function Home(){
 const [products,setProducts]=useState([]);
 const [loading,setLoading]=useState(true);
 const [sort,setSort]=useState('featured');
 const [category,setCategory]=useState('');
 const [search,setSearch]=useState('');
 const loc=useLocation();
 const {categories}=useStore();

 useEffect(()=>{
  const p=new URLSearchParams(loc.search);
  setSearch(p.get('search')||'');
  setCategory(p.get('category')||'');
 },[loc.search]);

 useEffect(()=>{
  setLoading(true);
  const params=new URLSearchParams();
  if(search)params.set('search',search);
  if(category)params.set('categoryId',category);
  if(sort!=='featured')params.set('sort',sort);

  api(`/products?${params}`)
   .then(setProducts)
   .catch(console.error)
   .finally(()=>setLoading(false));
 },[search,category,sort]);

 return <>
  <section className="hero">
   <div className="container hero-content">
    <div className="hero-copy">
     <span className="eyebrow">LAPTOP STORE • PAKISTAN</span>
     <h1>Find your next<br/><em>powerful laptop.</em></h1>
     <p>Explore trusted laptop brands, compare specifications and find a machine that fits your needs.</p>
     <a href="#products" className="btn btn-light btn-lg rounded-pill px-4">
      Explore collection <i className="bi bi-arrow-down-right ms-2"/>
     </a>
    </div>
    <div className="hero-art">
     <div className="hero-orbit orbit-one"/>
     <div className="hero-orbit orbit-two"/>
     <div className="hero-product"><i className="bi bi-laptop"/></div>
     <div className="hero-note">DESIGNED FOR<br/>EVERYDAY <b>✳</b></div>
    </div>
   </div>
  </section>

  <section className="container section-space" id="products">
   <div className="section-heading">
    <div>
     <span className="eyebrow">SHOP BY CATEGORY</span>
     <h2>{search?`Search: ${search}`:'Explore our laptops'}</h2>
     <p>Business, gaming, student and premium laptops in one place.</p>
    </div>
    <select className="form-select sort-select" value={sort}
     onChange={e=>setSort(e.target.value)}>
     <option value="featured">Featured first</option>
     <option value="newest">Newest</option>
     <option value="price_asc">Price: low to high</option>
     <option value="price_desc">Price: high to low</option>
    </select>
   </div>

   <div className="category-pills">
    <button className={!category?'active':''} onClick={()=>setCategory('')}>All</button>
    {categories.map(c=>
     <button key={c.id} className={category===String(c.id)?'active':''}
      onClick={()=>setCategory(String(c.id))}>{c.name}</button>
    )}
   </div>

   {loading?
    <div className="py-5 text-center">Loading products...</div>
    :
    products.length?
     <div className="product-grid">
      {products.map(p=><ProductCard key={p.id} p={p}/>)}
     </div>
     :
     <div className="empty-state">
      <i className="bi bi-search"/>
      <h4>No products found</h4>
      <p>Try another search or category.</p>
      <button className="btn btn-dark" onClick={()=>{setCategory('');setSearch('')}}>Clear filters</button>
     </div>
   }
  </section>

  <section className="container promo-band">
   <div>
    <span className="eyebrow">WHY SHOP WITH US</span>
    <h2>Power your work.<br/>Fuel your ideas.</h2>
    <p>Quality laptops, clear specifications and convenient ordering.</p>
   </div>
   <div className="promo-symbol">✳</div>
  </section>
 </>;
}

function ProductDetails(){
 const {id}=useParams();
 const [data,setData]=useState(null);
 const [qty,setQty]=useState(1);
 const {add}=useStore();

 useEffect(()=>{
  api(`/products/${id}`).then(setData).catch(()=>setData(false));
 },[id]);

 if(data===false)return <div className="container py-5">Product not found.</div>;
 if(!data)return <div className="container py-5">Loading...</div>;

 const p=data.product;

 return <div className="container section-space">
  <div className="breadcrumbs">
   <Link to="/">Shop</Link> / {p.categoryName} / {p.name}
  </div>
  <div className="detail-layout">
   <div className="detail-image">
    <img src={imagePath(p.imageUrl)} alt={p.name}/>
   </div>
   <div className="detail-copy">
    <span className="eyebrow">{p.categoryName}</span>
    <h1>{p.name}</h1>
    <h3>{money(p.price)}</h3>
    <p>{p.description}</p>
    <p className="stock-line">
     <i className="bi bi-check-circle me-2"/>
     {p.stock>0?`${p.stock} available in stock`:'Currently out of stock'}
    </p>
    <div className="d-flex align-items-center gap-3 my-4">
     <div className="quantity-control">
      <button onClick={()=>setQty(Math.max(1,qty-1))}>−</button>
      <span>{qty}</span>
      <button onClick={()=>setQty(Math.min(p.stock,qty+1))}>+</button>
     </div>
     <button className="btn btn-primary rounded-pill px-4 py-3 flex-grow-1"
      disabled={!p.stock} onClick={()=>add(p.id,qty)}>
      Add to cart <i className="bi bi-bag-plus ms-2"/>
     </button>
    </div>
    <div className="detail-perks">
     <span><i className="bi bi-truck"/> Secure delivery</span>
     <span><i className="bi bi-shield-check"/> Quality assured</span>
     <span><i className="bi bi-arrow-repeat"/> Easy returns</span>
    </div>
   </div>
  </div>

  {data.related.length>0&&<>
   <h3 className="mt-5 mb-4">You may also like</h3>
   <div className="product-grid">
    {data.related.map(x=><ProductCard key={x.id} p={x}/>)}
   </div>
  </>}
 </div>;
}

function Cart(){
 const {cart,setCart}=useStore();
 const nav=useNavigate();

 const update=async(id,q)=>{
  const r=await api(`/cart/items/${id}`,{
   method:'PATCH',
   body:JSON.stringify({quantity:q})
  });
  setCart(r.items);
 };

 const remove=async id=>{
  const r=await api(`/cart/items/${id}`,{method:'DELETE'});
  setCart(r.items);
 };

 const total=cart.reduce((n,x)=>n+x.price*x.quantity,0);

 return <div className="container section-space">
  <div className="page-title">
   <span className="eyebrow">YOUR SELECTION</span>
   <h1>Shopping cart</h1>
   <p>{cart.length} product type(s) in your cart</p>
  </div>

  {!cart.length?
   <div className="empty-state">
    <i className="bi bi-bag"/>
    <h3>Your cart is waiting</h3>
    <p>Choose a laptop that works for you.</p>
    <Link to="/" className="btn btn-primary rounded-pill px-4">Continue shopping</Link>
   </div>
   :
   <div className="cart-layout">
    <div className="cart-items">
     {cart.map(x=><div className="cart-item" key={x.productId}>
      <img src={imagePath(x.imageUrl)} alt=""/>
      <div className="cart-item-main">
       <Link to={`/product/${x.productId}`}>{x.productName}</Link>
       <small>{money(x.price)} each</small>
       <div className="quantity-control mt-2">
        <button onClick={()=>update(x.productId,x.quantity-1)}>−</button>
        <span>{x.quantity}</span>
        <button onClick={()=>update(x.productId,x.quantity+1)}>+</button>
       </div>
      </div>
      <div className="cart-item-end">
       <strong>{money(x.price*x.quantity)}</strong>
       <button onClick={()=>remove(x.productId)} aria-label="Remove">
        <i className="bi bi-trash"/>
       </button>
      </div>
     </div>)}
    </div>

    <aside className="summary-card">
     <h4>Order summary</h4>
     <div><span>Subtotal</span><b>{money(total)}</b></div>
     <div><span>Shipping</span><b>{total>=50000?'Free':'Calculated at checkout'}</b></div>
     <hr/>
     <div className="summary-total">
      <span>Total</span><strong>{money(total)}</strong>
     </div>
     <button className="btn btn-primary w-100 rounded-pill py-3 mt-3"
      onClick={()=>nav('/checkout')}>
      Proceed to checkout <i className="bi bi-arrow-right ms-2"/>
     </button>
     <Link to="/" className="continue-link">Continue shopping</Link>
    </aside>
   </div>
  }
 </div>;
}

function Checkout(){
 const {cart,setCart,user,notify}=useStore();
 const nav=useNavigate();
 const [busy,setBusy]=useState(false);

 const [form,setForm]=useState({
  customerName:user?.fullName||'',
  customerEmail:user?.email||'',
  phone:'',
  shippingAddress:'',
  city:''
 });

 useEffect(()=>{
  setForm(f=>({
   ...f,
   customerName:user?.fullName||f.customerName,
   customerEmail:user?.email||f.customerEmail
  }));
 },[user]);

 const total=cart.reduce((n,x)=>n+x.price*x.quantity,0);
 const change=e=>setForm({...form,[e.target.name]:e.target.value});

 const submit=async e=>{
  e.preventDefault();
  setBusy(true);
  try{
   const o=await api('/orders',{
    method:'POST',
    body:JSON.stringify(form)
   });
   setCart([]);
   nav(`/success/${o.orderNumber}`);
  }catch(e){
   notify(e.message);
  }finally{
   setBusy(false);
  }
 };

 if(!cart.length)return <div className="container section-space empty-state">
  <h3>Your cart is empty</h3>
  <Link to="/" className="btn btn-primary">Shop now</Link>
 </div>;

 return <div className="container section-space">
  <div className="page-title">
   <span className="eyebrow">ALMOST THERE</span>
   <h1>Checkout</h1>
   <p>Complete your delivery details below.</p>
  </div>

  <div className="checkout-layout">
   <form className="form-panel" onSubmit={submit}>
    <h4>Shipping information</h4>
    <div className="row g-3">
     <Field label="Full name" name="customerName" value={form.customerName} onChange={change}/>
     <Field label="Email address" name="customerEmail" type="email" value={form.customerEmail} onChange={change}/>
     <Field label="Phone number" name="phone" value={form.phone} onChange={change}/>
     <Field label="City" name="city" value={form.city} onChange={change}/>
     <div className="col-12">
      <label className="form-label">Shipping address</label>
      <textarea className="form-control" rows="3" required
       name="shippingAddress" value={form.shippingAddress} onChange={change}/>
     </div>
    </div>
    <button className="btn btn-primary rounded-pill px-5 py-3 mt-4" disabled={busy}>
     {busy?'Placing order...':'Place order'}
     <i className="bi bi-arrow-right ms-2"/>
    </button>
   </form>

   <aside className="summary-card">
    <h4>Your order</h4>
    {cart.map(x=><div className="mini-order" key={x.productId}>
     <span>{x.productName} × {x.quantity}</span>
     <b>{money(x.price*x.quantity)}</b>
    </div>)}
    <hr/>
    <div className="summary-total">
     <span>Total</span><strong>{money(total)}</strong>
    </div>
    <small className="text-muted d-block mt-3">
     Payment method: Cash on delivery / arrange payment with store.
    </small>
   </aside>
  </div>
 </div>;
}

function Field({label,name,value,onChange,type='text'}){
 return <div className="col-md-6">
  <label className="form-label">{label}</label>
  <input className="form-control" required type={type}
   name={name} value={value} onChange={onChange}/>
 </div>;
}

function Success(){
 const {number}=useParams();

 return <div className="container section-space">
  <div className="success-card">
   <div className="success-icon"><i className="bi bi-check-lg"/></div>
   <span className="eyebrow">ORDER CONFIRMED</span>
   <h1>Thank you for your order!</h1>
   <p>Your order has been placed successfully.</p>
   <div className="order-number">Order number <b>{number}</b></div>
   <Link to="/" className="btn btn-primary rounded-pill px-4 mt-4">Continue shopping</Link>
  </div>
 </div>;
}

function Auth({mode}){
 const register=mode==='register';
 const {setUser,notify}=useStore();
 const nav=useNavigate();

 const [form,setForm]=useState({
  fullName:'',
  email:'',
  password:'',
  confirmPassword:''
 });

 const [busy,setBusy]=useState(false);
 const change=e=>setForm({...form,[e.target.name]:e.target.value});

 const submit=async e=>{
  e.preventDefault();
  setBusy(true);

  try{
   const r=await api(`/auth/${mode}`,{
    method:'POST',
    body:JSON.stringify(form)
   });
console.log('LOGIN RESPONSE:', r);
console.log('TOKEN:', r.token);
   // JWT token save
   sessionStorage.setItem('authToken',r.token);

   setUser(r.user);
   nav(r.user.role==='Admin'?'/admin':'/');
  }catch(e){
   notify(e.message);
  }finally{
   setBusy(false);
  }
 };

 return <div className="auth-wrap">
  <form className="auth-card" onSubmit={submit}>
   <span className="eyebrow">WELCOME TO LAPTOP STORE</span>
   <h1>{register?'Create your account':'Welcome back'}</h1>
   <p>{register?
    'Create an account to order laptops and track your purchases.':
    'Sign in to continue to your account.'}
   </p>

   {register&&<div className="mb-3">
    <label className="form-label">Full name</label>
    <input className="form-control" name="fullName" required
     value={form.fullName} onChange={change}/>
   </div>}

   <div className="mb-3">
    <label className="form-label">Email address</label>
    <input className="form-control" type="email" name="email"
     required value={form.email} onChange={change}/>
   </div>

   <div className="mb-3">
    <label className="form-label">Password</label>
    <input className="form-control" type="password" minLength="6"
     name="password" required value={form.password} onChange={change}/>
   </div>

   {register&&<div className="mb-3">
    <label className="form-label">Confirm password</label>
    <input className="form-control" type="password"
     name="confirmPassword" required value={form.confirmPassword}
     onChange={change}/>
   </div>}

   <button className="btn btn-primary w-100 rounded-pill py-3 mt-2" disabled={busy}>
    {busy?'Please wait...':register?'Create account':'Sign in'}
   </button>

   <div className="auth-switch">
    {register?'Already have an account?':'New to Laptop Store?'}
    {' '}
    <Link to={register?'/login':'/register'}>
     {register?'Sign in':'Create an account'}
    </Link>
   </div>

   {!register&&<div className="demo-hint">
    Demo admin: admin@simpleshop.com / Admin@123<br/>
    Demo customer: customer@simpleshop.com / User@123
   </div>}
  </form>
 </div>;
}

function MyOrders(){
 const {user}=useStore();
 const [orders,setOrders]=useState([]);
 const [err,setErr]=useState('');

 useEffect(()=>{
  api('/orders/mine').then(setOrders).catch(e=>setErr(e.message));
 },[]);

 if(!user)return <div className="container section-space empty-state">
  <h3>Please sign in to view your orders.</h3>
  <Link to="/login" className="btn btn-primary">Sign in</Link>
 </div>;

 return <div className="container section-space">
  <div className="page-title">
   <span className="eyebrow">YOUR ACCOUNT</span>
   <h1>My orders</h1>
  </div>

  {err?<p>{err}</p>:
   !orders.length?
    <div className="empty-state">
     <h4>No orders yet</h4>
     <Link to="/" className="btn btn-primary">Explore products</Link>
    </div>
    :
    <div className="table-responsive data-panel">
     <table className="table align-middle">
      <thead><tr>
       <th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th>
      </tr></thead>
      <tbody>
       {orders.map(o=><tr key={o.Id}>
        <td><b>{o.OrderNumber}</b></td>
        <td>{new Date(o.CreatedAt).toLocaleDateString()}</td>
        <td>{o.items.length}</td>
        <td>{money(o.TotalAmount)}</td>
        <td><Status value={o.Status}/></td>
       </tr>)}
      </tbody>
     </table>
    </div>
  }
 </div>;
}


function TrackOrder(){
 const [orderNumber,setOrderNumber]=useState('');
 const [email,setEmail]=useState('');
 const [order,setOrder]=useState(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);

 const track=async(e)=>{
  e.preventDefault();
  setBusy(true);
  setError('');
  setOrder(null);

  try{
   const result=await api('/orders/track',{
    method:'POST',
    body:JSON.stringify({
     orderNumber,
     customerEmail:email
    })
   });

   setOrder(result.order);
  }catch(e){
   setError(e.message);
  }finally{
   setBusy(false);
  }
 };

 return <div className="container section-space">
  <div className="page-title">
   <span className="eyebrow">ORDER INFORMATION</span>
   <h1>Track your order</h1>
   <p>Enter your order number and email to check your order status.</p>
  </div>

  <div className="data-panel p-4 mb-4">
   <form onSubmit={track}>
    <div className="row g-3">
     <div className="col-md-6">
      <label className="form-label">Order Number</label>
      <input
       className="form-control"
       value={orderNumber}
       onChange={e=>setOrderNumber(e.target.value)}
       placeholder="e.g. ORD-12345"
       required
      />
     </div>

     <div className="col-md-6">
      <label className="form-label">Email Address</label>
      <input
       type="email"
       className="form-control"
       value={email}
       onChange={e=>setEmail(e.target.value)}
       placeholder="Enter checkout email"
       required
      />
     </div>

     <div className="col-12">
      <button className="btn btn-primary" disabled={busy}>
       {busy?'Searching...':'Track Order'}
      </button>
     </div>
    </div>
   </form>
  </div>

  {error&&<div className="alert alert-danger">{error}</div>}

  {order&&<div className="data-panel p-4">
   <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
    <div>
     <span className="eyebrow">ORDER DETAILS</span>
     <h3>{order.orderNumber}</h3>
    </div>
    <Status value={order.status}/>
   </div>

   <div className="row g-3 mb-4">
    <div className="col-md-6">
     <strong>Customer</strong>
     <p>{order.customerName}</p>
    </div>
    <div className="col-md-6">
     <strong>Order Date</strong>
     <p>{new Date(order.createdAt).toLocaleDateString()}</p>
    </div>
    <div className="col-md-6">
     <strong>Shipping Address</strong>
     <p>{order.shippingAddress}, {order.city}</p>
    </div>
    <div className="col-md-6">
     <strong>Total Amount</strong>
     <p>{money(order.totalAmount)}</p>
    </div>
   </div>

   <h5 className="mb-3">Ordered Products</h5>

   <div className="table-responsive">
    <table className="table align-middle">
     <thead>
      <tr>
       <th>Product</th>
       <th>Price</th>
       <th>Quantity</th>
       <th>Subtotal</th>
      </tr>
     </thead>
     <tbody>
      {order.items.map(item=><tr key={item.Id}>
       <td>
  <div className="d-flex align-items-center gap-3">
    <img
      src={imagePath(item.ImageUrl)}
      alt={item.ProductName}
      style={{
        width: '75px',
        height: '65px',
        objectFit: 'contain',
        borderRadius: '8px'
      }}
    />
    <strong>{item.ProductName}</strong>
  </div>
</td>
       <td>{money(item.UnitPrice)}</td>
       <td>{item.Quantity}</td>
       <td>{money(Number(item.UnitPrice)*item.Quantity)}</td>
      </tr>)}
     </tbody>
    </table>
   </div>
  </div>}
 </div>;
}


function Status({value}){
 return <span className={`status status-${String(value).toLowerCase()}`}>{value}</span>;
}

function AdminLayout(){
 const {user}=useStore();
 const loc=useLocation();

 if(!user)return <div className="container section-space empty-state">
  <h3>Admin sign in required</h3>
  <Link to="/login" className="btn btn-primary">Sign in</Link>
 </div>;

 if(user.role!=='Admin')return <div className="container section-space">
  You do not have permission to view this page.
 </div>;

 return <div className="admin-shell">
  <aside className="admin-sidebar">
   <div className="admin-brand">
    LAPTOP<span>STORE</span>
    <small>STORE MANAGEMENT</small>
   </div>
   <div className="admin-nav-label">WORKSPACE</div>
   <Link className={loc.pathname==='/admin'?'active':''} to="/admin">
    <i className="bi bi-grid"/> Overview
   </Link>
   <Link className={loc.pathname.includes('products')?'active':''} to="/admin/products">
    <i className="bi bi-box-seam"/> Products
   </Link>
   <Link className={loc.pathname.includes('categories')?'active':''} to="/admin/categories">
    <i className="bi bi-tags"/> Categories
   </Link>
   <Link className={loc.pathname.includes('orders')?'active':''} to="/admin/orders">
    <i className="bi bi-receipt"/> Orders
   </Link>
   <Link to="/"><i className="bi bi-arrow-left"/> Back to store</Link>
  </aside>

  <section className="admin-main">
   <div className="admin-topbar">
    <div>
     <span className="eyebrow">STORE MANAGEMENT</span>
     <h2>Admin workspace</h2>
    </div>
    <span className="admin-user">
     <i className="bi bi-person-circle me-2"/>{user.fullName}
    </span>
   </div>
   <div className="admin-content"><Outlet/></div>
  </section>
 </div>;
}

function Dashboard(){
 const [d,setD]=useState(null);

 useEffect(()=>{
  api('/admin/dashboard').then(setD).catch(console.error);
 },[]);

 if(!d)return <div>Loading dashboard...</div>;

 const stats=[
  ['Total revenue',money(d.totalRevenue),'bi-currency-dollar'],
  ['Orders',d.totalOrders,'bi-receipt'],
  ['Products',d.totalProducts,'bi-box-seam'],
  ['Pending orders',d.pendingOrders,'bi-clock'],
  ['Customers',d.totalCustomers,'bi-people']
 ];

 return <>
  <div className="admin-page-heading">
   <div><h3>Overview</h3><p>Here is what is happening in your store.</p></div>
  </div>

  <div className="stats-grid">
   {stats.map(s=><div className="stat-card" key={s[0]}>
    <span>{s[0]}</span>
    <i className={`bi ${s[2]}`}/>
    <strong>{s[1]}</strong>
   </div>)}
  </div>

  <div className="admin-panels">
   <div className="admin-panel">
    <div className="panel-heading">
     <h5>Recent orders</h5>
     <Link to="/admin/orders">View all</Link>
    </div>
    <div className="table-responsive">
     <table className="table">
      <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>
       {d.recentOrders.map(o=><tr key={o.Id}>
        <td>{o.OrderNumber}</td>
        <td>{o.CustomerName}</td>
        <td>{money(o.TotalAmount)}</td>
        <td><Status value={o.Status}/></td>
       </tr>)}
      </tbody>
     </table>
    </div>
   </div>

   <div className="admin-panel">
    <div className="panel-heading">
     <h5>Low stock alert</h5>
     <span className="badge text-bg-warning">{d.lowStockProducts.length}</span>
    </div>
    {d.lowStockProducts.length?
     d.lowStockProducts.map(p=><div className="low-stock-row" key={p.id}>
      <img src={imagePath(p.imageUrl)}/>
      <span>{p.name}</span>
      <b>{p.stock} left</b>
     </div>)
     :
     <p className="text-muted">All products have healthy stock.</p>
    }
   </div>
  </div>
 </>;
}

function AdminProducts(){
 const [items,setItems]=useState([]);
 const [cats,setCats]=useState([]);
 const [editing,setEditing]=useState(null);
 const [msg,setMsg]=useState('');

 const blank={
  name:'',
  description:'',
  price:'',
  stock:0,
  categoryId:'',
  isFeatured:false,
  image:null
 };

 const [form,setForm]=useState(blank);

 const load=()=>Promise.all([
  api('/admin/products'),
  api('/admin/categories')
 ]).then(([p,c])=>{
  setItems(p);
  setCats(c);
 });

 useEffect(()=>{
  load().catch(e=>setMsg(e.message));
 },[]);

 const change=e=>setForm({
  ...form,
  [e.target.name]:
   e.target.type==='checkbox'?e.target.checked:
   e.target.type==='file'?e.target.files[0]:
   e.target.value
 });

 const save=async e=>{
  e.preventDefault();
  try{
   const fd=new FormData();
   Object.entries(form).forEach(([k,v])=>{
    if(v!==null&&v!==undefined)
     fd.append(k,k==='isFeatured'?String(v):v);
   });

   await api(editing?`/admin/products/${editing}`:'/admin/products',{
    method:editing?'PUT':'POST',
    body:fd
   });

   setForm(blank);
   setEditing(null);
   setMsg('Product saved.');
   await load();
  }catch(e){
   setMsg(e.message);
  }
 };

 const edit=p=>{
  setEditing(p.id);
  setForm({
   name:p.name,
   description:p.description,
   price:p.price,
   stock:p.stock,
   categoryId:p.categoryId,
   isFeatured:!!p.isFeatured,
   image:null
  });
 };

 const del=async id=>{
  if(!confirm('Delete this product?'))return;
  try{
   await api(`/admin/products/${id}`,{method:'DELETE'});
   load();
  }catch(e){
   setMsg(e.message);
  }
 };

 return <>
  <div className="admin-page-heading">
   <div><h3>Products</h3><p>Add, update and manage your store inventory.</p></div>
  </div>

  {msg&&<div className="alert alert-info">{msg}</div>}

  <div className="admin-panel mb-4">
   <h5>{editing?'Edit product':'Add a product'}</h5>
   <form onSubmit={save}>
    <div className="row g-3">
     <Field label="Product name" name="name" value={form.name} onChange={change}/>
     <Field label="Price" name="price" type="number" value={form.price} onChange={change}/>
     <Field label="Stock" name="stock" type="number" value={form.stock} onChange={change}/>

     <div className="col-md-6">
      <label className="form-label">Category</label>
      <select className="form-select" name="categoryId" required
       value={form.categoryId} onChange={change}>
       <option value="">Choose category</option>
       {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
     </div>

     <div className="col-12">
      <label className="form-label">Description</label>
      <textarea className="form-control" name="description" rows="2"
       value={form.description} onChange={change}/>
     </div>

     <div className="col-md-6">
      <label className="form-label">Product image</label>
      <input className="form-control" type="file" accept="image/*"
       name="image" onChange={change}/>
     </div>

     <div className="col-md-6 d-flex align-items-end">
      <div className="form-check mb-2">
       <input className="form-check-input" type="checkbox"
        name="isFeatured" checked={form.isFeatured} onChange={change}/>
       <label className="form-check-label">Featured product</label>
      </div>
     </div>
    </div>

    <button className="btn btn-primary mt-3">
     {editing?'Update product':'Add product'}
    </button>

    {editing&&<button type="button" className="btn btn-light mt-3 ms-2"
     onClick={()=>{setEditing(null);setForm(blank)}}>
     Cancel
    </button>}
   </form>
  </div>

  <div className="admin-panel">
   <div className="panel-heading"><h5>All products ({items.length})</h5></div>
   <div className="table-responsive">
    <table className="table align-middle">
     <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
     <tbody>
      {items.map(p=><tr key={p.id}>
       <td><div className="table-product">
        <img src={imagePath(p.imageUrl)}/>
        <span>{p.name}</span>
       </div></td>
       <td>{p.categoryName}</td>
       <td>{money(p.price)}</td>
       <td>{p.stock}</td>
       <td>
        <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>edit(p)}>Edit</button>
        <button className="btn btn-sm btn-outline-danger" onClick={()=>del(p.id)}>Delete</button>
       </td>
      </tr>)}
     </tbody>
    </table>
   </div>
  </div>
 </>;
}

function AdminCategories(){
 const [items,setItems]=useState([]);
 const [form,setForm]=useState({name:'',description:''});
 const [editing,setEditing]=useState(null);
 const [msg,setMsg]=useState('');

 const load=()=>api('/admin/categories').then(setItems);
 useEffect(()=>{load()},[]);

 const save=async e=>{
  e.preventDefault();
  try{
   await api(editing?`/admin/categories/${editing}`:'/admin/categories',{
    method:editing?'PUT':'POST',
    body:JSON.stringify(form)
   });
   setForm({name:'',description:''});
   setEditing(null);
   setMsg('Category saved.');
   load();
  }catch(e){
   setMsg(e.message);
  }
 };

 const del=async id=>{
  if(!confirm('Delete this category?'))return;
  try{
   await api(`/admin/categories/${id}`,{method:'DELETE'});
   load();
  }catch(e){
   setMsg(e.message);
  }
 };

 return <>
  <div className="admin-page-heading">
   <div><h3>Categories</h3><p>Organize products into collections.</p></div>
  </div>

  {msg&&<div className="alert alert-info">{msg}</div>}

  <div className="admin-panel mb-4">
   <h5>{editing?'Edit category':'Add category'}</h5>
   <form onSubmit={save} className="row g-3">
    <div className="col-md-4">
     <label className="form-label">Name</label>
     <input className="form-control" required value={form.name}
      onChange={e=>setForm({...form,name:e.target.value})}/>
    </div>
    <div className="col-md-5">
     <label className="form-label">Description</label>
     <input className="form-control" value={form.description}
      onChange={e=>setForm({...form,description:e.target.value})}/>
    </div>
    <div className="col-md-3 d-flex align-items-end">
     <button className="btn btn-primary">{editing?'Update':'Add category'}</button>
     {editing&&<button type="button" className="btn btn-light ms-2"
      onClick={()=>{setEditing(null);setForm({name:'',description:''})}}>Cancel</button>}
    </div>
   </form>
  </div>

  <div className="admin-panel">
   <h5 className="mb-3">All categories</h5>
   <div className="table-responsive">
    <table className="table">
     <thead><tr><th>Name</th><th>Description</th><th>Products</th><th>Actions</th></tr></thead>
     <tbody>
      {items.map(c=><tr key={c.id}>
       <td><b>{c.name}</b></td>
       <td>{c.description}</td>
       <td>{c.productCount}</td>
       <td>
        <button className="btn btn-sm btn-outline-primary me-2"
         onClick={()=>{setEditing(c.id);setForm({name:c.name,description:c.description||''})}}>Edit</button>
        <button className="btn btn-sm btn-outline-danger" onClick={()=>del(c.id)}>Delete</button>
       </td>
      </tr>)}
     </tbody>
    </table>
   </div>
  </div>
 </>;
}

function AdminOrders(){
 const [orders,setOrders]=useState([]);
 const [status,setStatus]=useState('');

 const load=()=>api(`/admin/orders${status?`?status=${status}`:''}`).then(setOrders);
 useEffect(()=>{load()},[status]);

 const update=async(id,s)=>{
  await api(`/admin/orders/${id}/status`,{
   method:'PATCH',
   body:JSON.stringify({status:s})
  });
  load();
 };

 return <>
  <div className="admin-page-heading">
   <div><h3>Orders</h3><p>Review customer orders and update fulfillment status.</p></div>
   <select className="form-select" style={{maxWidth:180}}
    value={status} onChange={e=>setStatus(e.target.value)}>
    <option value="">All statuses</option>
    {['Pending','Processing','Shipped','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}
   </select>
  </div>

  <div className="admin-panel">
   <div className="table-responsive">
    <table className="table align-middle">
     <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Update status</th></tr></thead>
     <tbody>
      {orders.map(o=><tr key={o.Id}>
       <td><b>{o.OrderNumber}</b></td>
       <td>{o.CustomerName}<small className="d-block text-muted">{o.CustomerEmail}</small></td>
       <td>{new Date(o.CreatedAt).toLocaleDateString()}</td>
       <td>{o.items.length}</td>
       <td>{money(o.TotalAmount)}</td>
       <td><Status value={o.Status}/></td>
       <td>
        <select className="form-select form-select-sm" value={o.Status}
         onChange={e=>update(o.Id,e.target.value)}>
         {['Pending','Processing','Shipped','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}
        </select>
       </td>
      </tr>)}
     </tbody>
    </table>
   </div>
  </div>
 </>;
}

export default App;
