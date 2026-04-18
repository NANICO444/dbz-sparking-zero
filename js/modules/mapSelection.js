// Map selection state

var selectedMap='dekudark';
function selMap(el){
    document.querySelectorAll('.mapCard').forEach(function(c){c.style.borderColor='transparent';c.classList.remove('mapSel');});
    el.style.borderColor='#ffd700';el.classList.add('mapSel');
    selectedMap=el.getAttribute('data-map');
}
var currentMapFilter='saturate(0.25) contrast(1.2) brightness(0.88)';
function getMapFilter(){
    if(selectedMap==='namek') return 'saturate(1.2) contrast(1.05) brightness(1.05)';
    if(selectedMap==='desert') return 'saturate(1.1) contrast(1.1) brightness(1.05) sepia(0.1)';
    if(selectedMap==='space') return 'saturate(1.3) contrast(1.1) brightness(1.0)';
    if(selectedMap==='cell') return 'saturate(1.3) contrast(1.05) brightness(1.1)';
    if(selectedMap==='hyperbolic') return 'saturate(1.0) contrast(1.0) brightness(1.15)';
    return 'saturate(0.25) contrast(1.2) brightness(0.88)'; // deku dark
}
