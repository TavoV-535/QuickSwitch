(function(){
  var C=window.QS_CONFIG||{};
  var doc=document,h=doc.querySelector('header.top'),bar=doc.getElementById('bar');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header shadow and the sticky mobile call / quote bar
  function onS(){var y=window.scrollY||0;h.classList.toggle('scrolled',y>10);if(bar)bar.classList.toggle('show',y>220)}
  onS();window.addEventListener('scroll',onS,{passive:true});

  // reveal on scroll
  var els=[].slice.call(doc.querySelectorAll('.reveal,#steps'));
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){io.observe(e)});
  }

  // count-up stats
  function run(el){
    var t=parseFloat(el.dataset.count),dec=+el.dataset.dec||0,suf=el.dataset.suffix||'';
    if(reduce)return;
    var s=null,d=1400;
    function f(ts){if(!s)s=ts;t=parseFloat(el.dataset.count);var p=Math.min((ts-s)/d,1),e=1-Math.pow(1-p,3),v=t*e;
      el.textContent=(dec?v.toFixed(dec):Math.round(v).toLocaleString('en-US'))+(p>=1?suf:'');
      if(p<1)requestAnimationFrame(f)}
    requestAnimationFrame(f)}
  if('IntersectionObserver' in window){
    var io2=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){run(x.target);io2.unobserve(x.target)}})},{threshold:.6});
    [].forEach.call(doc.querySelectorAll('[data-count]'),function(c){io2.observe(c)});
  }

  // live Google rating (only when the owner has added a Place ID and a Maps key in config.js)
  (function(){
    var G=window.QS_CONFIG||{},els=doc.querySelectorAll('[data-g]');
    if(!els.length||!G.googlePlaceId||!G.googleMapsKey)return;
    window.__qsRate=function(){
      google.maps.importLibrary('places').then(function(L){
        var pl=new L.Place({id:G.googlePlaceId});
        return pl.fetchFields({fields:['rating','userRatingCount']}).then(function(){
          var r=pl.rating,n=pl.userRatingCount;
          if(typeof r!=='number'||typeof n!=='number'||!n)return;
          [].forEach.call(els,function(e){var rt=e.dataset.g==='rating';if(e.dataset.count)e.dataset.count=rt?r:n;e.textContent=rt?r.toFixed(1):n.toLocaleString('en-US')});
        });
      }).catch(function(){});
    };
    var sc=doc.createElement('script');sc.async=true;
    sc.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(G.googleMapsKey)+'&loading=async&libraries=places&callback=__qsRate';
    sc.onerror=function(){};doc.head.appendChild(sc);
  })();

  // letter-by-letter headlines (the real text stays in the HTML and in aria-label)
  [].forEach.call(doc.querySelectorAll('[data-letters]'),function(el){
    if(!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.textContent);
    var i=0;
    (function walk(node){
      [].slice.call(node.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var f=doc.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(w){
            if(!w)return; if(/^\s+$/.test(w)){f.appendChild(doc.createTextNode(' '));return}
            var wd=doc.createElement('span');wd.className='wd';wd.setAttribute('aria-hidden','true');
            w.split('').forEach(function(ch){var sp=doc.createElement('span');sp.className='ch';sp.style.setProperty('--i',i++);sp.textContent=ch;wd.appendChild(sp)});
            f.appendChild(wd)});
          node.replaceChild(f,c);
        }else if(c.nodeType===1&&c.tagName!=='BR'&&!c.classList.contains('kicker')){walk(c)}
      });
    })(el);
  });

  // mobile menu
  var mnav=doc.getElementById('mnav'),mb=doc.getElementById('menuBtn');
  if(mnav&&mb){
    [].forEach.call(mnav.querySelectorAll('a'),function(a,k){a.style.setProperty('--k',k)});
    var menu=function(o){mnav.classList.toggle('open',o);mb.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mnav.inert=!o;mb.setAttribute('aria-label',o?'Close menu':'Open menu');doc.body.style.overflow=o?'hidden':''};
    mb.addEventListener('click',function(){menu(!mnav.classList.contains('open'))});
    mnav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
    doc.addEventListener('keydown',function(e){if(e.key==='Escape'&&mnav.classList.contains('open')){menu(false);mb.focus()}});
  }

  // ---------- analytics (only loads when IDs are set in config.js)
  var ids=[C.ga4Id,C.adsId].filter(Boolean);
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments)}
  if(ids.length){
    var gs=doc.createElement('script');gs.async=true;gs.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ids[0]);doc.head.appendChild(gs);
    gtag('js',new Date());ids.forEach(function(id){gtag('config',id)});
  }
  function track(name,params,label){
    if(!ids.length)return;
    gtag('event',name,params||{});
    if(C.adsId&&label)gtag('event','conversion',{send_to:C.adsId+'/'+label});
  }
  doc.addEventListener('click',function(e){var a=e.target.closest('a[href^="tel:"]');if(a)track('click_to_call',{link_text:(a.textContent||'').trim().slice(0,40),page_path:location.pathname},C.adsCallLabel)});

  // remember ad click info for the quote email (campaign tags only, nothing personal)
  var attrib={};
  try{
    var qp=new URLSearchParams(location.search),keep=['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid'];
    var saved=JSON.parse(sessionStorage.getItem('qs_attrib')||'{}');
    keep.forEach(function(k){if(qp.get(k))saved[k]=qp.get(k)});
    if(!saved.landing_page)saved.landing_page=location.pathname;
    sessionStorage.setItem('qs_attrib',JSON.stringify(saved));attrib=saved;
  }catch(e){}

  // ---------- quote form
  var qf=doc.getElementById('qform');
  if(qf){
    var steps=[].slice.call(qf.querySelectorAll('.qstep')),si=0,qb=doc.getElementById('qback'),qn=doc.getElementById('qnext'),qs=doc.getElementById('qsend'),qe=doc.getElementById('qerr'),lis=qf.querySelectorAll('.qsteps li');
    var dt=qf.querySelector('[name=move_date]');try{dt.min=new Date().toISOString().slice(0,10)}catch(e){}
    var showStep=function(i,focus){si=i;steps.forEach(function(st,k){st.classList.toggle('on',k===i)});[].forEach.call(lis,function(l,k){l.classList.toggle('on',k<=i)});
      var pct=[8,52,96][i]+'%';doc.getElementById('qfill').style.width=pct;doc.getElementById('qtruck').style.left=pct;
      qb.hidden=i===0;qn.hidden=i===steps.length-1;qs.hidden=i!==steps.length-1;qe.hidden=true;
      if(focus){var f1=steps[i].querySelector('input,select,textarea');if(f1)f1.focus()}};
    var valid=function(i){var ok=true,first=null;
      [].forEach.call(steps[i].querySelectorAll('.bad'),function(b){b.classList.remove('bad')});
      [].forEach.call(steps[i].querySelectorAll('[aria-invalid]'),function(b){b.removeAttribute('aria-invalid')});
      [].forEach.call(steps[i].querySelectorAll('[required]'),function(el){var good;
        if(el.type==='radio'){good=!!qf.querySelector('[name="'+el.name+'"]:checked');if(!good)el.closest('.chips').classList.add('bad')}
        else{good=el.value.trim()!==''&&(el.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()))&&(el.type!=='tel'||el.value.replace(/\D/g,'').length>=10);if(!good){el.classList.add('bad');el.setAttribute('aria-invalid','true')}}
        if(!good){ok=false;first=first||el}});
      if(!ok){qe.textContent='Please fill in the highlighted fields.';qe.hidden=false;if(first)first.focus()}
      return ok};
    // service chosen on a service page arrives as ?service=Local%20moving
    try{var want=new URLSearchParams(location.search).get('service');if(want){var rd=qf.querySelector('[name=service][value="'+want.replace(/"/g,'')+'"]');if(rd)rd.checked=true}}catch(e){}
    qn.addEventListener('click',function(){if(valid(si))showStep(si+1,true)});
    qb.addEventListener('click',function(){showStep(si-1,true)});
    var w3=function(d){var b={};for(var k in d)b[k]=d[k];b.access_key=C.web3formsKey;b.subject='New quote request: '+d.name+' ('+d.service+')';b.from_name='QuickSwitch website';
      return fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(b)})
        .then(function(r){return r.json().then(function(j){if(!r.ok||j.success===false)throw 0})})};
    var hook=function(d){
      if(C.webhookFormat==='json')return fetch(C.webhookUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0});
      if(C.webhookFormat==='json-simple')return fetch(C.webhookUrl,{method:'POST',mode:'no-cors',body:JSON.stringify(d)});
      return fetch(C.webhookUrl,{method:'POST',mode:'no-cors',body:new URLSearchParams(d)})};
    var send=function(d){
      if(C.webhookUrl)return hook(d).then(function(){if(C.web3formsKey)return w3(d).catch(function(){})});
      if(C.web3formsKey)return w3(d);
      return Promise.reject('unset')};
    qf.addEventListener('submit',function(ev){ev.preventDefault();if(!valid(si))return;
      var fd=new FormData(qf),d={};fd.forEach(function(v,k){if(k==='company_site')return;d[k]=d[k]?d[k]+', '+v:v});
      if(fd.get('company_site'))return;
      d.source='Website quote form';d.page_url=location.origin+location.pathname;d.submitted_at=new Date().toISOString();
      for(var k in attrib)d[k]=attrib[k];
      qs.disabled=true;qs.textContent='Sending…';
      send(d).then(function(){
        track('generate_lead',{form_name:'quote',service:d.service},C.adsQuoteLabel);
        doc.getElementById('qname').textContent=d.name.split(' ')[0];qf.hidden=true;var dn=doc.getElementById('qdone');dn.hidden=false;dn.focus();dn.scrollIntoView({block:'center'})
      }).catch(function(err){
        qe.textContent=err==='unset'?'This form is not connected to an inbox yet, so nothing was sent. Please call (931) 338-5913.':'That did not go through. Please try again or call (931) 338-5913.';
        qe.hidden=false;qs.disabled=false;qs.textContent='Send my quote request →'})});
  }
  // pause / play all motion
  var mbs=[].slice.call(doc.querySelectorAll('.js-motion')),root=doc.documentElement;
  function still(on,save){root.classList.toggle('still',on);
    [].forEach.call(doc.querySelectorAll('svg'),function(s){try{on?s.pauseAnimations():s.unpauseAnimations()}catch(e){}});
    mbs.forEach(function(b){b.setAttribute('aria-pressed',on);b.textContent=on?'Play animations':'Pause animations'});
    if(save){try{localStorage.setItem('qs_still',on?'1':'0')}catch(e){}}}
  if(root.classList.contains('still'))still(true,false);
  mbs.forEach(function(b){b.addEventListener('click',function(){still(!root.classList.contains('still'),true)})});
  var y=doc.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
})();
