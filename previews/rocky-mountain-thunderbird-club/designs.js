var RM=(function(){
var JIM={u:'https://live.staticflickr.com/65535/54245599237_e3eeea6c73_b.jpg',w:960,h:960,bx:[234,420,900,617],
 p:'272,469 307,472 372,472 485,472 558,469 566,428 622,420 679,423 735,461 840,465 886,477 897,504 900,525 892,549 868,557 856,585 824,601 792,591 772,557 520,569 501,601 461,617 412,601 388,569 299,566 242,562 234,538 242,525 250,485 267,472'};
var DON={u:'https://live.staticflickr.com/65535/54244607583_ae56a36a19_b.jpg',w:1024,h:504,bx:[26,165,1003,430],
 p:'26,315 29,343 52,367 128,380 142,393 164,422 203,430 243,422 262,393 269,391 682,391 692,393 714,414 745,420 776,412 793,393 852,384 944,370 990,347 1003,321 996,282 977,269 918,252 839,243 787,243 773,249 734,197 682,170 603,165 452,165 439,177 433,184 343,243 302,249 197,239 105,246 52,269 33,291'};
var uid=0;
function car(c,x,yBottom,width,id,flip){
 var s=width/(c.bx[2]-c.bx[0]), hgt=(c.bx[3]-c.bx[1])*s;
 var tx=x-c.bx[0]*s, ty=yBottom-c.bx[3]*s;
 var cp='cp'+id;
 var tr=flip?'translate('+(x+width)+','+ty+') scale('+(-s)+','+s+') translate('+(-c.bx[0])+',0)':'translate('+tx+','+ty+') scale('+s+')';
 if(flip) tr='translate('+(x+width+c.bx[0]*s)+','+ty+') scale('+(-s)+','+s+')';
 return '<ellipse cx="'+(x+width/2)+'" cy="'+(yBottom+4)+'" rx="'+(width*.52)+'" ry="'+(hgt*.12)+'" fill="#000" opacity=".55" filter="url(#bl'+id+')"/>'+
  '<filter id="bl'+id+'"><feGaussianBlur stdDeviation="6"/></filter>'+
  '<g transform="'+tr+'"><clipPath id="'+cp+'"><polygon points="'+c.p+'"/></clipPath>'+
  '<polygon points="'+c.p+'" fill="none" stroke="#9ED8D4" stroke-width="'+(7/s)+'" opacity=".55" filter="url(#glow'+id+')"/>'+
  '<filter id="glow'+id+'" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="'+(6/s)+'"/></filter>'+
  '<image href="'+c.u+'" width="'+c.w+'" height="'+c.h+'" clip-path="url(#'+cp+')" filter="url(#pop)"/>'+
  '<polygon points="'+c.p+'" fill="none" stroke="#F4EBD6" stroke-width="'+(2.2/s)+'" stroke-linejoin="round" opacity=".9"/></g>';
}
function bolt(pts,w){return '<polyline points="'+pts+'" fill="none" stroke="#9ED8D4" stroke-width="'+(w*3.2)+'" opacity=".45" filter="url(#bglow)" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="#FFF8E1" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';}
var defs='<defs>'+
 '<filter id="pop" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="-.06"/><feFuncG type="linear" slope="1.25" intercept="-.06"/><feFuncB type="linear" slope="1.25" intercept="-.06"/></feComponentTransfer><feColorMatrix type="saturate" values="1.25"/></filter>'+
 '<filter id="bglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>'+
 '<filter id="cloud"><feGaussianBlur stdDeviation="18"/></filter>'+
 '<radialGradient id="sky" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#3B5566"/><stop offset=".5" stop-color="#1B2B36"/><stop offset="1" stop-color="#0A1218"/></radialGradient>'+
 '<linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A88B66"/><stop offset="1" stop-color="#5E4A36"/></linearGradient>'+
 '<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E4A2C"/><stop offset="1" stop-color="#15180F"/></linearGradient>'+
 '<path id="arcTop" d="M170 470 A330 330 0 0 1 830 470"/>'+'<linearGradient id="mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B7686"/><stop offset="1" stop-color="#2A3C48"/></linearGradient>'+
 '</defs>';
function scene(){
 return '<rect width="1000" height="560" fill="url(#sky)"/>'+
 '<g opacity=".55" filter="url(#cloud)"><ellipse cx="200" cy="140" rx="230" ry="60" fill="#56707F"/><ellipse cx="760" cy="120" rx="260" ry="70" fill="#4A6372"/><ellipse cx="500" cy="80" rx="200" ry="50" fill="#6A8594"/></g>'+
 bolt('560,40 535,140 565,150 520,260 548,268 500,380',5)+bolt('535,140 495,180 505,200 470,230',2.4)+
 bolt('150,60 175,150 150,158 190,250',3.2)+bolt('860,50 830,130 856,138 815,230',3.2)+
 '<polygon points="0,470 90,380 140,410 230,300 300,370 360,330 430,420 500,350 560,410 640,290 720,370 790,330 870,400 940,340 1000,390 1000,560 0,560" fill="url(#mtn)"/>'+
 
 '<polygon points="230,300 258,332 244,329 226,346 214,322" fill="#EFE7D6"/><polygon points="640,290 670,328 652,323 637,340 624,316" fill="#EFE7D6"/><polygon points="500,350 520,372 508,370 497,382 490,366" fill="#EFE7D6"/>'+
 '<polygon points="0,500 120,440 220,470 330,420 450,480 560,440 680,470 800,430 900,470 1000,450 1000,560 0,560" fill="#1A2731"/>'+
 '<rect y="520" width="1000" height="300" fill="url(#grass)"/>'+
 '<polygon points="478,520 522,520 980,820 20,820" fill="url(#road)"/>'+
 '<path d="M490 520 L330 820 M510 520 L670 820" stroke="#4A3A2A" stroke-width="10" opacity=".5"/>'+
 '<path d="M497 520 L470 820 M503 520 L530 820" stroke="#C4A985" stroke-width="5" opacity=".35"/>'+
 [0,1,2,3,4,5].map(function(i){var y=530+i*i*9+i*14,dx=60+i*i*14+i*20,h=10+i*7;return '<rect x="'+(470-dx)+'" y="'+(y-h)+'" width="'+(2+i)+'" height="'+h+'" fill="#7A6247"/><rect x="'+(530+dx)+'" y="'+(y-h)+'" width="'+(2+i)+'" height="'+h+'" fill="#7A6247"/>'}).join('')+
 '<path d="M'+[0,1,2,3,4].map(function(i){var y=530+i*i*9+i*14,dx=60+i*i*14+i*20,h=10+i*7;return (470-dx)+' '+(y-h*.7)}).join(' L')+'" stroke="#8A7458" stroke-width="1.5" fill="none" opacity=".7"/>'+
 '<path d="M'+[0,1,2,3,4].map(function(i){var y=530+i*i*9+i*14,dx=60+i*i*14+i*20,h=10+i*7;return (530+dx)+' '+(y-h*.7)}).join(' L')+'" stroke="#8A7458" stroke-width="1.5" fill="none" opacity=".7"/>';
}
// Design 1: both birds facing each other
function thunderRoad(){
 var id=++uid; var W='M60 470 A440 440 0 0 1 940 470 L940 830 Q500 880 60 830Z';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">'+defs+
 '<clipPath id="win'+id+'"><path d="'+W+'"/></clipPath>'+
 '<g clip-path="url(#win'+id+')"><g transform="translate(0,190) scale(1,.92)">'+scene()+'</g><rect y="0" width="1000" height="200" fill="#0A1218"/><g transform="translate(0,40)"><rect width="1000" height="170" fill="url(#sky)" opacity=".9"/></g></g>'+
 '<path d="'+W+'" fill="none" stroke="#F4EBD6" stroke-width="6"/>'+
 '<path d="M76 474 A424 424 0 0 1 924 474 L924 816 Q500 864 76 816Z" fill="none" stroke="#9ED8D4" stroke-width="2"/>'+
 car(JIM,40,812,455,'j'+id,false)+car(DON,505,808,455,'d'+id,false)+
 '<text font-family="\'DM Serif\',Georgia,serif" font-size="44" fill="#F4EBD6" letter-spacing="7"><textPath href="#arcTop" startOffset="50%" text-anchor="middle">ROCKY MOUNTAIN</textPath></text>'+
 '<text x="500" y="925" text-anchor="middle" font-family="\'DM Serif\',Georgia,serif" font-size="86" fill="#F4EBD6" letter-spacing="3">THUNDER ROAD</text>'+
 '<text x="500" y="975" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-weight="700" font-size="25" fill="#9ED8D4" letter-spacing="9">THUNDERBIRD CLUB · COLORADO · EST. 1980</text>'+
 '</svg>';
}
// Design 2/3: single car roundel
function roundel(c,year,name,flip){
 var id=++uid;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">'+defs+
 '<path id="rt'+id+'" d="M150 500 A350 350 0 0 1 850 500"/><path id="rb'+id+'" d="M120 500 A380 380 0 0 0 880 500"/>'+
 '<clipPath id="rc'+id+'"><circle cx="500" cy="500" r="300"/></clipPath>'+
 '<circle cx="500" cy="500" r="430" fill="none" stroke="#F4EBD6" stroke-width="7"/><circle cx="500" cy="500" r="414" fill="none" stroke="#9ED8D4" stroke-width="2"/>'+
 '<circle cx="500" cy="500" r="306" fill="none" stroke="#F4EBD6" stroke-width="5"/>'+
 '<g clip-path="url(#rc'+id+')"><g transform="translate(0,160)">'+scene()+'</g></g>'+
 car(c,170,700,660,'r'+id,flip)+
 '<text font-family="\'DM Serif\',Georgia,serif" font-size="64" fill="#F4EBD6" letter-spacing="8"><textPath href="#rt'+id+'" startOffset="50%" text-anchor="middle">'+year+'</textPath></text>'+
 '<text font-family="\'DM Serif\',Georgia,serif" font-size="52" fill="#F4EBD6" letter-spacing="7"><textPath href="#rb'+id+'" startOffset="50%" text-anchor="middle">'+name+'</textPath></text>'+
 '<text x="80" y="515" font-family="Manrope,Arial,sans-serif" font-weight="700" font-size="30" fill="#9ED8D4" text-anchor="middle">★</text><text x="920" y="515" font-family="Manrope,Arial,sans-serif" font-weight="700" font-size="30" fill="#9ED8D4" text-anchor="middle">★</text>'+
 '</svg>';
}
return {thunderRoad:thunderRoad,classic:function(){return roundel(JIM,'1956 CLASSIC BIRD','RMTC · COLORADO',false)},bullet:function(){return roundel(DON,'1963 BULLET BIRD','RMTC · COLORADO',false)}};
})();
