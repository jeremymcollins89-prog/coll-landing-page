/* "Thunder Road" shirt design: a real Thunderbird photo on a country road, with a storm and lightning brought into its sky */
var RMP=(function(){
var CAR='https://images.unsplash.com/photo-1692969958336-f13e74414350?w=2000&q=85';      /* Thunderbird on a country road at golden hour (2:3) */
var CLOUDS='https://images.unsplash.com/photo-1595867005771-4d3e811d0886?w=2000&q=85';   /* storm clouds */
var BOLTS='https://images.unsplash.com/photo-1584267385289-81fdaa6efe7a?w=2000&q=85';    /* lightning */
var W=1000,IH=1500,CROP=1120;
function design(o){
 o=o||{}; var q=o.small?900:2000;
 var car=CAR.replace('w=2000','w='+q), clouds=CLOUDS.replace('w=2000','w='+q), bolts=BOLTS.replace('w=2000','w='+q);
 var p=o.pre||'tr';
 var photo=
 '<defs>'+
  '<linearGradient id="'+p+'skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".31" stop-color="#fff"/><stop offset=".43" stop-color="#000"/></linearGradient>'+
  '<mask id="'+p+'sky" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+IH+'"><rect width="'+W+'" height="'+IH+'" fill="url(#'+p+'skyM)"/></mask>'+
  '<filter id="'+p+'mood" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="gamma" exponent="1.12"/><feFuncG type="gamma" exponent="1.15"/><feFuncB type="gamma" exponent="1.08"/></feComponentTransfer><feColorMatrix type="saturate" values=".9"/></filter>'+
  '<filter id="'+p+'cg" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".72 0 .06 0 0  0 .7 .08 0 0  .04 .06 .86 0 .02  0 0 0 1 0"/></filter>'+
  '<radialGradient id="'+p+'sun" cx=".27" cy=".385" r=".32"><stop offset="0" stop-color="#ffd38a" stop-opacity=".85"/><stop offset=".35" stop-color="#ff9e4a" stop-opacity=".35"/><stop offset="1" stop-color="#ff9e4a" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="'+p+'bf" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'+
  '<linearGradient id="'+p+'sf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".06" stop-color="#fff"/><stop offset=".94" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'+
  '<mask id="'+p+'f1" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+CROP+'"><rect width="'+W+'" height="'+CROP+'" fill="url(#'+p+'bf)"/></mask>'+
  '<mask id="'+p+'f2" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+CROP+'"><rect width="'+W+'" height="'+CROP+'" fill="url(#'+p+'sf)"/></mask>'+
  '<radialGradient id="'+p+'vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>'+
 '</defs>'+
 '<g mask="url(#'+p+'f2)"><g mask="url(#'+p+'f1)">'+
  '<image href="'+car+'" width="'+W+'" height="'+IH+'" filter="url(#'+p+'mood)"/>'+
  '<g mask="url(#'+p+'sky)" style="mix-blend-mode:darken"><image href="'+clouds+'" x="-200" y="-40" width="1400" height="720" preserveAspectRatio="xMidYMin slice" filter="url(#'+p+'cg)"/></g>'+
  '<g mask="url(#'+p+'sky)" style="mix-blend-mode:screen"><image href="'+bolts+'" x="-120" y="-30" width="1240" height="660" preserveAspectRatio="xMidYMin slice" opacity=".95"/></g>'+
  '<rect width="'+W+'" height="'+IH+'" fill="url(#'+p+'sun)" style="mix-blend-mode:screen"/>'+
  '<rect width="'+W+'" height="'+CROP+'" fill="url(#'+p+'vig)"/>'+
 '</g></g>';
 if(o.photoOnly) return {vb:'0 0 '+W+' 1000',inner:'<rect width="1000" height="1000" fill="#000"/>'+photo};
 var badge=o.badge?'<svg x="405" y="985" width="190" height="190" viewBox="0 0 240 240"><use href="#rmtc-logo"/></svg>':'';
 var ty=o.badge?1300:1218, sy=o.badge?1378:1300, H=o.badge?1430:1400;
 var inner='<rect width="'+W+'" height="'+H+'" fill="#000"/>'+photo+badge+
 '<text x="500" y="'+ty+'" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="150" fill="#F1E6CF" letter-spacing="18">THUNDER ROAD</text>'+
 '<text x="500" y="'+sy+'" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="46" fill="#5FB7B2" letter-spacing="12">ROCKY MOUNTAIN THUNDERBIRD CLUB</text>';
 return {vb:'0 0 '+W+' '+H,inner:inner};
}
function full(o){var d=design(o);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+d.vb+'">'+d.inner+'</svg>';}
function nest(o,x,y,w,h,par){var d=design(o);return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+d.vb+'" preserveAspectRatio="'+(par||'xMidYMid meet')+'">'+d.inner+'</svg>';}
return {thunderRoad:function(){return full({badge:true})},full:full,nest:nest};
})();
