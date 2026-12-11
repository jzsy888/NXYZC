var i;
var cc__extends = __extends;
var cc__decorate = __decorate;
Object.defineProperty(exports, "__esModule", {
  value: true
});
var $z1KinghtFallModle = require("KinghtFallModle");
var $z1Appcfg = require("Appcfg");
var $z1PlatformSetting = require("PlatformSetting");
var $z1AudioMgr = require("AudioMgr");
var $z1EventMgr = require("EventMgr");
var $z1PlatformManager = require("PlatformManager");
var $z1ResCacheMgr = require("ResCacheMgr");
var $z1ResourceMgr = require("ResourceMgr");
var $z1SdkMgr = require("SdkMgr");
var $z1UIMgr = require("UIMgr");
var $z1ServerDataMgr = require("ServerDataMgr");
var $z1Config = require("Config");
var $z1GameTrackDataEvent = require("GameTrackDataEvent");
var $z1DataMgr = require("DataMgr");
var $z1PlayerMgr = require("PlayerMgr");
var cc__decorator = cc._decorator;
var ccp_ccclass = cc__decorator.ccclass;
var ccp_property = cc__decorator.property;
var def_Loading = function (t) {
  function _ctor() {
    var e = null !== t && t.apply(this, arguments) || this;
    e.uiRoot = null;
    e.progressBar = null;
    e.labPro = null;
    e.logo = null;
    e.soft = null;
    e.process = 0;
    e.sceneName = "Main";
    e.loadingFinished = false;
    e.googleSignedIn = false;
    e.googleSignInButton = null;
    e.googleSignInLabel = null;
    e.googleSignInError = null;
    e.googleSignInTimeout = null;
    e.continueAsGuestButton = null;
    return e;
  }
  cc__extends(_ctor, t);
  _ctor.prototype.onLoad = function () {
    cc.director.preloadScene(this.sceneName);
    this.loadLogo();
  };
  _ctor.prototype.start = function () {
    var t = this;
    cc.game.addPersistRootNode(this.uiRoot);
    this.progressBar.fillRange = 0;
    this.labPro.string = "0%";
    this.createGoogleSignInButton();
    $z1PlatformManager.PlatformManager.getInstance().init();
    $z1ResCacheMgr.ResCacheMgr.getInstance().init();
    $z1UIMgr.UIMgr.getInstance().addUICnf($z1Config.UICF);
    $z1UIMgr.UIMgr.getInstance().Init(this.uiRoot);
    $z1AudioMgr.AudioMgr.getInstance().init($z1Config.AudioCF);
    $z1EventMgr.EventMgr.getInstance().on($z1Appcfg.BaseEventName.Loading, this, this.setProcessLoad);
    $z1SdkMgr.SdkMgr.getInstance().requestCheckVersion(function () {
      $z1ServerDataMgr.ServerdataMgr.init(function () {
        t.setProcessLoad($z1Appcfg.LoadingProcess.StartLoading);
      });
    });
    this.preloadUI();
    console.log("当前应用", $z1PlatformSetting.PlatformSetting.currentApp);
    console.log("当前渠道", $z1PlatformSetting.PlatformSetting.currentPlatform);
  };
  _ctor.prototype.createGoogleSignInButton = function () {
    if ($z1PlatformSetting.PlatformSetting.currentPlatform != "Google") return;
    var t = new cc.Node("GoogleSignInButton");
    this.googleSignInButton = t;
    this.uiRoot.addChild(t, 9999);
    t.setContentSize(360, 80);
    t.setPosition(0, -140);
    var e = t.addComponent(cc.Graphics);
    e.fillColor = new cc.Color(0, 0, 0, 150);
    e.roundRect(-180, -46, 360, 80, 12);
    e.fill();
    e.fillColor = cc.Color.WHITE;
    e.roundRect(-180, -40, 360, 80, 12);
    e.fill();
    var n = new cc.Node("GoogleIcon");
    n.parent = t;
    n.setPosition(-130, 0);
    var i = function (t, e, n) {
      var i = new cc.Node("GoogleIconSegment");
      i.parent = this;
      var o = i.addComponent(cc.Graphics);
      o.lineWidth = 5;
      o.strokeColor = t;
      o.arc(0, 0, 16, e, n, false);
      o.stroke();
    };
    i.call(n, new cc.Color(66, 133, 244, 255), -Math.PI / 4, Math.PI / 4);
    i.call(n, new cc.Color(52, 168, 83, 255), Math.PI / 4, 3 * Math.PI / 4);
    i.call(n, new cc.Color(251, 188, 5, 255), 3 * Math.PI / 4, 5 * Math.PI / 4);
    i.call(n, new cc.Color(234, 67, 53, 255), 5 * Math.PI / 4, 7 * Math.PI / 4);
    var o = new cc.Node("GoogleIconBar");
    o.parent = n;
    var r = o.addComponent(cc.Graphics);
    r.lineWidth = 5;
    r.strokeColor = new cc.Color(66, 133, 244, 255);
    r.moveTo(0, 0);
    r.lineTo(18, 0);
    r.stroke();
    var n = new cc.Node("GoogleLabel");
    n.parent = t;
    n.setPosition(20, 0);
    var i = n.addComponent(cc.Label);
    this.googleSignInLabel = i;
    i.string = "Sign in with Google";
    i.fontSize = 26;
    i.lineHeight = 32;
    i.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
    n.color = new cc.Color(32, 33, 36, 255);
    var o = new cc.Node("GoogleSignInError");
    this.googleSignInError = o;
    o.parent = this.uiRoot;
    o.setPosition(0, -205);
    var r = o.addComponent(cc.Label);
    r.string = "";
    r.fontSize = 18;
    r.lineHeight = 24;
    r.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
    o.color = new cc.Color(255, 238, 120, 255);
    var a = t.addComponent(cc.Button);
    a.transition = cc.Button.Transition.SCALE;
    a.zoomScale = 0.96;
    t.on(cc.Node.EventType.TOUCH_END, function () {
      if (!a.interactable) return;
      r.string = "";
      i.string = "Signing in...";
      a.interactable = false;
      this.googleSignInTimeout = function () {
        if (!cc.isValid(t) || this.googleSignedIn) return;
        a.interactable = true;
        i.string = "Sign in with Google";
        r.string = "Sign-in timed out. Try again or continue without signing in.";
      }.bind(this);
      this.scheduleOnce(this.googleSignInTimeout, 10);
      $z1PlatformManager.PlatformManager.getInstance().login(function (t) {
        this.googleSignInTimeout && this.unschedule(this.googleSignInTimeout);
        console.log("Google login success", t && t.email);
        this.googleSignedIn = true;
        this.tryEnterMain();
      }.bind(this), function (t) {
        this.googleSignInTimeout && this.unschedule(this.googleSignInTimeout);
        console.warn("Google login failed", t && t.message);
        a.interactable = true;
        i.string = "Sign in with Google";
        r.string = "Google sign-in failed. Try again or continue without signing in.";
      }.bind(this));
    }.bind(this));
    var s = new cc.Node("ContinueAsGuestButton");
    this.continueAsGuestButton = s;
    this.uiRoot.addChild(s, 9999);
    s.setContentSize(360, 64);
    s.setPosition(0, -285);
    var c = s.addComponent(cc.Graphics);
    c.fillColor = new cc.Color(20, 78, 160, 230);
    c.roundRect(-180, -32, 360, 64, 12);
    c.fill();
    var l = new cc.Node("GuestLabel");
    l.parent = s;
    var u = l.addComponent(cc.Label);
    u.string = "Continue without signing in";
    u.fontSize = 22;
    u.lineHeight = 30;
    u.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
    l.color = cc.Color.WHITE;
    var d = s.addComponent(cc.Button);
    d.transition = cc.Button.Transition.SCALE;
    d.zoomScale = 0.96;
    s.on(cc.Node.EventType.TOUCH_END, function () {
      this.googleSignInTimeout && this.unschedule(this.googleSignInTimeout);
      this.googleSignedIn = true;
      this.tryEnterMain();
    }.bind(this));
  };
  _ctor.prototype.tryEnterMain = function () {
    if (this.loadingFinished && this.googleSignedIn) {
      this.googleSignInButton && this.googleSignInButton.destroy();
      this.googleSignInError && this.googleSignInError.destroy();
      this.continueAsGuestButton && this.continueAsGuestButton.destroy();
      cc.director.loadScene(this.sceneName);
    }
  };
  _ctor.prototype.setProcessLoad = function (t) {
    this.process = t / 100;
    this.labPro.string = t + "%";
    this.progressBar.fillRange = this.process;
    switch (t) {
      case $z1Appcfg.LoadingProcess.StartLoading:
        $z1DataMgr.DataMgr.getInstance().preload();
        break;
      case $z1Appcfg.LoadingProcess.ExcelCfg:
        $z1PlayerMgr.PlayerMgr.getInstance().preload();
        break;
      case $z1Appcfg.LoadingProcess.PlayerCfg:
        $z1PlayerMgr.PlayerMgr.getInstance().getTrackData().youmengTrack($z1GameTrackDataEvent.TrackId.dau);
        $z1KinghtFallModle.default.getInstance().preload(null);
        break;
      case $z1Appcfg.LoadingProcess.ResCfg:
      case $z1Appcfg.LoadingProcess.OtherCfg:
        break;
      case $z1Appcfg.LoadingProcess.EndLoading:
        this.loadingFinished = true;
        this.tryEnterMain();
    }
  };
  _ctor.prototype.preloadUI = function () {};
  _ctor.prototype.loadLogo = function () {
    var t = this;
    var e = "wg_jz_logo";
    switch ($z1PlatformSetting.PlatformSetting.currentApp) {
      case $z1PlatformSetting.AppName.Main:
        e = "wg_jz_logo";
        this.soft.string = "Copyright: Shifeng (Shenzhen) Network Tech Co., Ltd. Reg: 2023SR1422927";
        break;
      case $z1PlatformSetting.AppName.MRDYX:
        e = "wg_jz_logo1";
        this.soft.string = "著作权人：实丰（深圳）网络科技有限公司 软著登记号：2024SR0682719";
        break;
      case $z1PlatformSetting.AppName.ZSSWZ:
        e = "wg_jz_logo2";
        this.soft.string = "著作权人：实丰（深圳）网络科技有限公司 软著登记号：2024SR0409140";
        break;
      default:
        e = "";
        this.soft.string = "";
    }
    $z1ResourceMgr.ResourceMgr.getInstance().loadSpriteframe("load", e, function (e) {
      e && cc.isValid(t.logo) && (t.logo.spriteFrame = e);
    });
  };
  cc__decorate([ccp_property(cc.Node)], _ctor.prototype, "uiRoot", undefined);
  cc__decorate([ccp_property(cc.Sprite)], _ctor.prototype, "progressBar", undefined);
  cc__decorate([ccp_property(cc.Label)], _ctor.prototype, "labPro", undefined);
  cc__decorate([ccp_property(cc.Sprite)], _ctor.prototype, "logo", undefined);
  cc__decorate([ccp_property(cc.Label)], _ctor.prototype, "soft", undefined);
  return cc__decorate([ccp_ccclass], _ctor);
}(cc.Component);
exports.default = def_Loading;
