/* RMTC shirt designs: 3-ink screen-print style (cream, teal, red) for black shirts */
var RM=(function(){
var CREAM='#F1E6CF',TEAL='#5FB7B2',RED='#D23B3F',BLACK='#000';
var JIM={u:'https://live.staticflickr.com/65535/54245599237_e3eeea6c73_b.jpg',w:960,h:960,bx:[234,420,900,617],ink:'inkLight',
 p:'272,469 307,472 372,472 485,472 558,469 566,428 622,420 679,423 735,461 840,465 886,477 897,504 900,525 892,549 868,557 856,585 824,601 792,591 772,557 520,569 501,601 461,617 412,601 388,569 299,566 242,562 234,538 242,525 250,485 267,472'};
var DON={u:'https://live.staticflickr.com/65535/54244607583_ae56a36a19_b.jpg',w:1024,h:504,bx:[26,165,1003,430],ink:'inkDark',
 p:'26,315 29,343 52,367 128,380 142,393 164,422 203,430 243,422 262,393 269,391 682,391 692,393 714,414 745,420 776,412 793,393 852,384 944,370 990,347 1003,321 996,282 977,269 918,252 839,243 787,243 773,249 734,197 682,170 603,165 452,165 439,177 433,184 343,243 302,249 197,239 105,246 52,269 33,291'};
var uid=0;
function lum(){return '<feColorMatrix type="matrix" values=".3 .55 .15 0 0 .3 .55 .15 0 0 .3 .55 .15 0 0 0 0 0 1 0"/>';}
function pal(){return '<feComponentTransfer><feFuncR type="discrete" tableValues="0 0 .373 .373 .945 .945"/><feFuncG type="discrete" tableValues="0 0 .718 .718 .902 .902"/><feFuncB type="discrete" tableValues="0 0 .698 .698 .812 .812"/></feComponentTransfer>';}
function contrast(sl,ic){return '<feComponentTransfer><feFuncR type="linear" slope="'+sl+'" intercept="'+ic+'"/><feFuncG type="linear" slope="'+sl+'" intercept="'+ic+'"/><feFuncB type="linear" slope="'+sl+'" intercept="'+ic+'"/></feComponentTransfer>';}
var DEFS='<defs>'+
 '<filter id="inkLight" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.2"/>'+lum()+contrast(1.45,-.12)+pal()+'</filter>'+
 '<filter id="inkDark" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.8"/>'+lum()+contrast(1.5,.02)+pal()+'</filter>'+
 '<filter id="grit" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -16 10.6"/></filter>'+
 '<mask id="distress" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1150"><rect width="1000" height="1150" fill="#fff" filter="url(#grit)"/></mask>'+
 '<pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.1" fill="'+CREAM+'"/></pattern>'+
 '<pattern id="dotsS" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.3" fill="'+TEAL+'"/></pattern>'+
 '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>'+
 '<mask id="roadFade" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1150"><rect x="0" y="640" width="1000" height="260" fill="url(#fade)"/></mask>'+
 '</defs>';
function rays(cx,cy,r){var s='';for(var a=-180;a<=0;a+=6){var t=a*Math.PI/180;s+='M'+cx+' '+cy+' L'+(cx+Math.cos(t)*r).toFixed(1)+' '+(cy+Math.sin(t)*r).toFixed(1)+' ';}return '<path d="'+s+'" stroke="'+TEAL+'" stroke-width="3.2" opacity=".75"/>';}
function bolt(x,y,s,flip){var f=flip?-1:1;var pts=[[0,0],[34,0],[16,64],[44,64],[-6,178],[8,92],[-20,92]].map(function(p){return (x+p[0]*s*f).toFixed(1)+','+(y+p[1]*s).toFixed(1)}).join(' ');
 var sh=[[0,0],[34,0],[16,64],[44,64],[-6,178],[8,92],[-20,92]].map(function(p){return (x+7*s*f+p[0]*s*f).toFixed(1)+','+(y+6*s+p[1]*s).toFixed(1)}).join(' ');
 return '<polygon points="'+sh+'" fill="'+TEAL+'"/><polygon points="'+pts+'" fill="'+CREAM+'" stroke="'+BLACK+'" stroke-width="4" stroke-linejoin="round"/>';}
/* scene inside a circle centered (500,560) r=330 */
function scene(id){
 var cx=500,cy=560,r=330,hz=650;
 var mtn='170,'+hz+' 235,560 280,595 360,470 425,548 492,505 560,568 640,448 712,540 772,498 830,600 830,'+hz;
 var caps='<polygon points="360,470 388,506 374,500 362,516 350,500 338,505" fill="'+CREAM+'"/>'+
  '<polygon points="640,448 670,488 655,482 642,498 630,483 616,490" fill="'+CREAM+'"/>'+
  '<polygon points="492,505 512,528 501,524 492,535 483,525 474,528" fill="'+CREAM+'"/>'+
  '<polygon points="235,560 252,580 243,577 235,588 226,578 220,580" fill="'+CREAM+'"/>'+
  '<polygon points="772,498 792,522 781,518 772,529 763,519 756,521" fill="'+CREAM+'"/>';
 var posts='';for(var i=0;i<6;i++){var t=i/5,y=hz+12+t*t*200,dx=40+t*230,h=8+t*30,w=3+t*5;posts+='<rect x="'+(cx-dx-w-30*t)+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" fill="'+CREAM+'"/><rect x="'+(cx+dx+30*t)+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" fill="'+CREAM+'"/>';}
 return '<clipPath id="disc'+id+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/></clipPath>'+
 '<g clip-path="url(#disc'+id+')">'+
  '<rect x="0" y="0" width="1000" height="1000" fill="'+BLACK+'"/>'+
  rays(cx,hz,r+40)+
  bolt(530,250,1.15,false)+bolt(300,300,.72,true)+bolt(720,290,.7,false)+
  '<polygon points="'+mtn+'" fill="'+BLACK+'" stroke="'+CREAM+'" stroke-width="5" stroke-linejoin="round"/>'+caps+
  '<path d="M180 '+(hz-30)+' H820" stroke="'+TEAL+'" stroke-width="2" opacity=".0"/>'+
  '<rect x="0" y="'+hz+'" width="1000" height="400" fill="'+BLACK+'"/>'+
  '<path d="M170 '+(hz+18)+' H830 M170 '+(hz+40)+' H830 M170 '+(hz+70)+' H830" stroke="'+TEAL+'" stroke-width="3" opacity=".8"/>'+
  '<polygon points="'+(cx-8)+','+hz+' '+(cx+8)+','+hz+' '+(cx+175)+',900 '+(cx-175)+',900" fill="'+BLACK+'"/>'+
  '<polygon points="'+(cx-8)+','+hz+' '+(cx+8)+','+hz+' '+(cx+175)+',900 '+(cx-175)+',900" fill="url(#dots)" mask="url(#roadFade)"/>'+
  '<path d="M'+(cx-8)+' '+hz+' L'+(cx-175)+' 900 M'+(cx+8)+' '+hz+' L'+(cx+175)+' 900" stroke="'+CREAM+'" stroke-width="5"/>'+
  posts+
 '</g>'+
 '<line x1="'+(cx-r)+'" y1="'+hz+'" x2="'+(cx+r)+'" y2="'+hz+'" stroke="'+CREAM+'" stroke-width="5"/>'+
 '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+CREAM+'" stroke-width="9"/>'+
 '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+18)+'" fill="none" stroke="'+TEAL+'" stroke-width="4"/>';
}
function car(c,x,yBottom,width,id){
 var s=width/(c.bx[2]-c.bx[0]),ty=yBottom-c.bx[3]*s,tx=x-c.bx[0]*s;
 var sw=1/s;
 return '<g transform="translate('+tx.toFixed(1)+','+ty.toFixed(1)+') scale('+s.toFixed(4)+')">'+
  '<clipPath id="cc'+id+'"><polygon points="'+c.p+'"/></clipPath>'+
  '<polygon points="'+c.p+'" fill="'+BLACK+'" stroke="'+BLACK+'" stroke-width="'+(26*sw)+'" stroke-linejoin="round"/>'+
  '<image href="'+c.u+'" width="'+c.w+'" height="'+c.h+'" clip-path="url(#cc'+id+')" filter="url(#'+c.ink+')"/>'+
  '<polygon points="'+c.p+'" fill="none" stroke="'+CREAM+'" stroke-width="'+(4.5*sw)+'" stroke-linejoin="round"/>'+
 '</g>';
}
function script(txt,x,y,size,rot){
 return '<g transform="rotate('+rot+' '+x+' '+y+')"><text x="'+x+'" y="'+(y+8)+'" text-anchor="middle" font-family="Yellowtail,cursive" font-size="'+size+'" fill="'+TEAL+'">'+txt+'</text>'+
 '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Yellowtail,cursive" font-size="'+size+'" fill="'+RED+'" stroke="'+CREAM+'" stroke-width="7" paint-order="stroke" stroke-linejoin="round">'+txt+'</text></g>';
}
function wrap(inner){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1150">'+DEFS+'<g>'+inner+'</g></svg>';}
function thunderRoad(){
 var id=++uid;
 return wrap(
  '<text x="500" y="112" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="96" fill="'+CREAM+'" letter-spacing="16">ROCKY MOUNTAIN</text>'+
  '<path d="M150 148 H272 M728 148 H850" stroke="'+TEAL+'" stroke-width="4"/>'+
  '<text x="500" y="163" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="44" fill="'+TEAL+'" letter-spacing="14">THUNDERBIRD CLUB</text>'+
  scene(id)+
  car(JIM,22,868,478,'j'+id)+car(DON,500,866,478,'d'+id)+
  '<text x="250" y="912" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="34" fill="'+CREAM+'" letter-spacing="6">JIM\'S \'56</text>'+
  '<text x="750" y="912" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="34" fill="'+CREAM+'" letter-spacing="6">DON\'S \'63</text>'+
  script('Thunder Road',500,1032,150,-5)+
  '<text x="500" y="1118" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="46" fill="'+TEAL+'" letter-spacing="12">EST. 1980  ★  COLORADO</text>'
 );
}
function single(c,year,nick,id){
 return wrap(
  '<path id="ta'+id+'" d="M112 560 A388 388 0 0 1 888 560"/>'+
  '<text font-family="\'Bebas Neue\',Impact,sans-serif" font-size="70" fill="'+CREAM+'" letter-spacing="14"><textPath href="#ta'+id+'" startOffset="50%" text-anchor="middle">ROCKY MOUNTAIN T-BIRD CLUB</textPath></text>'+
  scene(id)+
  car(c,95,872,810,'s'+id)+
  script(nick,500,1010,170,-5)+
  '<text x="500" y="1100" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="52" fill="'+TEAL+'" letter-spacing="14">'+year+'  ★  COLORADO</text>'
 );
}
return {
 thunderRoad:thunderRoad,
 classic:function(){return single(JIM,'1956','Classic Bird',++uid)},
 bullet:function(){return single(DON,'1963','Bullet Bird',++uid)}
};
})();
