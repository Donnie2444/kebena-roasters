/* Kebena Roasters – contact page: notices, saved draft, order from the shop and delivery address */
(function(){
  var form=document.getElementById('contact-form');
  if(!form)return;
  var msg=document.getElementById('message'),sel=document.getElementById('subject'),
      nameEl=document.getElementById('name'),mailEl=document.getElementById('email'),
      note=document.getElementById('order-note'),ok=document.getElementById('notice-ok'),
      okOrder=document.getElementById('notice-order'),bad=document.getElementById('notice-bad'),
      list=document.getElementById('notice-list'),ts=document.getElementById('ts'),
      delivery=document.getElementById('delivery');
  var ADDR=['street','postcode','city','country','phone'];
  var REQUIRED=['street','postcode','city','country'];
  var TEXT={
    name:'Please enter your name (2 to 80 characters).',
    email:'Please enter a valid email address.',
    message:'Please write a message of 10 to 3000 characters.',
    address:'For an order request, please fill in your street, postcode, city and country.',
    fast:'That was very quick. Please check your details and send again.',
    wait:'Please wait a few seconds before sending another message.',
    mail:'Sorry, we could not send your message just now. Please try again later.'
  };
  if(ts){ts.value=String(Date.now());}

  function el(id){return document.getElementById(id);}
  function store(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}
  function load(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
  function drop(k){try{sessionStorage.removeItem(k);}catch(e){}}
  function isOrder(){return sel.value==='Order request';}

  /* Show the delivery address only for order requests, and make it required then. */
  function toggleDelivery(){
    var on=isOrder();
    if(delivery){delivery.hidden=!on;}
    REQUIRED.forEach(function(id){var f=el(id);if(f){f.required=on;}});
  }
  sel.addEventListener('change',toggleDelivery);

  function selectTopic(text){
    for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===text){sel.selectedIndex=i;}}
  }

  var params=new URLSearchParams(window.location.search);
  var draft=null;
  try{draft=JSON.parse(load('kebenaDraft')||'null');}catch(e){}

  if(params.get('sent')==='order'){
    /* Order confirmation: number from the server, details from what the customer typed. */
    el('order-ref').textContent=(params.get('ref')||'').replace(/[^A-Z0-9-]/g,'');
    var box=el('order-summary');
    if(draft){
      var lines=(draft.message||'').split('\n').filter(function(l){return /\S/.test(l)&&!/^Hello, I would like to order:?$/.test(l.trim());});
      var h=document.createElement('p');h.className='mb-1';h.innerHTML='<strong>Your order:</strong>';box.appendChild(h);
      var p=document.createElement('p');p.className='mb-2';p.style.whiteSpace='pre-line';p.textContent=lines.join('\n');box.appendChild(p);
      var a=document.createElement('p');a.className='mb-0';
      a.innerHTML='<strong>Delivery to:</strong> ';
      a.appendChild(document.createTextNode([draft.street,(draft.postcode+' '+draft.city).trim(),draft.country].filter(Boolean).join(', ')));
      box.appendChild(a);
    }
    okOrder.hidden=false;drop('kebenaDraft');okOrder.scrollIntoView({block:'center'});
  }else if(params.has('sent')){
    ok.hidden=false;drop('kebenaDraft');ok.scrollIntoView({block:'center'});
  }else if(params.get('error')){
    params.get('error').split(',').forEach(function(code){
      var li=document.createElement('li');li.textContent=TEXT[code]||'Something went wrong. Please try again.';list.appendChild(li);
    });
    bad.hidden=false;
    if(draft){
      nameEl.value=draft.name||'';mailEl.value=draft.email||'';msg.value=draft.message||'';selectTopic(draft.subject);
      ADDR.forEach(function(id){if(el(id)&&draft[id]!==undefined){el(id).value=draft[id];}});
    }
    bad.scrollIntoView({block:'center'});
  }else{
    var order=load('kebenaOrder');
    if(order&&msg.value.trim()===''){
      msg.value='Hello, I would like to order:\n'+order+'\n';
      selectTopic('Order request');
      if(note){note.hidden=false;}
      drop('kebenaOrder');
    }
  }
  toggleDelivery();

  form.addEventListener('submit',function(){
    var d={name:nameEl.value,email:mailEl.value,subject:sel.value,message:msg.value};
    ADDR.forEach(function(id){if(el(id)){d[id]=el(id).value;}});
    store('kebenaDraft',JSON.stringify(d));
  });
})();
