/* Kebena Roasters – gallery filter, lightbox and video (gallery.html) */
(function(){
  var buttons=[].slice.call(document.querySelectorAll('.g-btn'));
  var lb=document.getElementById('lb'),img=document.getElementById('lb-img'),ph=document.getElementById('lb-ph');
  var cap=document.getElementById('lb-cap'),count=document.getElementById('lb-count');
  var list=[],cur=0;

  function visible(){return buttons.filter(function(b){return !b.closest('li').hidden;});}
  function render(){
    var b=list[cur];
    img.hidden=true;ph.hidden=false;ph.textContent='Loading…';
    img.onload=function(){img.hidden=false;ph.hidden=true;};
    img.onerror=function(){img.hidden=true;ph.hidden=false;};
    img.removeAttribute('src');
    img.alt=b.querySelector('img')?b.querySelector('img').alt:b.dataset.caption;
    img.src=b.dataset.full;
    cap.textContent=b.dataset.caption;
    count.textContent=(cur+1)+' / '+list.length;
  }
  function go(step){cur=(cur+step+list.length)%list.length;render();}
  function open(b){list=visible();cur=list.indexOf(b);render();lb.showModal();}

  buttons.forEach(function(b){b.addEventListener('click',function(){open(b);});});
  lb.querySelector('.lb-close').addEventListener('click',function(){lb.close();});
  lb.querySelector('.lb-prev').addEventListener('click',function(){go(-1);});
  lb.querySelector('.lb-next').addEventListener('click',function(){go(1);});
  lb.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){go(1);}else if(e.key==='ArrowLeft'){go(-1);}
  });
  lb.addEventListener('click',function(e){if(e.target===lb){lb.close();}});
  var x0=null,media=lb.querySelector('.lb-media');
  media.addEventListener('touchstart',function(e){x0=e.changedTouches[0].clientX;},{passive:true});
  media.addEventListener('touchend',function(e){
    if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;
    if(Math.abs(dx)>40){go(dx<0?1:-1);}
  });

  document.querySelectorAll('.filters button').forEach(function(f){
    f.addEventListener('click',function(){
      var cat=f.dataset.filter;
      document.querySelectorAll('.filters button').forEach(function(o){
        var on=o===f;o.classList.toggle('active',on);o.setAttribute('aria-pressed',on);
      });
      document.querySelectorAll('.g-item').forEach(function(li){
        li.hidden=!(cat==='all'||li.dataset.cat===cat);
      });
    });
  });

  var ba=document.getElementById('ba');
  if(ba){
    var r=ba.querySelector('input');
    var set=function(){ba.style.setProperty('--pos',r.value+'%');};
    r.addEventListener('input',set);set();
    /* gentle automatic sweep from green to roasted and back, until the visitor takes over */
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var running=false,stopped=reduce,t0=null,raf=null;
    function tick(t){
      if(stopped||!running){raf=null;return;}
      if(t0===null){t0=t;}
      var v=50-45*Math.cos((t-t0)/1100);   /* about 7 s for a full green-roasted-green cycle */
      r.value=v.toFixed(1);set();
      raf=requestAnimationFrame(tick);
    }
    function stop(){stopped=true;running=false;ba.classList.add('ba-touched');}
    ['pointerdown','touchstart','keydown','focus'].forEach(function(ev){r.addEventListener(ev,stop,{passive:true});});
    if(!stopped&&'IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        running=es[0].isIntersecting&&!stopped;
        if(running&&!raf){t0=null;raf=requestAnimationFrame(tick);}
      },{threshold:.35}).observe(ba);
    }
  }

  var film=document.getElementById('film'),filmPh=document.getElementById('film-ph');
  if(film&&filmPh){film.addEventListener('loadedmetadata',function(){filmPh.hidden=true;});}
})();
