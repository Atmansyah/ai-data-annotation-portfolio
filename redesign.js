(function(){
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var c=document.getElementById('net');if(!c)return;
var x=c.getContext('2d'),w,h,p=[];
function size(){w=c.width=c.offsetWidth;h=c.height=c.offsetHeight;p=[];for(var i=0,n=w<700?32:75;i<n;i++)p.push({x:Math.random()*w,y:Math.random()*h,a:Math.random()*.4-.2,b:Math.random()*.4-.2});draw()}
function draw(){
x.clearRect(0,0,w,h);
p.forEach(function(q,i){
if(!still){q.x+=q.a;q.y+=q.b;if(q.x<0||q.x>w)q.a*=-1;if(q.y<0||q.y>h)q.b*=-1}
for(var j=i+1;j<p.length;j++){var r=p[j],d=Math.hypot(q.x-r.x,q.y-r.y);if(d<130){x.strokeStyle='rgba(70,150,255,'+(1-d/130)*.45+')';x.beginPath();x.moveTo(q.x,q.y);x.lineTo(r.x,r.y);x.stroke()}}
x.fillStyle=i%5?'#3de8ff':'#9b6bff';x.fillRect(q.x-1.5,q.y-1.5,3,3);
});
}
function loop(){draw();requestAnimationFrame(loop)}
size();addEventListener('resize',size);
if(!still)loop();
})();
:root{--violet:#c56bff;--line:rgba(180,110,255,.38)}
body{background:radial-gradient(900px 600px at 80% 5%,rgba(190,70,255,.38),transparent 70%),radial-gradient(1000px 700px at 0 45%,rgba(90,60,220,.38),transparent 70%),#0d0524}
header{background:rgba(16,6,40,.86)}
.box,.facts li{background:linear-gradient(145deg,rgba(110,45,180,.4),rgba(20,8,48,.72))}
.hero{background:radial-gradient(1.5px 1.5px at 23px 31px,#fff 50%,transparent) 0 0/137px 127px,radial-gradient(2px 2px at 119px 53px,#d9a6ff 50%,transparent) 0 0/181px 167px,radial-gradient(600px 500px at 75% 45%,rgba(170,60,255,.32),transparent 70%)}
