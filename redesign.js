(function(){
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!still&&'IntersectionObserver' in window){
  document.documentElement.classList.add('js');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.remove('rv');io.unobserve(t);}})},{threshold:.1});
  document.querySelectorAll('section h2,section .box,.job').forEach(function(el){el.classList.add('rv');io.observe(el)});
}
var c=document.getElementById('net');if(!c)return;
var x=c.getContext('2d'),w,h,p=[],seen=true,raf;
function size(){w=c.width=c.offsetWidth;h=c.height=c.offsetHeight;p=[];for(var i=0,n=w<700?32:75;i<n;i++)p.push({x:Math.random()*w,y:Math.random()*h,a:Math.random()*.4-.2,b:Math.random()*.4-.2});draw()}
function draw(){
  x.clearRect(0,0,w,h);
  p.forEach(function(q,i){
    if(!still){q.x+=q.a;q.y+=q.b;if(q.x<0||q.x>w)q.a*=-1;if(q.y<0||q.y>h)q.b*=-1}
    for(var j=i+1;j<p.length;j++){var r=p[j],d=Math.hypot(q.x-r.x,q.y-r.y);if(d<130){x.strokeStyle='rgba(70,150,255,'+(1-d/130)*.45+')';x.beginPath();x.moveTo(q.x,q.y);x.lineTo(r.x,r.y);x.stroke()}}
    x.fillStyle=i%5?'#3de8ff':'#9b6bff';x.fillRect(q.x-1.5,q.y-1.5,3,3);
  });
}
function loop(){draw();raf=requestAnimationFrame(loop)}
function run(){cancelAnimationFrame(raf);if(seen&&!still)loop()}
size();addEventListener('resize',size);
if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;run()}).observe(c);else run();
})();
