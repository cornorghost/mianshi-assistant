// Reassert z-order without focusing the window or restoring a minimized app.
class WindowTopmost {
  constructor({win,platform=process.platform,interval=1000}) {
    Object.assign(this,{win,platform,interval});this.enabled=false;this.timer=null;
    this.restore=()=>this.refresh();
    this.events=['show','restore','blur'];
    for(const event of this.events)win.on(event,this.restore);
  }
  configure(enabled) {
    this.enabled=!!enabled;
    if(this.timer){clearInterval(this.timer);this.timer=null;}
    if(this.win.isDestroyed())return;
    this.win.setAlwaysOnTop(this.enabled,'screen-saver');
    if(this.enabled){this.refresh();this.timer=setInterval(()=>this.refresh(),this.interval);this.timer.unref?.();}
  }
  refresh() {
    const win=this.win;
    if(!this.enabled||win.isDestroyed()||!win.isVisible()||win.isMinimized()||win.isEnabled?.()===false)return;
    if(win.getChildWindows?.().some(child=>!child.isDestroyed()&&child.isVisible()))return;
    // Electron caches the requested topmost state. If another process clears
    // WS_EX_TOPMOST, repeating true alone may be ignored by the native wrapper.
    if(this.platform==='win32')win.setAlwaysOnTop(false);
    win.setAlwaysOnTop(true,'screen-saver');
    if(this.platform!=='win32')win.moveTop();
  }
  dispose() {
    if(this.timer)clearInterval(this.timer);this.timer=null;this.enabled=false;
    for(const event of this.events)this.win.removeListener(event,this.restore);
  }
}
module.exports={WindowTopmost};
