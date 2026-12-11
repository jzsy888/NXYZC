Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.GooglePlatformManager = undefined;
var $z1EditorManager = require("EditorManager");

// OAuth Web client ID. This value is intentionally public: browser OAuth
// clients do not use a client secret. Keep any server-side secret out of this
// project and exchange/verify tokens on the server when an application session
// is required.
var GOOGLE_WEB_CLIENT_ID = "932357160387-dbb3c1vr97in6r420l3i4o3jbpbh9bac.apps.googleusercontent.com";
var GOOGLE_IDENTITY_SCRIPT = "https://accounts.google.com/gsi/client";

function getAndroidBridge() {
  if ("undefined" == typeof jsb) return null;
  if (!jsb.reflection) {
    var t = typeof window !== "undefined" ? window : global;
    if (t && t.JavascriptJavaBridge) jsb.reflection = new t.JavascriptJavaBridge();
  }
  return jsb.reflection || null;
}

function callNative(method) {
  var t = [];
  "undefined" != typeof globalThis && t.push(globalThis);
  "undefined" != typeof window && t.push(window);
  "undefined" != typeof global && t.push(global);
  for (var e = 0; e < t.length; e++) {
    var n = t[e] && t[e][method];
    if ("function" == typeof n) {
      n();
      return true;
    }
  }
  return false;
}

var exp_GooglePlatformManager = function () {
  function _ctor() {
    $z1EditorManager.EditorManager.call(this);
    this.user = null;
    this._loginSuccess = null;
    this._loginFailure = null;
    this._webTokenClient = null;
    this._webSdkPromise = null;
    this._rewardedSuccess = null;
    this._rewardedFailure = null;
    this._interstitialComplete = null;
    var t = typeof window !== "undefined" ? window : global;
    t.GoogleSignInBridge = t.GoogleSignInBridge || {};
    t.GoogleSignInBridge.onNativeResult = this._onNativeResult.bind(this);
    t.GoogleMobileAdsBridge = t.GoogleMobileAdsBridge || {};
    t.GoogleMobileAdsBridge.onNativeResult = this._onAdResult.bind(this);
  }
  _ctor.prototype = Object.create($z1EditorManager.EditorManager.prototype);
  _ctor.prototype.constructor = _ctor;
  _ctor.prototype.initSdk = function (t, e) {
    if (!cc.sys.isNative) this._loadWebSdk();
    e && e();
  };
  _ctor.prototype.login = function (t, e) {
    this._loginSuccess = "function" == typeof t ? t : "function" == typeof e ? e : null;
    this._loginFailure = "function" == typeof t && "function" == typeof e ? e : null;
    if (this._isDesktopSimulator()) {
      this.user = {
        id: "cocos-simulator",
        name: "Cocos Simulator",
        email: "simulator@local"
      };
      var n = this._loginSuccess;
      this._clearCallbacks();
      n && n(this.user);
      return;
    }
    var i = getAndroidBridge();
    if (i) {
      try {
        i.callStaticMethod("org/cocos2dx/javascript/GoogleSignInBridge", "signIn", "()V");
      } catch (o) {
        this._finishWithError("NATIVE_BRIDGE_ERROR", o && o.message || "Unable to start Google sign-in.");
      }
      return;
    }
    this._loginOnWeb();
  };
  _ctor.prototype._isDesktopSimulator = function () {
    return cc.sys.isNative && (cc.sys.os == cc.sys.OS_WINDOWS || cc.sys.os == cc.sys.OS_OSX || cc.sys.os == cc.sys.OS_LINUX);
  };
  _ctor.prototype._loadWebSdk = function () {
    var t = this;
    if (this._webSdkPromise) return this._webSdkPromise;
    this._webSdkPromise = new Promise(function (e, n) {
      if (typeof window === "undefined" || typeof document === "undefined") return n(new Error("Browser environment is unavailable."));
      if (window.google && window.google.accounts && window.google.accounts.oauth2) return e(window.google);
      var i = document.querySelector('script[data-nxyzc-google-identity="true"]');
      if (!i) {
        i = document.createElement("script");
        i.src = GOOGLE_IDENTITY_SCRIPT;
        i.async = true;
        i.defer = true;
        i.setAttribute("data-nxyzc-google-identity", "true");
        document.head.appendChild(i);
      }
      i.onload = function () {
        window.google && window.google.accounts && window.google.accounts.oauth2 ? e(window.google) : n(new Error("Google Identity Services did not initialize."));
      };
      i.onerror = function () {
        n(new Error("Unable to load Google Identity Services."));
      };
    });
    // Permit a later retry when a transient script load fails.
    this._webSdkPromise.catch(function () {
      t._webSdkPromise = null;
    });
    return this._webSdkPromise;
  };
  _ctor.prototype._loginOnWeb = function () {
    var t = this;
    this._loadWebSdk().then(function (e) {
      t._webTokenClient = e.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_WEB_CLIENT_ID,
        scope: "openid email profile",
        callback: function (e) {
          if (e && e.error) return t._finishWithError(e.error, e.error_description || "Google authorization was cancelled.");
          t._loadWebProfile(e);
        },
        error_callback: function (e) {
          t._finishWithError(e && e.type || "POPUP_ERROR", e && e.message || "Unable to open the Google sign-in window.");
        }
      });
      // Always force an account choice so switching accounts is predictable.
      t._webTokenClient.requestAccessToken({ prompt: "select_account" });
    }).catch(function (e) {
      t._finishWithError("WEB_SDK_UNAVAILABLE", e && e.message || "Unable to load Google sign-in.");
    });
  };
  _ctor.prototype._loadWebProfile = function (t) {
    var e = this;
    if (!t || !t.access_token) return this._finishWithError("TOKEN_MISSING", "Google did not return an access token.");
    fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: "Bearer " + t.access_token }
    }).then(function (n) {
      if (!n.ok) throw new Error("Google profile request failed (" + n.status + ").");
      return n.json();
    }).then(function (n) {
      n.accessToken = t.access_token;
      n.expiresIn = t.expires_in;
      e.user = n;
      var i = e._loginSuccess;
      e._clearCallbacks();
      i && i(n);
    }).catch(function (t) {
      e._finishWithError("PROFILE_UNAVAILABLE", t && t.message || "Unable to obtain the Google profile.");
    });
  };
  _ctor.prototype.getUserInfo = function (t) {
    t && t(this.user, null);
  };
  _ctor.prototype._onNativeResult = function (t) {
    if (t && "SUCCESS" == t.status) {
      this.user = t;
      var e = this._loginSuccess;
      this._clearCallbacks();
      e && e(t);
    } else {
      this._finishWithError(t && t.code || "UNKNOWN_ERROR", t && t.message || "Google login failed.");
    }
  };
  _ctor.prototype._finishWithError = function (t, e) {
    var n = this._loginFailure || this._loginSuccess;
    this._clearCallbacks();
    n && n({
      code: t,
      message: e
    });
  };
  _ctor.prototype._clearCallbacks = function () {
    this._loginSuccess = null;
    this._loginFailure = null;
  };
  _ctor.prototype.signOut = function (t) {
    this.user = null;
    t && t();
  };
  _ctor.prototype.showVideoAd = function (t, e, n) {
    this._rewardedSuccess = "function" == typeof e ? e : null;
    this._rewardedFailure = "function" == typeof n ? n : null;
    if (callNative("googleShowRewardedAd")) return;
    var i = getAndroidBridge();
    if (i) {
      i.callStaticMethod("org/cocos2dx/javascript/GoogleMobileAdsBridge", "showRewardedAd", "()V");
    } else {
      this._finishRewarded("NATIVE_UNAVAILABLE", "Google ads are available only in the Android native build.");
    }
  };
  _ctor.prototype.showInsertAd = function (t, e) {
    this._interstitialComplete = "function" == typeof e ? e : null;
    if (callNative("googleShowInterstitialAd")) return;
    var i = getAndroidBridge();
    if (i) {
      i.callStaticMethod("org/cocos2dx/javascript/GoogleMobileAdsBridge", "showInterstitialAd", "()V");
    } else {
      this._finishInterstitial();
    }
  };
  _ctor.prototype.showBanner = function () {
    if (callNative("googleShowBannerAd")) return;
    var t = getAndroidBridge();
    t && t.callStaticMethod("org/cocos2dx/javascript/GoogleMobileAdsBridge", "showBanner", "()V");
  };
  _ctor.prototype.hideBanner = function () {
    if (callNative("googleHideBannerAd")) return;
    var t = getAndroidBridge();
    t && t.callStaticMethod("org/cocos2dx/javascript/GoogleMobileAdsBridge", "hideBanner", "()V");
  };
  _ctor.prototype._onAdResult = function (t) {
    if (!t) return;
    if ("rewarded" == t.format) {
      "SUCCESS" == t.status ? this._finishRewarded() : this._finishRewarded(t.code || "AD_ERROR", t.message || "Unable to show rewarded ad.");
    } else if ("interstitial" == t.format) {
      this._finishInterstitial();
    }
  };
  _ctor.prototype._finishRewarded = function (t, e) {
    var n = t ? this._rewardedFailure : this._rewardedSuccess;
    this._rewardedSuccess = null;
    this._rewardedFailure = null;
    n && (t ? n(e || t) : n());
  };
  _ctor.prototype._finishInterstitial = function () {
    var t = this._interstitialComplete;
    this._interstitialComplete = null;
    t && t();
  };
  return _ctor;
}();
exports.GooglePlatformManager = exp_GooglePlatformManager;
