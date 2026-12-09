const products = [
  {id:"samosa",name:"Samosa",description:"12 pieces • Crispy savoury pastries.",price:3500,category:"food",image:"https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=700&q=85"},
  {id:"spring-roll",name:"Spring Roll",description:"12 pieces • Golden and crunchy.",price:3500,category:"food",image:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=85"},
  {id:"puff-puff-buns",name:"Puff Puff / Buns",description:"30 pieces • Soft, fluffy bites.",price:3000,category:"food",image:"https://images.unsplash.com/photo-1608198093002-ad4e005484df?auto=format&fit=crop&w=700&q=85"},
  {id:"cup-cakes",name:"Cup Cakes",description:"12 pieces • Sweet little treats.",price:5000,category:"food",image:"https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=700&q=85"},
  {id:"cake-loaf",name:"Cake Loaf",description:"A soft, freshly baked cake loaf.",price:2500,category:"food",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=85"},
  {id:"bento-cake",name:"Bento Cake",description:"A cute mini cake for special moments.",price:6000,category:"food",image:"https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=700&q=85"},
  {id:"cake-parfait",name:"Cake Parfait",description:"Layers of cake and creamy goodness.",price:2500,category:"food",image:"https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=85"},
  {id:"cake-slice",name:"Cake Slice",description:"A delicious slice of cake.",price:3500,category:"food",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=85"},
  {id:"milk-cake",name:"Milk Cake (Tres Leches)",description:"Moist, milky and delicious.",price:3500,category:"food",image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=700&q=85"},
  {id:"melt-cake",name:"Melt Cake",description:"Rich chocolate cake with a soft centre.",price:4000,category:"food",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=85"},
  {id:"smoothie",name:"Smoothie",description:"A refreshing fruit smoothie.",price:1500,category:"drinks",image:"https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=700&q=85"},
  {id:"zobo",name:"Zobo",description:"A chilled Nigerian hibiscus drink.",price:500,category:"drinks",image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85"},
  {id:"cocktail-mocktail",name:"Cocktail / Mocktail",description:"A colourful, refreshing drink.",price:1000,category:"drinks",image:"https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=700&q=85"},
  {id:"milk-shake",name:"Milk Shake",description:"Creamy and delicious.",price:1500,category:"drinks",image:"https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=85"}
];
const cart = {};
const naira = n => "₦" + Number(n).toLocaleString("en-NG");
const foodGrid = document.getElementById("foodGrid");
const drinksGrid = document.getElementById("drinksGrid");
function card(p) {
  return `<article class="food-card"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/700x500/fff0f5/8b1748?text=${encodeURIComponent(p.name)}'"><div class="food-info"><h3>${p.name}</h3><p>${p.description}</p><div class="food-bottom"><span class="food-price">${naira(p.price)}</span><button class="add-btn" data-id="${p.id}">+ Add</button></div></div></article>`;
}
foodGrid.innerHTML = products.filter(p=>p.category==="food").map(card).join("");
drinksGrid.innerHTML = products.filter(p=>p.category==="drinks").map(card).join("");
function updateCart() {
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  document.getElementById("cartCount").textContent = count;
  const subtotal = products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
  document.getElementById("subtotal").textContent = naira(subtotal);
  document.getElementById("total").textContent = naira(subtotal);
}
document.querySelectorAll(".menu-grid").forEach(grid=>grid.addEventListener("click",e=>{
  const btn=e.target.closest("[data-id]"); if(!btn)return;
  cart[btn.dataset.id]=(cart[btn.dataset.id]||0)+1; updateCart();
  btn.textContent="Added ✓"; setTimeout(()=>btn.textContent="+ Add",900);
}));
document.getElementById("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const message=document.getElementById("formMessage");
  const items=products.filter(p=>cart[p.id]).map(p=>`${cart[p.id]} × ${p.name} — ${naira(p.price)}`);
  if(!items.length){message.textContent="Please add at least one item to your order.";return;}
  const form=new FormData(e.currentTarget);
  const customer=Object.fromEntries(form.entries());
  const subtotal=products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
  const textMessage=[
    "Hello Queen Sadee’s Cakes & Pastries! I would like to place an order:",
    "",
    ...items,
    "",
    `Subtotal: ${naira(subtotal)}`,
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Email: ${customer.email}`,
    `Delivery address: ${customer.address}`,
    "",
    "Please confirm availability and delivery details. Thank you!"
  ].join("\n");
  window.open(`https://wa.me/2348058455434?text=${encodeURIComponent(textMessage)}`,"_blank","noopener");
  message.textContent="Your order has been prepared in WhatsApp. Please send the message to confirm.";
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("navigation").classList.toggle("open"));
document.querySelectorAll("#navigation a").forEach(a=>a.addEventListener("click",()=>document.getElementById("navigation").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
