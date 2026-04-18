// Auto-load Settings

window.addEventListener('load',function(){
setTimeout(function(){
try{
var s=JSON.parse(localStorage.getItem('dbfz_settings')||'{}');
if(s.graphics&&s.graphics.quality==='unreal'){
console.log('[AUTO] Aplicando graficos UNREAL...');
if(window.enhanceGraphics){var r=window.enhanceGraphics();console.log('[AUTO] Resultado:',r);}
else{console.warn('[AUTO] enhanceGraphics nao encontrado');}
}
}catch(e){console.warn('[AUTO]',e);}
},2000);
});
(function(){
var c=0,iv=setInterval(function(){
c++;
if(typeof renderer!=='undefined'&&renderer){
clearInterval(iv);
try{
var s=JSON.parse(localStorage.getItem('dbfz_settings')||'{}');
if(s.graphics&&s.graphics.quality==='unreal'&&window.enhanceGraphics){
console.log('[AUTO] Renderer pronto, ativando UNREAL...');
window.enhanceGraphics();
}
}catch(e){}
}
if(c>60)clearInterval(iv);
},500);
})();
