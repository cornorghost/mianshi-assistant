const test=require('node:test'),assert=require('node:assert/strict'),{EventEmitter}=require('node:events');
const {WindowTopmost}=require('../src/window-topmost.cjs');
function fixture(platform='win32'){
  const win=new EventEmitter(),calls=[];
  Object.assign(win,{visible:true,minimized:false,enabled:true,top:false,children:[],isDestroyed:()=>false,isVisible:()=>win.visible,isMinimized:()=>win.minimized,isEnabled:()=>win.enabled,getChildWindows:()=>win.children,setAlwaysOnTop:(flag,level)=>{win.top=flag;calls.push(['top',flag,level]);},moveTop:()=>calls.push(['raise'])});
  return {win,calls,controller:new WindowTopmost({win,platform})};
}
test('external loss of topmost is repaired without focus, show or restore APIs',()=>{
  const {win,calls,controller}=fixture();
  try{controller.configure(true);win.top=false;calls.length=0;controller.refresh();assert.equal(win.top,true);assert.deepEqual(calls,[['top',false,undefined],['top',true,'screen-saver']]);win.top=false;win.emit('blur');assert.equal(win.top,true);}
  finally{controller.dispose();}
});
test('does not resurface hidden/minimized windows or cover modal dialogs; disabling stops recovery',()=>{
  const {win,calls,controller}=fixture();
  try{
    controller.configure(true);
    for(const state of [{visible:false},{minimized:true},{enabled:false},{children:[{isDestroyed:()=>false,isVisible:()=>true}]}]){
      Object.assign(win,{visible:true,minimized:false,enabled:true,children:[]},state);calls.length=0;controller.refresh();assert.equal(calls.length,0);
    }
    controller.configure(false);assert.equal(controller.timer,null);calls.length=0;win.emit('restore');controller.refresh();assert.equal(calls.length,0);
  }finally{controller.dispose();assert.equal(win.listenerCount('blur'),0);}
});
test('macOS uses the level above normal floating windows',()=>{
  const {controller,calls}=fixture('darwin');try{controller.configure(true);assert.equal(calls[0][2],'screen-saver');}finally{controller.dispose();}
});
