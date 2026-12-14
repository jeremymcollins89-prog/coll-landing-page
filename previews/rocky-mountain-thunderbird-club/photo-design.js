/* "Thunder Road" shirt design: a real Thunderbird photo on a country road, with a storm and lightning brought into its sky */
var RMP=(function(){
var CAR='https://images.unsplash.com/photo-1692969958336-f13e74414350?w=2000&q=85';      /* Thunderbird on a country road at golden hour (2:3) */
var CLOUDS='https://images.unsplash.com/photo-1595867005771-4d3e811d0886?w=2000&q=85';   /* storm clouds */
var BOLTS='https://images.unsplash.com/photo-1584267385289-81fdaa6efe7a?w=2000&q=85';    /* lightning */
var W=1000,IH=1500,CROP=1120;
function design(){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' 1400">'+
 '<defs>'+
  '<linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".31" stop-color="#fff"/><stop offset=".43" stop-color="#000"/></linearGradient>'+
  '<mask id="sky" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+IH+'"><rect width="'+W+'" height="'+IH+'" fill="url(#skyM)"/></mask>'+
  '<filter id="mood" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="gamma" exponent="1.12"/><feFuncG type="gamma" exponent="1.15"/><feFuncB type="gamma" exponent="1.08"/></feComponentTransfer><feColorMatrix type="saturate" values=".9"/></filter>'+
  '<filter id="cloudGrade" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".72 0 .06 0 0  0 .7 .08 0 0  .04 .06 .86 0 .02  0 0 0 1 0"/></filter>'+
  '<radialGradient id="sun" cx=".27" cy=".385" r=".32"><stop offset="0" stop-color="#ffd38a" stop-opacity=".85"/><stop offset=".35" stop-color="#ff9e4a" stop-opacity=".35"/><stop offset="1" stop-color="#ff9e4a" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="botFade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'+
  '<linearGradient id="sideFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".06" stop-color="#fff"/><stop offset=".94" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'+
  '<mask id="frame" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+CROP+'"><rect width="'+W+'" height="'+CROP+'" fill="url(#botFade)"/></mask>'+
  '<mask id="frame2" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+CROP+'"><rect width="'+W+'" height="'+CROP+'" fill="url(#sideFade)"/></mask>'+
  '<radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>'+
 '</defs>'+
 '<rect width="'+W+'" height="1400" fill="#000"/>'+
 '<g mask="url(#frame2)"><g mask="url(#frame)">'+
  '<image href="'+CAR+'" width="'+W+'" height="'+IH+'" filter="url(#mood)"/>'+
  /* storm clouds: darken-blend so the bright sky is replaced but the trees, car and fields are untouched */
  '<g mask="url(#sky)" style="mix-blend-mode:darken"><image href="'+CLOUDS+'" x="-200" y="-40" width="1400" height="720" preserveAspectRatio="xMidYMin slice" filter="url(#cloudGrade)"/></g>'+
  /* real lightning, screen-blended into the sky */
  '<g mask="url(#sky)" style="mix-blend-mode:screen"><image href="'+BOLTS+'" x="-120" y="-30" width="1240" height="660" preserveAspectRatio="xMidYMin slice" opacity=".95"/></g>'+
  /* keep the golden sunset glow on the horizon behind the car */
  '<rect width="'+W+'" height="'+IH+'" fill="url(#sun)" style="mix-blend-mode:screen"/>'+
  '<rect width="'+W+'" height="'+CROP+'" fill="url(#vig)"/>'+
 '</g></g>'+
 '<text x="500" y="1218" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="150" fill="#F1E6CF" letter-spacing="18">THUNDER ROAD</text>'+
 '<text x="500" y="1300" text-anchor="middle" font-family="\'Bebas Neue\',Impact,sans-serif" font-size="46" fill="#5FB7B2" letter-spacing="12">ROCKY MOUNTAIN THUNDERBIRD CLUB</text>'+
 '</svg>';
}
return {thunderRoad:design};
})();
