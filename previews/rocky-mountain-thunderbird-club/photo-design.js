/* Photo-real composite shirt design: Jim's '56 and Don's '63 nose to nose on a Colorado dirt road in a lightning storm */
var RMP=(function(){
var BG='https://images.unsplash.com/photo-1661204458427-2b131403e2bb?w=1800&q=85';      /* dirt road to the mountains (3:2) */
var CLOUDS='https://images.unsplash.com/photo-1595867005771-4d3e811d0886?w=1800&q=85';  /* storm clouds */
var BOLTS='https://images.unsplash.com/photo-1584267385289-81fdaa6efe7a?w=1800&q=85';   /* lightning */
var JIM={u:'https://live.staticflickr.com/65535/54245599237_e3eeea6c73_b.jpg',w:960,h:960,bx:[234,461,900,617],
 p:'272,469 307,472 372,472 485,472 558,469 640,465 735,461 840,465 886,477 897,504 900,525 892,549 868,557 856,585 824,601 792,591 772,557 520,569 501,601 461,617 412,601 388,569 299,566 242,562 234,538 242,525 250,485 267,472',win:''};
var DON={u:'https://live.staticflickr.com/65535/54244607583_ae56a36a19_b.jpg',w:1024,h:504,bx:[26,165,1003,430],
 p:'26,315 29,343 52,367 128,380 142,393 164,422 203,430 243,422 262,393 269,391 682,391 692,393 714,414 745,420 776,412 793,393 852,384 944,370 990,347 1003,321 996,282 977,269 918,252 839,243 787,243 773,249 734,197 682,170 603,165 452,165 439,177 433,184 343,243 302,249 197,239 105,246 52,269 33,291',
 win:'350,240 432,188 452,179 598,177 600,240'};
var W=1600,H=1067;
function car(c,id,x,yb,width,tone){
 var s=width/(c.bx[2]-c.bx[0]),tx=x-c.bx[0]*s,ty=yb-c.bx[3]*s,cw=(c.bx[2]-c.bx[0])*s;
 return ''+
 /* soft ground shadow */
 '<ellipse cx="'+(x+cw/2)+'" cy="'+(yb-4)+'" rx="'+(cw*.54)+'" ry="'+(cw*.05)+'" fill="#000" opacity=".75" filter="url(#sb)"/>'+
 '<g transform="translate('+tx.toFixed(1)+','+ty.toFixed(1)+') scale('+s.toFixed(4)+')">'+
  '<mask id="m'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="'+c.w+'" height="'+c.h+'"><polygon points="'+c.p+'" fill="#fff" filter="url(#feather)"/></mask>'+
  '<image href="'+c.u+'" width="'+c.w+'" height="'+c.h+'" mask="url(#m'+id+')" filter="url(#'+tone+')"/>'+
  (c.win?'<polygon points="'+c.win+'" fill="url(#glass)" mask="url(#m'+id+')"/>':'')+
  /* storm light: cool top-down shading over the car */
  '<rect x="0" y="0" width="'+c.w+'" height="'+c.h+'" fill="url(#carShade)" mask="url(#m'+id+')"/>'+
 '</g>';
}
function scene(){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' 1500">'+
 '<defs>'+
  '<filter id="sb" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="14"/></filter>'+
  '<filter id="feather" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.3"/></filter>'+
  '<filter id="grade" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".62 .05 .02 0 .0  .03 .64 .05 0 .0  .02 .07 .74 0 .03  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="1.25"/><feFuncG type="gamma" exponent="1.2"/><feFuncB type="gamma" exponent="1.1"/></feComponentTransfer></filter>'+
  '<filter id="jimTone" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".78 .03 0 0 0  .02 .8 .03 0 0  0 .04 .88 0 .02  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="1.35"/><feFuncG type="gamma" exponent="1.3"/><feFuncB type="gamma" exponent="1.2"/></feComponentTransfer></filter>'+
  '<filter id="donTone" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".9 .03 0 0 0  .02 .92 .03 0 0  0 .04 1 0 .02  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="1.15"/><feFuncG type="gamma" exponent="1.12"/><feFuncB type="gamma" exponent="1.05"/></feComponentTransfer></filter>'+
  '<linearGradient id="skyMask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".40" stop-color="#fff"/><stop offset=".55" stop-color="#000"/></linearGradient>'+
  '<mask id="sky" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'"><rect width="'+W+'" height="'+H+'" fill="url(#skyMask)"/></mask>'+
  '<linearGradient id="carShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a2a" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>'+
  '<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb4c4" stop-opacity=".55"/><stop offset=".35" stop-color="#1a2430" stop-opacity=".92"/><stop offset="1" stop-color="#0b1118" stop-opacity=".95"/></linearGradient>'+
  '<radialGradient id="vig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>'+
  '<radialGradient id="glow" cx=".52" cy=".2" r=".35"><stop offset="0" stop-color="#cfd8ff" stop-opacity=".22"/><stop offset="1" stop-color="#cfd8ff" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="frameFade" cx=".5" cy=".46" r=".6"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>'+
  '<mask id="frame" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'"><rect width="'+W+'" height="'+H+'" fill="url(#frameFade)"/></mask>'+
 '</defs>'+
 '<rect width="'+W+'" height="1500" fill="#000"/>'+
 '<g mask="url(#frame)">'+
  '<image href="'+BG+'" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice" filter="url(#grade)"/>'+
  /* storm clouds replace the clear sky */
  '<g mask="url(#sky)"><image href="'+CLOUDS+'" x="-120" y="-60" width="'+(W+240)+'" height="'+(H*.9)+'" preserveAspectRatio="xMidYMin slice" opacity=".97" filter="url(#grade)"/></g>'+
  /* real lightning, screen-blended into the sky */
  '<g mask="url(#sky)" style="mix-blend-mode:screen"><image href="'+BOLTS+'" x="0" y="-40" width="'+W+'" height="'+(H*.8)+'" preserveAspectRatio="xMidYMin slice" opacity=".95"/></g>'+
  '<rect width="'+W+'" height="'+H+'" fill="url(#glow)"/>'+
  car(JIM,'j',95,1012,700,'jimTone')+
  car(DON,'d',815,1008,700,'donTone')+
  '<rect width="'+W+'" height="'+H+'" fill="url(#vig)"/>'+
 '</g>'+
 '<text x="800" y="1205" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="190" fill="#F1E6CF" letter-spacing="22">THUNDER ROAD</text>'+
 '<path d="M310 1262 H560 M1040 1262 H1290" stroke="#5FB7B2" stroke-width="4"/>'+
 '<text x="800" y="1276" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="48" fill="#5FB7B2" letter-spacing="14">JIM\'S \'56  ·  DON\'S \'63</text>'+
 '<text x="800" y="1370" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="58" fill="#F1E6CF" letter-spacing="12">ROCKY MOUNTAIN THUNDERBIRD CLUB</text>'+
 '<text x="800" y="1440" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="40" fill="#8E9AA2" letter-spacing="16">EST. 1980  ·  COLORADO</text>'+
 '</svg>';
}
return {thunderRoad:scene};
})();
