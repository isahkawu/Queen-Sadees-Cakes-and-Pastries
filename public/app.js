const products = [
  {id:"puff-puff",name:"Puff-Puff",description:"Soft, fluffy and golden bites.",price:1500,image:"https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=700&q=80"},
  {id:"spring-rolls",name:"Spring Rolls",description:"Crispy rolls with a tasty filling.",price:3000,image:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80"},
  {id:"samosas",name:"Samosas",description:"Crunchy pastry with savoury filling.",price:3000,image:"https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=700&q=80"},
  {id:"mosa",name:"Mosa",description:"Sweet, soft and satisfying.",price:2000,image:"https://images.unsplash.com/photo-1608198093002-ad4e005484df?auto=format&fit=crop&w=700&q=80"},
  {id:"chicken-pie",name:"Chicken Pie",description:"A flaky pastry filled with goodness.",price:2500,image:"https://images.unsplash.com/photo-1566379095098-d400fd0bf935?auto=format&fit=crop&w=700&q=80"},
  {id:"small-chops-platter",name:"Small Chops Platter",description:"A delicious mix for sharing.",price:8000,image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80"}
];
const cart = {};
const deliveryFee = 1500;
const naira = n => "₦" + Number(n).toLocaleString("en-NG");
const grid = document.getElementById("menuGrid");
grid.innerHTML = products.map(p => `<article class="food-card"><img src="${p.image}" alt="${p.name}" loading="lazy"><div class="food-info"><h3>${p.name}</h3><p>${p.description}</p><div class="food-bottom"><span class="food-price">${naira(p.price)}</span><button class="add-btn" data-id="${p.id}">+ Add</button></div></div></article>`).join("");
function updateCart(){
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const subtotal = products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("subtotal").textContent = naira(subtotal);
  document.getElementById("total").textContent = naira(subtotal + deliveryFee);
}
grid.addEventListener("click",e=>{
  const btn=e.target.closest("[data-id]"); if(!btn)return;
  cart[btn.dataset.id]=(cart[btn.dataset.id]||0)+1; updateCart();
  btn.textContent="Added ✓"; setTimeout(()=>btn.textContent="+ Add",900);
});
document.getElementById("checkoutForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const message=document.getElementById("formMessage"),button=document.getElementById("payButton");
  const items=products.filter(p=>cart[p.id]).map(p=>({id:p.id,quantity:cart[p.id]}));
  if(!items.length){message.textContent="Please add at least one item to your order.";return;}
  const form=new FormData(e.currentTarget);
  const payload=Object.fromEntries(form.entries()); payload.items=items;
  button.disabled=true;button.textContent="Connecting to Paystack…";message.textContent="";
  try{
    const response=await fetch("/api/payments/initialize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data=await response.json(); if(!response.ok)throw new Error(data.error||"Payment could not be started.");
    window.location.href=data.authorization_url;
  }catch(err){message.textContent=err.message;button.disabled=false;button.innerHTML='Pay with Paystack <span>→</span>';}
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("navigation").classList.toggle("open"));
document.querySelectorAll("#navigation a").forEach(a=>a.addEventListener("click",()=>document.getElementById("navigation").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();

(async()=>{
  const params=new URLSearchParams(location.search);
  if(params.get("payment")==="success"){
    try{
      const order=JSON.parse(params.get("order")||"{}");
      const config=await fetch("/api/config").then(r=>r.json());
      const lines=(order.items||[]).map(i=>`${i.quantity} x ${products.find(p=>p.id===i.id)?.name||i.id}`).join("%0A");
      const message=`Hello Halima Mahmud Chops, my payment was successful.%0AReference: ${order.reference}%0AOrder: ${lines}%0ATotal paid: ${naira(order.amount)}%0AName: ${order.customer}%0APhone: ${order.phone}%0ADelivery address: ${order.address}`;
      const box=document.getElementById("formMessage");
      box.innerHTML=`Payment successful! Your reference is <b>${order.reference}</b>.`;
      if(config.whatsappNumber){
        const link=document.createElement("a");link.className="primary-btn";link.style.marginTop="12px";link.href=`https://wa.me/${config.whatsappNumber}?text=${message}`;link.target="_blank";link.rel="noopener";link.textContent="Send order to WhatsApp";document.querySelector(".checkout-card").appendChild(link);
      }else{box.textContent += " Please contact the business to share your order details; WhatsApp number has not been configured yet.";}
    }catch{document.getElementById("formMessage").textContent="Payment successful. Please contact the business with your payment reference.";}
    history.replaceState({},document.title,location.pathname);
  }else if(params.get("payment")==="failed"){
    document.getElementById("formMessage").textContent="Payment was not confirmed. You can try again or contact the business.";
    history.replaceState({},document.title,location.pathname);
  }
})();
