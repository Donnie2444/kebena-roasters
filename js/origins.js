/* Kebena Roasters – interactive origins map (coffee.html) */
(function(){
  var O={
    yirgacheffe:{page:'yirgacheffe.html',name:'Yirgacheffe',where:'Gedeo Zone, southern Ethiopia',alt:'1,900–2,400 m',process:'Washed',harvest:'November to February',body:'Light',
      notes:['Jasmine','Bergamot','Lemon','Peach'],
      text:'Cool highland air and high elevation ripen the cherry slowly. The result is a tea-like, floral cup with bright citrus.'},
    sidama:{page:'sidama.html',name:'Sidama',where:'Sidama Region, southern Ethiopia',alt:'1,800–2,200 m',process:'Natural',harvest:'October to January',body:'Full',
      notes:['Blueberry','Dark berry','Fudge','Wild florals'],
      text:'A large region with a wide range of altitudes. Our natural lot is sweet and berry-like with a round body. You may also see it spelled Sidamo.'},
    guji:{page:'guji.html',name:'Guji',where:'Guji Zone, Oromia',alt:'1,800–2,200 m',process:'Natural',harvest:'November to January',body:'Medium',
      notes:['Blackberry','Jasmine','Peach','Dark chocolate'],
      text:'Guji borders Sidama and Yirgacheffe. High altitude and natural drying give intense, jammy fruit with a floral lift.'},
    limu:{page:'limu.html',name:'Limu (Kebena)',where:'Southwest Oromia, near Jimma',alt:'1,400–2,000 m',process:'Washed',harvest:'October to January',body:'Medium',
      notes:['Spice','Red wine','Citrus'],
      text:'Limu grows in the forested southwest, close to Kaffa, where Arabica is believed to have begun. It is balanced and gentle, and it is where our name Kebena comes from.'}
  };
  var pins=document.querySelectorAll('.pin'),btns=document.querySelectorAll('.origin-list button');
  function show(id){
    var o=O[id]; if(!o) return;
    pins.forEach(function(p){var on=p.dataset.id===id;p.classList.toggle('active',on);p.setAttribute('aria-pressed',on);});
    btns.forEach(function(b){var on=b.dataset.id===id;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});
    document.getElementById('origin-empty').hidden=true;
    document.getElementById('origin-body').hidden=false;
    document.getElementById('o-name').textContent=o.name;
    document.getElementById('o-page').href=o.page;
    document.getElementById('o-where').textContent=o.where;
    document.getElementById('o-text').textContent=o.text;
    document.getElementById('o-alt').textContent=o.alt;
    document.getElementById('o-process').textContent=o.process;
    document.getElementById('o-harvest').textContent=o.harvest;
    document.getElementById('o-body').textContent=o.body;
    var ul=document.getElementById('o-notes');ul.textContent='';
    o.notes.forEach(function(n){var li=document.createElement('li');li.textContent=n;ul.appendChild(li);});
  }
  pins.forEach(function(p){
    p.addEventListener('click',function(){show(p.dataset.id);});
    p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();show(p.dataset.id);}});
  });
  btns.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.id);});});
})();
