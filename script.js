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

    // Work tiles: colour the one currently in the scroll focus band, revert the rest to grey
    var tiles=Array.prototype.slice.call(document.querySelectorAll('.work-grid .tile'));
    if(tiles.length){
      var pick=function(){
        var mid=window.innerHeight/2,best=null,bestD=Infinity;
        tiles.forEach(function(t){
          if(!t._in) return;
          var r=t.getBoundingClientRect(),c=r.top+r.height/2,d=Math.abs(c-mid);
          if(d<bestD){bestD=d;best=t;}
        });
        tiles.forEach(function(t){t.classList.toggle('is-active',t===best);});
      };
      var tio=new IntersectionObserver(function(entries){
        entries.forEach(function(e){e.target._in=e.isIntersecting;});
        pick();
      },{rootMargin:'-40% 0px -40% 0px',threshold:0});
      tiles.forEach(function(t){tio.observe(t);});
    }
  }
})();
