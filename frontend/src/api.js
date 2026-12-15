const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_ORIGIN = API.replace(/\/api\/?$/, '');
export const api = async (url, options={}) => {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`${API}${url}`, { credentials:'include', ...options, headers:{ ...(isForm?{}:{'Content-Type':'application/json'}), ...(options.headers||{}) } });
  const data = response.status===204?null:await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
};
export const money = value => new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR'}).format(Number(value||0));
export const imagePath = url => !url ? '/images/products/default.svg' : url.startsWith('/uploads') ? `${API_ORIGIN}${url}` : url;
