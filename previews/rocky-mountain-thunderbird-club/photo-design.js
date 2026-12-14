/* Photo-real composite shirt design: Jim's '56 and Don's '63 nose to nose on a Colorado dirt road in a lightning storm */
var RMP=(function(){
var BG='https://images.unsplash.com/photo-1661204458427-2b131403e2bb?w=1800&q=85';      /* dirt road to the mountains (3:2) */
var CLOUDS='https://images.unsplash.com/photo-1595867005771-4d3e811d0886?w=1800&q=85';  /* storm clouds */
var BOLTS='https://images.unsplash.com/photo-1584267385289-81fdaa6efe7a?w=1800&q=85';   /* lightning */
var JIM={u:'https://live.staticflickr.com/65535/54245599237_e3eeea6c73_b.jpg',w:960,h:960,bx:[244,422,900,615],
 p:'272,469 289,476 298,491 338,485 404,477 449,474 493,474 532,477 545,470 550,432 626,422 637,435 661,462 679,466 705,462 739,463 745,471 780,473 825,474 869,476 891,480 900,488 900,506 897,532 900,546 895,555 882,557 866,563 864,577 855,590 838,596 824,596 807,590 789,577 783,563 767,570 705,579 648,581 572,580 521,580 510,580 501,597 484,611 457,615 431,611 413,595 404,573 374,573 340,566 334,562 316,568 285,566 266,562 255,551 244,542 246,538 266,529 263,511 268,487',
 win:'545,470 550,432 626,422 637,435 659,462 640,468 560,474',gl:'glassJ',wheels:[[457,615],[824,596]]};
var DON={u:'https://live.staticflickr.com/65535/54244607583_ae56a36a19_b.jpg',w:1024,h:504,bx:[27,162,1000,428],
 p:'28,313 41,295 61,284 101,268 127,261 147,239 212,234 311,233 344,239 446,182 449,168 535,162 600,163 697,166 717,179 750,219 776,249 782,255 841,260 894,265 973,272 986,282 996,295 1000,311 999,328 989,344 973,357 960,364 927,370 841,377 789,380 786,390 776,413 743,423 717,420 700,400 697,388 598,392 410,397 291,395 265,382 259,392 239,418 203,428 166,418 143,382 140,372 127,384 81,382 58,372 44,353 31,336 27,318',
 win:'352,240 446,184 535,172 598,172 600,256 360,256',wheels:[[203,428],[743,423]]};
var W=1600,H=1067;
function car(c,id,x,yb,width,tone){
 var s=width/(c.bx[2]-c.bx[0]),tx=x-c.bx[0]*s,ty=yb-c.bx[3]*s,cw=(c.bx[2]-c.bx[0])*s;
 var tires=c.wheels.map(function(w){return '<ellipse cx="'+(tx+w[0]*s).toFixed(1)+'" cy="'+(ty+w[1]*s-2).toFixed(1)+'" rx="'+(cw*.075)+'" ry="'+(cw*.013)+'" fill="#000" opacity=".95" filter="url(#cs)"/>'}).join('');
 var m='url(#m'+id+')';
 return ''+
 '<ellipse cx="'+(x+cw/2)+'" cy="'+(yb-6)+'" rx="'+(cw*.56)+'" ry="'+(cw*.045)+'" fill="#000" opacity=".8" filter="url(#sb)"/>'+tires+
 '<g transform="translate('+tx.toFixed(1)+','+ty.toFixed(1)+') scale('+s.toFixed(4)+')">'+
  '<mask id="m'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="'+c.w+'" height="'+c.h+'"><polygon points="'+c.p+'" fill="#fff" filter="url(#feather)"/></mask>'+
  '<image href="'+c.u+'" width="'+c.w+'" height="'+c.h+'" mask="'+m+'" filter="url(#'+tone+')"/>'+
  '<polygon points="'+c.win+'" fill="url(#'+(c.gl||'glass')+')" mask="'+m+'"/>'+
  '<rect width="'+c.w+'" height="'+c.h+'" fill="#3a2f66" mask="'+m+'" style="mix-blend-mode:multiply" opacity=".45"/>'+
  '<rect x="'+c.bx[0]+'" y="'+c.bx[1]+'" width="'+(c.bx[2]-c.bx[0])+'" height="'+(c.bx[3]-c.bx[1])+'" fill="url(#rim)" mask="'+m+'" style="mix-blend-mode:screen"/>'+
  '<rect x="'+c.bx[0]+'" y="'+c.bx[1]+'" width="'+(c.bx[2]-c.bx[0])+'" height="'+(c.bx[3]-c.bx[1])+'" fill="url(#ground)" mask="'+m+'"/>'+
 '</g>';
}
function scene(){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' 1360">'+
 '<defs>'+
  '<filter id="sb" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="14"/></filter>'+
  '<filter id="feather" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1"/></filter>'+'<filter id="cs" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="5"/></filter>'+'<linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dcff" stop-opacity=".55"/><stop offset=".35" stop-color="#9aa4ff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity="0"/></linearGradient>'+'<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#05060c" stop-opacity=".55"/></linearGradient>'+
  '<filter id="grade" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".62 .05 .02 0 .0  .03 .64 .05 0 .0  .02 .07 .74 0 .03  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="1.25"/><feFuncG type="gamma" exponent="1.2"/><feFuncB type="gamma" exponent="1.1"/></feComponentTransfer></filter>'+
  '<filter id="jimTone" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".8 .04 0 0 0  .03 .8 .04 0 0  0 .05 .86 0 .02  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="1.5"/><feFuncG type="gamma" exponent="1.45"/><feFuncB type="gamma" exponent="1.3"/></feComponentTransfer></filter>'+
  '<filter id="donTone" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1.05 .04 0 0 0  .03 1.05 .04 0 0  0 .05 1.12 0 .02  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="1.1"/><feFuncG type="gamma" exponent="1.08"/><feFuncB type="gamma" exponent="1.02"/></feComponentTransfer></filter>'+
  '<linearGradient id="skyMask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".40" stop-color="#fff"/><stop offset=".55" stop-color="#000"/></linearGradient>'+
  '<mask id="sky" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'"><rect width="'+W+'" height="'+H+'" fill="url(#skyMask)"/></mask>'+
  '<linearGradient id="carShadeOld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a2a" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>'+
  '<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb4c4" stop-opacity=".55"/><stop offset=".35" stop-color="#1a2430" stop-opacity=".92"/><stop offset="1" stop-color="#0b1118" stop-opacity=".95"/></linearGradient>'+
  '<linearGradient id="glassJ" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b5472" stop-opacity=".96"/><stop offset=".28" stop-color="#7d86ad" stop-opacity=".9"/><stop offset=".34" stop-color="#262c3d" stop-opacity=".97"/><stop offset="1" stop-color="#0e121b" stop-opacity=".98"/></linearGradient>'+
  '<radialGradient id="vig" cx=".5" cy=".55" r=".8"><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>'+
  '<radialGradient id="glow" cx=".52" cy=".2" r=".35"><stop offset="0" stop-color="#cfd8ff" stop-opacity=".22"/><stop offset="1" stop-color="#cfd8ff" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="frameFade" cx=".5" cy=".5" r=".7"><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>'+
  '<mask id="frame" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'"><rect width="'+W+'" height="'+H+'" fill="url(#frameFade)"/></mask>'+
 '</defs>'+
 '<rect width="'+W+'" height="1360" fill="#000"/>'+
 '<g mask="url(#frame)">'+
  '<image href="'+BG+'" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice" filter="url(#grade)"/>'+
  /* storm clouds replace the clear sky */
  '<g mask="url(#sky)"><image href="'+CLOUDS+'" x="-120" y="-60" width="'+(W+240)+'" height="'+(H*.9)+'" preserveAspectRatio="xMidYMin slice" opacity=".97" filter="url(#grade)"/></g>'+
  /* real lightning, screen-blended into the sky */
  '<g mask="url(#sky)" style="mix-blend-mode:screen"><image href="'+BOLTS+'" x="0" y="-40" width="'+W+'" height="'+(H*.8)+'" preserveAspectRatio="xMidYMin slice" opacity=".95"/></g>'+
  '<rect width="'+W+'" height="'+H+'" fill="url(#glow)"/>'+
  car(JIM,'j',95,905,700,'jimTone')+
  car(DON,'d',805,901,700,'donTone')+
  '<rect width="'+W+'" height="'+H+'" fill="url(#vig)"/>'+
 '</g>'+
 '<text x="800" y="1205" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="190" fill="#F1E6CF" letter-spacing="22">THUNDER ROAD</text>'+
 '<text x="800" y="1300" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="58" fill="#5FB7B2" letter-spacing="14">ROCKY MOUNTAIN THUNDERBIRD CLUB</text>'+
 '</svg>';
}
return {thunderRoad:scene};
})();
