/* Shared behaviour for every page */
(function(){
  // Mobile menu toggle (hamburger ↔ X)
  var nav=document.getElementById('nav');
  var navBtn=document.getElementById('navToggle');
  if(nav&&navBtn){
    navBtn.addEventListener('click',function(){
      var open=nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded',open?'true':'false');
      navBtn.setAttribute('aria-label',open?'Close menu':'Menu');
    });
  }

  // Subtle shadow under the sticky navbar once the page is scrolled
  if(nav){
    var onScroll=function(){nav.classList.toggle('scrolled',window.scrollY>8);};
    onScroll();
    window.addEventListener('scroll',onScroll,{passive:true});
  }

  // Toolkit on touch / no-hover: highlight each category while its chips pass through
  // the viewport, revert to grey when scrolled away (desktop uses hover instead).
  if(!window.matchMedia('(hover:hover)').matches && 'IntersectionObserver' in window){
    var groups=Array.prototype.slice.call(document.querySelectorAll('.tk-group'));
    if(groups.length){
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(e){e.target.dataset.inview=e.isIntersecting?'1':'0';});
        groups.forEach(function(g){
          var any=Array.prototype.some.call(g.querySelectorAll('.chip'),function(c){return c.dataset.inview==='1';});
          g.classList.toggle('is-active',any);
        });
      },{rootMargin:'-50% 0px -10% 0px',threshold:0});
      document.querySelectorAll('.tk-group .chip').forEach(function(c){io.observe(c);});
    }

    // Work tiles: colour the tile crossing the middle of the screen as you scroll, rest stay grey.
    // Scroll-driven (not IntersectionObserver) so it stays correct on mobile Safari, whose dynamic
    // toolbar shifts the viewport and makes a fixed observer band unreliable.
    var tiles=Array.prototype.slice.call(document.querySelectorAll('.work-grid .tile'));
    var grid=document.querySelector('.work-grid');
    if(tiles.length&&grid){
      var ticking=false;
      var updateTiles=function(){
        ticking=false;
        var gr=grid.getBoundingClientRect();
        // clear everything once the whole work grid has left the screen (either direction)
        if(gr.bottom<0||gr.top>window.innerHeight){tiles.forEach(function(t){t.classList.remove('is-active');});return;}
        var mid=window.innerHeight/2,active=null;
        tiles.forEach(function(t){var r=t.getBoundingClientRect();if(r.top<=mid&&r.bottom>=mid)active=t;});
        // keep the last active one through the small gaps between tiles (no grey flicker)
        if(active){tiles.forEach(function(t){t.classList.toggle('is-active',t===active);});}
      };
      var onScrollTiles=function(){if(!ticking){ticking=true;requestAnimationFrame(updateTiles);}};
      window.addEventListener('scroll',onScrollTiles,{passive:true});
      window.addEventListener('resize',onScrollTiles,{passive:true});
      updateTiles();
    }
  }

  // Desktop only: colour the target tile when a metric sends you to it, then let it
  // fall back to grey on the next scroll. Nothing else changes.
  function cueTile(tile){
    var all=document.querySelectorAll('.work-grid .tile');
    Array.prototype.forEach.call(all,function(t){t.classList.remove('is-cued');});
    tile.classList.add('is-cued');
    var armed=false,armTimer=setTimeout(function(){armed=true;},700);
    function onScroll(){
      if(!armed){clearTimeout(armTimer);armTimer=setTimeout(function(){armed=true;},140);return;}
      tile.classList.remove('is-cued');
      window.removeEventListener('scroll',onScroll);
      clearTimeout(armTimer);
    }
    window.addEventListener('scroll',onScroll,{passive:true});
  }

  // Results metrics → scroll the matching tile to the centre of the screen.
  // Done in JS (no hash change) so the tile never receives the browser's focus ring,
  // which on mobile stuck a blue outline on the tile after the jump.
  Array.prototype.slice.call(document.querySelectorAll('.stat[href^="#"]')).forEach(function(a){
    a.addEventListener('click',function(e){
      var t=document.getElementById(a.getAttribute('href').slice(1));
      if(!t) return;
      e.preventDefault();
      var r=t.getBoundingClientRect();
      var y=window.scrollY+r.top-(window.innerHeight-r.height)/2;
      var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
      window.scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'});
      if(window.matchMedia('(hover:hover)').matches){cueTile(t);}
    });
  });

  // Work page: expandable case cards — only one open at a time; bring the opened one into view.
  var wcases=Array.prototype.slice.call(document.querySelectorAll('.wcase'));
  if(wcases.length){
    wcases.forEach(function(d){
      d.addEventListener('toggle',function(){
        if(!d.open) return;
        wcases.forEach(function(o){ if(o!==d && o.open) o.open=false; });
        var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
        var y=window.scrollY + d.getBoundingClientRect().top - 86;
        window.scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'});
      });
    });
  }

  // Case pages: total reading time (~200 words/min) from the main body copy.
  // Excludes the optional "full process" accordion so the figure matches the default read.
  var caseEs=(document.documentElement.lang||'').slice(0,2)==='es';
  var totalMins=0;
  var caseBodies=Array.prototype.slice.call(document.querySelectorAll('.case__body')).filter(function(b){return !b.closest('.accordion');});
  if(caseBodies.length){
    var words=0;
    caseBodies.forEach(function(b){var t=(b.textContent||'').trim();if(t){words+=t.split(/\s+/).length;}});
    totalMins=Math.max(1,Math.round(words/200));
    Array.prototype.forEach.call(document.querySelectorAll('[data-readtime]'),function(el){el.textContent=totalMins+(caseEs?' min de lectura':' min read');});
  }

  // Case pages (mobile): sticky bar under the nav with the case name + live minutes left.
  var caseBar=document.querySelector('.case__bar');
  var caseTitle=document.querySelector('.case__title');
  if(caseBar&&caseTitle){
    var navEl=document.getElementById('nav');
    var navH=function(){return navEl?navEl.offsetHeight:56;};
    var placeBar=function(){caseBar.style.top=navH()+'px';};
    placeBar();
    window.addEventListener('resize',placeBar,{passive:true});
    // reveal once the title has scrolled above the nav line
    if('IntersectionObserver' in window){
      var cio=new IntersectionObserver(function(entries){
        caseBar.classList.toggle('is-visible',!entries[0].isIntersecting);
      },{rootMargin:'-'+navH()+'px 0px 0px 0px',threshold:0});
      cio.observe(caseTitle);
    }
    // live "X min left": shrinks as the reader moves through the article
    var timeEl=caseBar.querySelector('[data-timeleft]');
    var endEl=document.querySelector('.next-case')||document.querySelector('.connect');
    if(timeEl&&totalMins){
      var ticking=false;
      var updateLeft=function(){
        ticking=false;
        var top=caseTitle.getBoundingClientRect().top+window.scrollY;
        var end=endEl?endEl.getBoundingClientRect().top+window.scrollY:document.body.scrollHeight;
        var span=Math.max(1,end-top);
        var frac=Math.min(1,Math.max(0,(window.scrollY+window.innerHeight*0.35-top)/span));
        var left=Math.ceil(totalMins*(1-frac));
        timeEl.textContent=left>=1?'· '+left+(caseEs?' min restantes':' min left'):'';
      };
      var onLeft=function(){if(!ticking){ticking=true;requestAnimationFrame(updateLeft);}};
      window.addEventListener('scroll',onLeft,{passive:true});
      window.addEventListener('resize',onLeft,{passive:true});
      updateLeft();
    }
  }
})();
