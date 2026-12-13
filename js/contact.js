/* Kebena Roasters – contact page: notices, saved draft, and order from the shop */
(function(){
  var form=document.getElementById('contact-form');
  if(!form)return;
  var msg=document.getElementById('message'),sel=document.getElementById('subject'),
      nameEl=document.getElementById('name'),mailEl=document.getElementById('email'),
      note=document.getElementById('order-note'),ok=document.getElementById('notice-ok'),
      bad=document.getElementById('notice-bad'),list=document.getElementById('notice-list'),
      ts=document.getElementById('ts');
  var TEXT={
    name:'Please enter your name (2 to 80 characters).',
    email:'Please enter a valid email address.',
    message:'Please write a message of 10 to 3000 characters.',
    fast:'That was very quick. Please check your details and send again.',
    wait:'Please wait a few seconds before sending another message.',
    mail:'Sorry, we could not send your message just now. Please try again later.'
  };
  if(ts){ts.value=String(Date.now());}

  function store(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}
  function load(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
  function drop(k){try{sessionStorage.removeItem(k);}catch(e){}}

  var params=new URLSearchParams(window.location.search);
  var draft=null;
  try{draft=JSON.parse(load('kebenaDraft')||'null');}catch(e){}

  if(params.has('sent')){
    ok.hidden=false;drop('kebenaDraft');ok.scrollIntoView({block:'center'});
  }else if(params.get('error')){
    params.get('error').split(',').forEach(function(code){
      var li=document.createElement('li');li.textContent=TEXT[code]||'Something went wrong. Please try again.';list.appendChild(li);
    });
    bad.hidden=false;
    if(draft){nameEl.value=draft.name||'';mailEl.value=draft.email||'';msg.value=draft.message||'';
      for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===draft.subject){sel.selectedIndex=i;}}}
    bad.scrollIntoView({block:'center'});
  }else{
    var order=load('kebenaOrder');
    if(order&&msg.value.trim()===''){
      msg.value='Hello, I would like to order:\n'+order+'\n\nDelivery address:\n';
      for(var j=0;j<sel.options.length;j++){if(sel.options[j].text==='Order request'){sel.selectedIndex=j;}}
      if(note){note.hidden=false;}
      drop('kebenaOrder');
    }
  }
  form.addEventListener('submit',function(){
    store('kebenaDraft',JSON.stringify({name:nameEl.value,email:mailEl.value,subject:sel.value,message:msg.value}));
  });
})();
