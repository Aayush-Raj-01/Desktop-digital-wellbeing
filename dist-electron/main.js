import Ht, { app as ce, BrowserWindow as So, powerMonitor as Td, ipcMain as je, nativeImage as Ys, Tray as Ad, Menu as Sd } from "electron";
import { execFile as bd, spawn as Cd } from "node:child_process";
import Le from "node:fs";
import { promisify as $d } from "node:util";
import { fileURLToPath as Rd } from "node:url";
import te from "node:path";
import $t from "fs";
import Od from "constants";
import rr from "stream";
import Vo from "util";
import Kl from "assert";
import ne from "path";
import oi from "child_process";
import Jl from "events";
import ir from "crypto";
import Ql from "tty";
import si from "os";
import Rt from "url";
import Zl from "zlib";
import Id from "http";
var Ie = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function Dd(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var ec = {}, Gt = {}, Pe = {};
Pe.fromCallback = function(e) {
  return Object.defineProperty(function(...t) {
    if (typeof t[t.length - 1] == "function") e.apply(this, t);
    else
      return new Promise((n, r) => {
        t.push((i, o) => i != null ? r(i) : n(o)), e.apply(this, t);
      });
  }, "name", { value: e.name });
};
Pe.fromPromise = function(e) {
  return Object.defineProperty(function(...t) {
    const n = t[t.length - 1];
    if (typeof n != "function") return e.apply(this, t);
    t.pop(), e.apply(this, t).then((r) => n(null, r), n);
  }, "name", { value: e.name });
};
var mt = Od, Pd = process.cwd, Hr = null, Nd = process.env.GRACEFUL_FS_PLATFORM || process.platform;
process.cwd = function() {
  return Hr || (Hr = Pd.call(process)), Hr;
};
try {
  process.cwd();
} catch {
}
if (typeof process.chdir == "function") {
  var zs = process.chdir;
  process.chdir = function(e) {
    Hr = null, zs.call(process, e);
  }, Object.setPrototypeOf && Object.setPrototypeOf(process.chdir, zs);
}
var Fd = xd;
function xd(e) {
  mt.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./) && t(e), e.lutimes || n(e), e.chown = o(e.chown), e.fchown = o(e.fchown), e.lchown = o(e.lchown), e.chmod = r(e.chmod), e.fchmod = r(e.fchmod), e.lchmod = r(e.lchmod), e.chownSync = s(e.chownSync), e.fchownSync = s(e.fchownSync), e.lchownSync = s(e.lchownSync), e.chmodSync = i(e.chmodSync), e.fchmodSync = i(e.fchmodSync), e.lchmodSync = i(e.lchmodSync), e.stat = a(e.stat), e.fstat = a(e.fstat), e.lstat = a(e.lstat), e.statSync = c(e.statSync), e.fstatSync = c(e.fstatSync), e.lstatSync = c(e.lstatSync), e.chmod && !e.lchmod && (e.lchmod = function(l, f, p) {
    p && process.nextTick(p);
  }, e.lchmodSync = function() {
  }), e.chown && !e.lchown && (e.lchown = function(l, f, p, m) {
    m && process.nextTick(m);
  }, e.lchownSync = function() {
  }), Nd === "win32" && (e.rename = typeof e.rename != "function" ? e.rename : function(l) {
    function f(p, m, w) {
      var E = Date.now(), T = 0;
      l(p, m, function A(b) {
        if (b && (b.code === "EACCES" || b.code === "EPERM" || b.code === "EBUSY") && Date.now() - E < 6e4) {
          setTimeout(function() {
            e.stat(m, function(I, N) {
              I && I.code === "ENOENT" ? l(p, m, A) : w(b);
            });
          }, T), T < 100 && (T += 10);
          return;
        }
        w && w(b);
      });
    }
    return Object.setPrototypeOf && Object.setPrototypeOf(f, l), f;
  }(e.rename)), e.read = typeof e.read != "function" ? e.read : function(l) {
    function f(p, m, w, E, T, A) {
      var b;
      if (A && typeof A == "function") {
        var I = 0;
        b = function(N, j, V) {
          if (N && N.code === "EAGAIN" && I < 10)
            return I++, l.call(e, p, m, w, E, T, b);
          A.apply(this, arguments);
        };
      }
      return l.call(e, p, m, w, E, T, b);
    }
    return Object.setPrototypeOf && Object.setPrototypeOf(f, l), f;
  }(e.read), e.readSync = typeof e.readSync != "function" ? e.readSync : /* @__PURE__ */ function(l) {
    return function(f, p, m, w, E) {
      for (var T = 0; ; )
        try {
          return l.call(e, f, p, m, w, E);
        } catch (A) {
          if (A.code === "EAGAIN" && T < 10) {
            T++;
            continue;
          }
          throw A;
        }
    };
  }(e.readSync);
  function t(l) {
    l.lchmod = function(f, p, m) {
      l.open(
        f,
        mt.O_WRONLY | mt.O_SYMLINK,
        p,
        function(w, E) {
          if (w) {
            m && m(w);
            return;
          }
          l.fchmod(E, p, function(T) {
            l.close(E, function(A) {
              m && m(T || A);
            });
          });
        }
      );
    }, l.lchmodSync = function(f, p) {
      var m = l.openSync(f, mt.O_WRONLY | mt.O_SYMLINK, p), w = !0, E;
      try {
        E = l.fchmodSync(m, p), w = !1;
      } finally {
        if (w)
          try {
            l.closeSync(m);
          } catch {
          }
        else
          l.closeSync(m);
      }
      return E;
    };
  }
  function n(l) {
    mt.hasOwnProperty("O_SYMLINK") && l.futimes ? (l.lutimes = function(f, p, m, w) {
      l.open(f, mt.O_SYMLINK, function(E, T) {
        if (E) {
          w && w(E);
          return;
        }
        l.futimes(T, p, m, function(A) {
          l.close(T, function(b) {
            w && w(A || b);
          });
        });
      });
    }, l.lutimesSync = function(f, p, m) {
      var w = l.openSync(f, mt.O_SYMLINK), E, T = !0;
      try {
        E = l.futimesSync(w, p, m), T = !1;
      } finally {
        if (T)
          try {
            l.closeSync(w);
          } catch {
          }
        else
          l.closeSync(w);
      }
      return E;
    }) : l.futimes && (l.lutimes = function(f, p, m, w) {
      w && process.nextTick(w);
    }, l.lutimesSync = function() {
    });
  }
  function r(l) {
    return l && function(f, p, m) {
      return l.call(e, f, p, function(w) {
        h(w) && (w = null), m && m.apply(this, arguments);
      });
    };
  }
  function i(l) {
    return l && function(f, p) {
      try {
        return l.call(e, f, p);
      } catch (m) {
        if (!h(m)) throw m;
      }
    };
  }
  function o(l) {
    return l && function(f, p, m, w) {
      return l.call(e, f, p, m, function(E) {
        h(E) && (E = null), w && w.apply(this, arguments);
      });
    };
  }
  function s(l) {
    return l && function(f, p, m) {
      try {
        return l.call(e, f, p, m);
      } catch (w) {
        if (!h(w)) throw w;
      }
    };
  }
  function a(l) {
    return l && function(f, p, m) {
      typeof p == "function" && (m = p, p = null);
      function w(E, T) {
        T && (T.uid < 0 && (T.uid += 4294967296), T.gid < 0 && (T.gid += 4294967296)), m && m.apply(this, arguments);
      }
      return p ? l.call(e, f, p, w) : l.call(e, f, w);
    };
  }
  function c(l) {
    return l && function(f, p) {
      var m = p ? l.call(e, f, p) : l.call(e, f);
      return m && (m.uid < 0 && (m.uid += 4294967296), m.gid < 0 && (m.gid += 4294967296)), m;
    };
  }
  function h(l) {
    if (!l || l.code === "ENOSYS")
      return !0;
    var f = !process.getuid || process.getuid() !== 0;
    return !!(f && (l.code === "EINVAL" || l.code === "EPERM"));
  }
}
var Xs = rr.Stream, Ld = Ud;
function Ud(e) {
  return {
    ReadStream: t,
    WriteStream: n
  };
  function t(r, i) {
    if (!(this instanceof t)) return new t(r, i);
    Xs.call(this);
    var o = this;
    this.path = r, this.fd = null, this.readable = !0, this.paused = !1, this.flags = "r", this.mode = 438, this.bufferSize = 64 * 1024, i = i || {};
    for (var s = Object.keys(i), a = 0, c = s.length; a < c; a++) {
      var h = s[a];
      this[h] = i[h];
    }
    if (this.encoding && this.setEncoding(this.encoding), this.start !== void 0) {
      if (typeof this.start != "number")
        throw TypeError("start must be a Number");
      if (this.end === void 0)
        this.end = 1 / 0;
      else if (typeof this.end != "number")
        throw TypeError("end must be a Number");
      if (this.start > this.end)
        throw new Error("start must be <= end");
      this.pos = this.start;
    }
    if (this.fd !== null) {
      process.nextTick(function() {
        o._read();
      });
      return;
    }
    e.open(this.path, this.flags, this.mode, function(l, f) {
      if (l) {
        o.emit("error", l), o.readable = !1;
        return;
      }
      o.fd = f, o.emit("open", f), o._read();
    });
  }
  function n(r, i) {
    if (!(this instanceof n)) return new n(r, i);
    Xs.call(this), this.path = r, this.fd = null, this.writable = !0, this.flags = "w", this.encoding = "binary", this.mode = 438, this.bytesWritten = 0, i = i || {};
    for (var o = Object.keys(i), s = 0, a = o.length; s < a; s++) {
      var c = o[s];
      this[c] = i[c];
    }
    if (this.start !== void 0) {
      if (typeof this.start != "number")
        throw TypeError("start must be a Number");
      if (this.start < 0)
        throw new Error("start must be >= zero");
      this.pos = this.start;
    }
    this.busy = !1, this._queue = [], this.fd === null && (this._open = e.open, this._queue.push([this._open, this.path, this.flags, this.mode, void 0]), this.flush());
  }
}
var kd = Bd, Md = Object.getPrototypeOf || function(e) {
  return e.__proto__;
};
function Bd(e) {
  if (e === null || typeof e != "object")
    return e;
  if (e instanceof Object)
    var t = { __proto__: Md(e) };
  else
    var t = /* @__PURE__ */ Object.create(null);
  return Object.getOwnPropertyNames(e).forEach(function(n) {
    Object.defineProperty(t, n, Object.getOwnPropertyDescriptor(e, n));
  }), t;
}
var se = $t, jd = Fd, Hd = Ld, qd = kd, br = Vo, _e, Wr;
typeof Symbol == "function" && typeof Symbol.for == "function" ? (_e = Symbol.for("graceful-fs.queue"), Wr = Symbol.for("graceful-fs.previous")) : (_e = "___graceful-fs.queue", Wr = "___graceful-fs.previous");
function Gd() {
}
function tc(e, t) {
  Object.defineProperty(e, _e, {
    get: function() {
      return t;
    }
  });
}
var jt = Gd;
br.debuglog ? jt = br.debuglog("gfs4") : /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && (jt = function() {
  var e = br.format.apply(br, arguments);
  e = "GFS4: " + e.split(/\n/).join(`
GFS4: `), console.error(e);
});
if (!se[_e]) {
  var Vd = Ie[_e] || [];
  tc(se, Vd), se.close = function(e) {
    function t(n, r) {
      return e.call(se, n, function(i) {
        i || Ks(), typeof r == "function" && r.apply(this, arguments);
      });
    }
    return Object.defineProperty(t, Wr, {
      value: e
    }), t;
  }(se.close), se.closeSync = function(e) {
    function t(n) {
      e.apply(se, arguments), Ks();
    }
    return Object.defineProperty(t, Wr, {
      value: e
    }), t;
  }(se.closeSync), /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && process.on("exit", function() {
    jt(se[_e]), Kl.equal(se[_e].length, 0);
  });
}
Ie[_e] || tc(Ie, se[_e]);
var Ne = Wo(qd(se));
process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !se.__patched && (Ne = Wo(se), se.__patched = !0);
function Wo(e) {
  jd(e), e.gracefulify = Wo, e.createReadStream = j, e.createWriteStream = V;
  var t = e.readFile;
  e.readFile = n;
  function n(L, y, H) {
    return typeof y == "function" && (H = y, y = null), W(L, y, H);
    function W(re, O, R, P) {
      return t(re, O, function($) {
        $ && ($.code === "EMFILE" || $.code === "ENFILE") ? Qt([W, [re, O, R], $, P || Date.now(), Date.now()]) : typeof R == "function" && R.apply(this, arguments);
      });
    }
  }
  var r = e.writeFile;
  e.writeFile = i;
  function i(L, y, H, W) {
    return typeof H == "function" && (W = H, H = null), re(L, y, H, W);
    function re(O, R, P, $, F) {
      return r(O, R, P, function(D) {
        D && (D.code === "EMFILE" || D.code === "ENFILE") ? Qt([re, [O, R, P, $], D, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  var o = e.appendFile;
  o && (e.appendFile = s);
  function s(L, y, H, W) {
    return typeof H == "function" && (W = H, H = null), re(L, y, H, W);
    function re(O, R, P, $, F) {
      return o(O, R, P, function(D) {
        D && (D.code === "EMFILE" || D.code === "ENFILE") ? Qt([re, [O, R, P, $], D, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  var a = e.copyFile;
  a && (e.copyFile = c);
  function c(L, y, H, W) {
    return typeof H == "function" && (W = H, H = 0), re(L, y, H, W);
    function re(O, R, P, $, F) {
      return a(O, R, P, function(D) {
        D && (D.code === "EMFILE" || D.code === "ENFILE") ? Qt([re, [O, R, P, $], D, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  var h = e.readdir;
  e.readdir = f;
  var l = /^v[0-5]\./;
  function f(L, y, H) {
    typeof y == "function" && (H = y, y = null);
    var W = l.test(process.version) ? function(R, P, $, F) {
      return h(R, re(
        R,
        P,
        $,
        F
      ));
    } : function(R, P, $, F) {
      return h(R, P, re(
        R,
        P,
        $,
        F
      ));
    };
    return W(L, y, H);
    function re(O, R, P, $) {
      return function(F, D) {
        F && (F.code === "EMFILE" || F.code === "ENFILE") ? Qt([
          W,
          [O, R, P],
          F,
          $ || Date.now(),
          Date.now()
        ]) : (D && D.sort && D.sort(), typeof P == "function" && P.call(this, F, D));
      };
    }
  }
  if (process.version.substr(0, 4) === "v0.8") {
    var p = Hd(e);
    A = p.ReadStream, I = p.WriteStream;
  }
  var m = e.ReadStream;
  m && (A.prototype = Object.create(m.prototype), A.prototype.open = b);
  var w = e.WriteStream;
  w && (I.prototype = Object.create(w.prototype), I.prototype.open = N), Object.defineProperty(e, "ReadStream", {
    get: function() {
      return A;
    },
    set: function(L) {
      A = L;
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(e, "WriteStream", {
    get: function() {
      return I;
    },
    set: function(L) {
      I = L;
    },
    enumerable: !0,
    configurable: !0
  });
  var E = A;
  Object.defineProperty(e, "FileReadStream", {
    get: function() {
      return E;
    },
    set: function(L) {
      E = L;
    },
    enumerable: !0,
    configurable: !0
  });
  var T = I;
  Object.defineProperty(e, "FileWriteStream", {
    get: function() {
      return T;
    },
    set: function(L) {
      T = L;
    },
    enumerable: !0,
    configurable: !0
  });
  function A(L, y) {
    return this instanceof A ? (m.apply(this, arguments), this) : A.apply(Object.create(A.prototype), arguments);
  }
  function b() {
    var L = this;
    K(L.path, L.flags, L.mode, function(y, H) {
      y ? (L.autoClose && L.destroy(), L.emit("error", y)) : (L.fd = H, L.emit("open", H), L.read());
    });
  }
  function I(L, y) {
    return this instanceof I ? (w.apply(this, arguments), this) : I.apply(Object.create(I.prototype), arguments);
  }
  function N() {
    var L = this;
    K(L.path, L.flags, L.mode, function(y, H) {
      y ? (L.destroy(), L.emit("error", y)) : (L.fd = H, L.emit("open", H));
    });
  }
  function j(L, y) {
    return new e.ReadStream(L, y);
  }
  function V(L, y) {
    return new e.WriteStream(L, y);
  }
  var X = e.open;
  e.open = K;
  function K(L, y, H, W) {
    return typeof H == "function" && (W = H, H = null), re(L, y, H, W);
    function re(O, R, P, $, F) {
      return X(O, R, P, function(D, M) {
        D && (D.code === "EMFILE" || D.code === "ENFILE") ? Qt([re, [O, R, P, $], D, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  return e;
}
function Qt(e) {
  jt("ENQUEUE", e[0].name, e[1]), se[_e].push(e), Yo();
}
var Cr;
function Ks() {
  for (var e = Date.now(), t = 0; t < se[_e].length; ++t)
    se[_e][t].length > 2 && (se[_e][t][3] = e, se[_e][t][4] = e);
  Yo();
}
function Yo() {
  if (clearTimeout(Cr), Cr = void 0, se[_e].length !== 0) {
    var e = se[_e].shift(), t = e[0], n = e[1], r = e[2], i = e[3], o = e[4];
    if (i === void 0)
      jt("RETRY", t.name, n), t.apply(null, n);
    else if (Date.now() - i >= 6e4) {
      jt("TIMEOUT", t.name, n);
      var s = n.pop();
      typeof s == "function" && s.call(null, r);
    } else {
      var a = Date.now() - o, c = Math.max(o - i, 1), h = Math.min(c * 1.2, 100);
      a >= h ? (jt("RETRY", t.name, n), t.apply(null, n.concat([i]))) : se[_e].push(e);
    }
    Cr === void 0 && (Cr = setTimeout(Yo, 0));
  }
}
(function(e) {
  const t = Pe.fromCallback, n = Ne, r = [
    "access",
    "appendFile",
    "chmod",
    "chown",
    "close",
    "copyFile",
    "fchmod",
    "fchown",
    "fdatasync",
    "fstat",
    "fsync",
    "ftruncate",
    "futimes",
    "lchmod",
    "lchown",
    "link",
    "lstat",
    "mkdir",
    "mkdtemp",
    "open",
    "opendir",
    "readdir",
    "readFile",
    "readlink",
    "realpath",
    "rename",
    "rm",
    "rmdir",
    "stat",
    "symlink",
    "truncate",
    "unlink",
    "utimes",
    "writeFile"
  ].filter((i) => typeof n[i] == "function");
  Object.assign(e, n), r.forEach((i) => {
    e[i] = t(n[i]);
  }), e.exists = function(i, o) {
    return typeof o == "function" ? n.exists(i, o) : new Promise((s) => n.exists(i, s));
  }, e.read = function(i, o, s, a, c, h) {
    return typeof h == "function" ? n.read(i, o, s, a, c, h) : new Promise((l, f) => {
      n.read(i, o, s, a, c, (p, m, w) => {
        if (p) return f(p);
        l({ bytesRead: m, buffer: w });
      });
    });
  }, e.write = function(i, o, ...s) {
    return typeof s[s.length - 1] == "function" ? n.write(i, o, ...s) : new Promise((a, c) => {
      n.write(i, o, ...s, (h, l, f) => {
        if (h) return c(h);
        a({ bytesWritten: l, buffer: f });
      });
    });
  }, typeof n.writev == "function" && (e.writev = function(i, o, ...s) {
    return typeof s[s.length - 1] == "function" ? n.writev(i, o, ...s) : new Promise((a, c) => {
      n.writev(i, o, ...s, (h, l, f) => {
        if (h) return c(h);
        a({ bytesWritten: l, buffers: f });
      });
    });
  }), typeof n.realpath.native == "function" ? e.realpath.native = t(n.realpath.native) : process.emitWarning(
    "fs.realpath.native is not a function. Is fs being monkey-patched?",
    "Warning",
    "fs-extra-WARN0003"
  );
})(Gt);
var zo = {}, nc = {};
const Wd = ne;
nc.checkPath = function(t) {
  if (process.platform === "win32" && /[<>:"|?*]/.test(t.replace(Wd.parse(t).root, ""))) {
    const r = new Error(`Path contains invalid characters: ${t}`);
    throw r.code = "EINVAL", r;
  }
};
const rc = Gt, { checkPath: ic } = nc, oc = (e) => {
  const t = { mode: 511 };
  return typeof e == "number" ? e : { ...t, ...e }.mode;
};
zo.makeDir = async (e, t) => (ic(e), rc.mkdir(e, {
  mode: oc(t),
  recursive: !0
}));
zo.makeDirSync = (e, t) => (ic(e), rc.mkdirSync(e, {
  mode: oc(t),
  recursive: !0
}));
const Yd = Pe.fromPromise, { makeDir: zd, makeDirSync: Mi } = zo, Bi = Yd(zd);
var ot = {
  mkdirs: Bi,
  mkdirsSync: Mi,
  // alias
  mkdirp: Bi,
  mkdirpSync: Mi,
  ensureDir: Bi,
  ensureDirSync: Mi
};
const Xd = Pe.fromPromise, sc = Gt;
function Kd(e) {
  return sc.access(e).then(() => !0).catch(() => !1);
}
var Vt = {
  pathExists: Xd(Kd),
  pathExistsSync: sc.existsSync
};
const pn = Ne;
function Jd(e, t, n, r) {
  pn.open(e, "r+", (i, o) => {
    if (i) return r(i);
    pn.futimes(o, t, n, (s) => {
      pn.close(o, (a) => {
        r && r(s || a);
      });
    });
  });
}
function Qd(e, t, n) {
  const r = pn.openSync(e, "r+");
  return pn.futimesSync(r, t, n), pn.closeSync(r);
}
var ac = {
  utimesMillis: Jd,
  utimesMillisSync: Qd
};
const En = Gt, Ee = ne, Zd = Vo;
function eh(e, t, n) {
  const r = n.dereference ? (i) => En.stat(i, { bigint: !0 }) : (i) => En.lstat(i, { bigint: !0 });
  return Promise.all([
    r(e),
    r(t).catch((i) => {
      if (i.code === "ENOENT") return null;
      throw i;
    })
  ]).then(([i, o]) => ({ srcStat: i, destStat: o }));
}
function th(e, t, n) {
  let r;
  const i = n.dereference ? (s) => En.statSync(s, { bigint: !0 }) : (s) => En.lstatSync(s, { bigint: !0 }), o = i(e);
  try {
    r = i(t);
  } catch (s) {
    if (s.code === "ENOENT") return { srcStat: o, destStat: null };
    throw s;
  }
  return { srcStat: o, destStat: r };
}
function nh(e, t, n, r, i) {
  Zd.callbackify(eh)(e, t, r, (o, s) => {
    if (o) return i(o);
    const { srcStat: a, destStat: c } = s;
    if (c) {
      if (or(a, c)) {
        const h = Ee.basename(e), l = Ee.basename(t);
        return n === "move" && h !== l && h.toLowerCase() === l.toLowerCase() ? i(null, { srcStat: a, destStat: c, isChangingCase: !0 }) : i(new Error("Source and destination must not be the same."));
      }
      if (a.isDirectory() && !c.isDirectory())
        return i(new Error(`Cannot overwrite non-directory '${t}' with directory '${e}'.`));
      if (!a.isDirectory() && c.isDirectory())
        return i(new Error(`Cannot overwrite directory '${t}' with non-directory '${e}'.`));
    }
    return a.isDirectory() && Xo(e, t) ? i(new Error(ai(e, t, n))) : i(null, { srcStat: a, destStat: c });
  });
}
function rh(e, t, n, r) {
  const { srcStat: i, destStat: o } = th(e, t, r);
  if (o) {
    if (or(i, o)) {
      const s = Ee.basename(e), a = Ee.basename(t);
      if (n === "move" && s !== a && s.toLowerCase() === a.toLowerCase())
        return { srcStat: i, destStat: o, isChangingCase: !0 };
      throw new Error("Source and destination must not be the same.");
    }
    if (i.isDirectory() && !o.isDirectory())
      throw new Error(`Cannot overwrite non-directory '${t}' with directory '${e}'.`);
    if (!i.isDirectory() && o.isDirectory())
      throw new Error(`Cannot overwrite directory '${t}' with non-directory '${e}'.`);
  }
  if (i.isDirectory() && Xo(e, t))
    throw new Error(ai(e, t, n));
  return { srcStat: i, destStat: o };
}
function lc(e, t, n, r, i) {
  const o = Ee.resolve(Ee.dirname(e)), s = Ee.resolve(Ee.dirname(n));
  if (s === o || s === Ee.parse(s).root) return i();
  En.stat(s, { bigint: !0 }, (a, c) => a ? a.code === "ENOENT" ? i() : i(a) : or(t, c) ? i(new Error(ai(e, n, r))) : lc(e, t, s, r, i));
}
function cc(e, t, n, r) {
  const i = Ee.resolve(Ee.dirname(e)), o = Ee.resolve(Ee.dirname(n));
  if (o === i || o === Ee.parse(o).root) return;
  let s;
  try {
    s = En.statSync(o, { bigint: !0 });
  } catch (a) {
    if (a.code === "ENOENT") return;
    throw a;
  }
  if (or(t, s))
    throw new Error(ai(e, n, r));
  return cc(e, t, o, r);
}
function or(e, t) {
  return t.ino && t.dev && t.ino === e.ino && t.dev === e.dev;
}
function Xo(e, t) {
  const n = Ee.resolve(e).split(Ee.sep).filter((i) => i), r = Ee.resolve(t).split(Ee.sep).filter((i) => i);
  return n.reduce((i, o, s) => i && r[s] === o, !0);
}
function ai(e, t, n) {
  return `Cannot ${n} '${e}' to a subdirectory of itself, '${t}'.`;
}
var vn = {
  checkPaths: nh,
  checkPathsSync: rh,
  checkParentPaths: lc,
  checkParentPathsSync: cc,
  isSrcSubdir: Xo,
  areIdentical: or
};
const Ue = Ne, Hn = ne, ih = ot.mkdirs, oh = Vt.pathExists, sh = ac.utimesMillis, qn = vn;
function ah(e, t, n, r) {
  typeof n == "function" && !r ? (r = n, n = {}) : typeof n == "function" && (n = { filter: n }), r = r || function() {
  }, n = n || {}, n.clobber = "clobber" in n ? !!n.clobber : !0, n.overwrite = "overwrite" in n ? !!n.overwrite : n.clobber, n.preserveTimestamps && process.arch === "ia32" && process.emitWarning(
    `Using the preserveTimestamps option in 32-bit node is not recommended;

	see https://github.com/jprichardson/node-fs-extra/issues/269`,
    "Warning",
    "fs-extra-WARN0001"
  ), qn.checkPaths(e, t, "copy", n, (i, o) => {
    if (i) return r(i);
    const { srcStat: s, destStat: a } = o;
    qn.checkParentPaths(e, s, t, "copy", (c) => c ? r(c) : n.filter ? uc(Js, a, e, t, n, r) : Js(a, e, t, n, r));
  });
}
function Js(e, t, n, r, i) {
  const o = Hn.dirname(n);
  oh(o, (s, a) => {
    if (s) return i(s);
    if (a) return Yr(e, t, n, r, i);
    ih(o, (c) => c ? i(c) : Yr(e, t, n, r, i));
  });
}
function uc(e, t, n, r, i, o) {
  Promise.resolve(i.filter(n, r)).then((s) => s ? e(t, n, r, i, o) : o(), (s) => o(s));
}
function lh(e, t, n, r, i) {
  return r.filter ? uc(Yr, e, t, n, r, i) : Yr(e, t, n, r, i);
}
function Yr(e, t, n, r, i) {
  (r.dereference ? Ue.stat : Ue.lstat)(t, (s, a) => s ? i(s) : a.isDirectory() ? mh(a, e, t, n, r, i) : a.isFile() || a.isCharacterDevice() || a.isBlockDevice() ? ch(a, e, t, n, r, i) : a.isSymbolicLink() ? yh(e, t, n, r, i) : a.isSocket() ? i(new Error(`Cannot copy a socket file: ${t}`)) : a.isFIFO() ? i(new Error(`Cannot copy a FIFO pipe: ${t}`)) : i(new Error(`Unknown file: ${t}`)));
}
function ch(e, t, n, r, i, o) {
  return t ? uh(e, n, r, i, o) : fc(e, n, r, i, o);
}
function uh(e, t, n, r, i) {
  if (r.overwrite)
    Ue.unlink(n, (o) => o ? i(o) : fc(e, t, n, r, i));
  else return r.errorOnExist ? i(new Error(`'${n}' already exists`)) : i();
}
function fc(e, t, n, r, i) {
  Ue.copyFile(t, n, (o) => o ? i(o) : r.preserveTimestamps ? fh(e.mode, t, n, i) : li(n, e.mode, i));
}
function fh(e, t, n, r) {
  return dh(e) ? hh(n, e, (i) => i ? r(i) : Qs(e, t, n, r)) : Qs(e, t, n, r);
}
function dh(e) {
  return (e & 128) === 0;
}
function hh(e, t, n) {
  return li(e, t | 128, n);
}
function Qs(e, t, n, r) {
  ph(t, n, (i) => i ? r(i) : li(n, e, r));
}
function li(e, t, n) {
  return Ue.chmod(e, t, n);
}
function ph(e, t, n) {
  Ue.stat(e, (r, i) => r ? n(r) : sh(t, i.atime, i.mtime, n));
}
function mh(e, t, n, r, i, o) {
  return t ? dc(n, r, i, o) : gh(e.mode, n, r, i, o);
}
function gh(e, t, n, r, i) {
  Ue.mkdir(n, (o) => {
    if (o) return i(o);
    dc(t, n, r, (s) => s ? i(s) : li(n, e, i));
  });
}
function dc(e, t, n, r) {
  Ue.readdir(e, (i, o) => i ? r(i) : hc(o, e, t, n, r));
}
function hc(e, t, n, r, i) {
  const o = e.pop();
  return o ? Eh(e, o, t, n, r, i) : i();
}
function Eh(e, t, n, r, i, o) {
  const s = Hn.join(n, t), a = Hn.join(r, t);
  qn.checkPaths(s, a, "copy", i, (c, h) => {
    if (c) return o(c);
    const { destStat: l } = h;
    lh(l, s, a, i, (f) => f ? o(f) : hc(e, n, r, i, o));
  });
}
function yh(e, t, n, r, i) {
  Ue.readlink(t, (o, s) => {
    if (o) return i(o);
    if (r.dereference && (s = Hn.resolve(process.cwd(), s)), e)
      Ue.readlink(n, (a, c) => a ? a.code === "EINVAL" || a.code === "UNKNOWN" ? Ue.symlink(s, n, i) : i(a) : (r.dereference && (c = Hn.resolve(process.cwd(), c)), qn.isSrcSubdir(s, c) ? i(new Error(`Cannot copy '${s}' to a subdirectory of itself, '${c}'.`)) : e.isDirectory() && qn.isSrcSubdir(c, s) ? i(new Error(`Cannot overwrite '${c}' with '${s}'.`)) : wh(s, n, i)));
    else
      return Ue.symlink(s, n, i);
  });
}
function wh(e, t, n) {
  Ue.unlink(t, (r) => r ? n(r) : Ue.symlink(e, t, n));
}
var _h = ah;
const Ce = Ne, Gn = ne, vh = ot.mkdirsSync, Th = ac.utimesMillisSync, Vn = vn;
function Ah(e, t, n) {
  typeof n == "function" && (n = { filter: n }), n = n || {}, n.clobber = "clobber" in n ? !!n.clobber : !0, n.overwrite = "overwrite" in n ? !!n.overwrite : n.clobber, n.preserveTimestamps && process.arch === "ia32" && process.emitWarning(
    `Using the preserveTimestamps option in 32-bit node is not recommended;

	see https://github.com/jprichardson/node-fs-extra/issues/269`,
    "Warning",
    "fs-extra-WARN0002"
  );
  const { srcStat: r, destStat: i } = Vn.checkPathsSync(e, t, "copy", n);
  return Vn.checkParentPathsSync(e, r, t, "copy"), Sh(i, e, t, n);
}
function Sh(e, t, n, r) {
  if (r.filter && !r.filter(t, n)) return;
  const i = Gn.dirname(n);
  return Ce.existsSync(i) || vh(i), pc(e, t, n, r);
}
function bh(e, t, n, r) {
  if (!(r.filter && !r.filter(t, n)))
    return pc(e, t, n, r);
}
function pc(e, t, n, r) {
  const o = (r.dereference ? Ce.statSync : Ce.lstatSync)(t);
  if (o.isDirectory()) return Ph(o, e, t, n, r);
  if (o.isFile() || o.isCharacterDevice() || o.isBlockDevice()) return Ch(o, e, t, n, r);
  if (o.isSymbolicLink()) return xh(e, t, n, r);
  throw o.isSocket() ? new Error(`Cannot copy a socket file: ${t}`) : o.isFIFO() ? new Error(`Cannot copy a FIFO pipe: ${t}`) : new Error(`Unknown file: ${t}`);
}
function Ch(e, t, n, r, i) {
  return t ? $h(e, n, r, i) : mc(e, n, r, i);
}
function $h(e, t, n, r) {
  if (r.overwrite)
    return Ce.unlinkSync(n), mc(e, t, n, r);
  if (r.errorOnExist)
    throw new Error(`'${n}' already exists`);
}
function mc(e, t, n, r) {
  return Ce.copyFileSync(t, n), r.preserveTimestamps && Rh(e.mode, t, n), Ko(n, e.mode);
}
function Rh(e, t, n) {
  return Oh(e) && Ih(n, e), Dh(t, n);
}
function Oh(e) {
  return (e & 128) === 0;
}
function Ih(e, t) {
  return Ko(e, t | 128);
}
function Ko(e, t) {
  return Ce.chmodSync(e, t);
}
function Dh(e, t) {
  const n = Ce.statSync(e);
  return Th(t, n.atime, n.mtime);
}
function Ph(e, t, n, r, i) {
  return t ? gc(n, r, i) : Nh(e.mode, n, r, i);
}
function Nh(e, t, n, r) {
  return Ce.mkdirSync(n), gc(t, n, r), Ko(n, e);
}
function gc(e, t, n) {
  Ce.readdirSync(e).forEach((r) => Fh(r, e, t, n));
}
function Fh(e, t, n, r) {
  const i = Gn.join(t, e), o = Gn.join(n, e), { destStat: s } = Vn.checkPathsSync(i, o, "copy", r);
  return bh(s, i, o, r);
}
function xh(e, t, n, r) {
  let i = Ce.readlinkSync(t);
  if (r.dereference && (i = Gn.resolve(process.cwd(), i)), e) {
    let o;
    try {
      o = Ce.readlinkSync(n);
    } catch (s) {
      if (s.code === "EINVAL" || s.code === "UNKNOWN") return Ce.symlinkSync(i, n);
      throw s;
    }
    if (r.dereference && (o = Gn.resolve(process.cwd(), o)), Vn.isSrcSubdir(i, o))
      throw new Error(`Cannot copy '${i}' to a subdirectory of itself, '${o}'.`);
    if (Ce.statSync(n).isDirectory() && Vn.isSrcSubdir(o, i))
      throw new Error(`Cannot overwrite '${o}' with '${i}'.`);
    return Lh(i, n);
  } else
    return Ce.symlinkSync(i, n);
}
function Lh(e, t) {
  return Ce.unlinkSync(t), Ce.symlinkSync(e, t);
}
var Uh = Ah;
const kh = Pe.fromCallback;
var Jo = {
  copy: kh(_h),
  copySync: Uh
};
const Zs = Ne, Ec = ne, Z = Kl, Wn = process.platform === "win32";
function yc(e) {
  [
    "unlink",
    "chmod",
    "stat",
    "lstat",
    "rmdir",
    "readdir"
  ].forEach((n) => {
    e[n] = e[n] || Zs[n], n = n + "Sync", e[n] = e[n] || Zs[n];
  }), e.maxBusyTries = e.maxBusyTries || 3;
}
function Qo(e, t, n) {
  let r = 0;
  typeof t == "function" && (n = t, t = {}), Z(e, "rimraf: missing path"), Z.strictEqual(typeof e, "string", "rimraf: path should be a string"), Z.strictEqual(typeof n, "function", "rimraf: callback function required"), Z(t, "rimraf: invalid options argument provided"), Z.strictEqual(typeof t, "object", "rimraf: options should be object"), yc(t), ea(e, t, function i(o) {
    if (o) {
      if ((o.code === "EBUSY" || o.code === "ENOTEMPTY" || o.code === "EPERM") && r < t.maxBusyTries) {
        r++;
        const s = r * 100;
        return setTimeout(() => ea(e, t, i), s);
      }
      o.code === "ENOENT" && (o = null);
    }
    n(o);
  });
}
function ea(e, t, n) {
  Z(e), Z(t), Z(typeof n == "function"), t.lstat(e, (r, i) => {
    if (r && r.code === "ENOENT")
      return n(null);
    if (r && r.code === "EPERM" && Wn)
      return ta(e, t, r, n);
    if (i && i.isDirectory())
      return qr(e, t, r, n);
    t.unlink(e, (o) => {
      if (o) {
        if (o.code === "ENOENT")
          return n(null);
        if (o.code === "EPERM")
          return Wn ? ta(e, t, o, n) : qr(e, t, o, n);
        if (o.code === "EISDIR")
          return qr(e, t, o, n);
      }
      return n(o);
    });
  });
}
function ta(e, t, n, r) {
  Z(e), Z(t), Z(typeof r == "function"), t.chmod(e, 438, (i) => {
    i ? r(i.code === "ENOENT" ? null : n) : t.stat(e, (o, s) => {
      o ? r(o.code === "ENOENT" ? null : n) : s.isDirectory() ? qr(e, t, n, r) : t.unlink(e, r);
    });
  });
}
function na(e, t, n) {
  let r;
  Z(e), Z(t);
  try {
    t.chmodSync(e, 438);
  } catch (i) {
    if (i.code === "ENOENT")
      return;
    throw n;
  }
  try {
    r = t.statSync(e);
  } catch (i) {
    if (i.code === "ENOENT")
      return;
    throw n;
  }
  r.isDirectory() ? Gr(e, t, n) : t.unlinkSync(e);
}
function qr(e, t, n, r) {
  Z(e), Z(t), Z(typeof r == "function"), t.rmdir(e, (i) => {
    i && (i.code === "ENOTEMPTY" || i.code === "EEXIST" || i.code === "EPERM") ? Mh(e, t, r) : i && i.code === "ENOTDIR" ? r(n) : r(i);
  });
}
function Mh(e, t, n) {
  Z(e), Z(t), Z(typeof n == "function"), t.readdir(e, (r, i) => {
    if (r) return n(r);
    let o = i.length, s;
    if (o === 0) return t.rmdir(e, n);
    i.forEach((a) => {
      Qo(Ec.join(e, a), t, (c) => {
        if (!s) {
          if (c) return n(s = c);
          --o === 0 && t.rmdir(e, n);
        }
      });
    });
  });
}
function wc(e, t) {
  let n;
  t = t || {}, yc(t), Z(e, "rimraf: missing path"), Z.strictEqual(typeof e, "string", "rimraf: path should be a string"), Z(t, "rimraf: missing options"), Z.strictEqual(typeof t, "object", "rimraf: options should be object");
  try {
    n = t.lstatSync(e);
  } catch (r) {
    if (r.code === "ENOENT")
      return;
    r.code === "EPERM" && Wn && na(e, t, r);
  }
  try {
    n && n.isDirectory() ? Gr(e, t, null) : t.unlinkSync(e);
  } catch (r) {
    if (r.code === "ENOENT")
      return;
    if (r.code === "EPERM")
      return Wn ? na(e, t, r) : Gr(e, t, r);
    if (r.code !== "EISDIR")
      throw r;
    Gr(e, t, r);
  }
}
function Gr(e, t, n) {
  Z(e), Z(t);
  try {
    t.rmdirSync(e);
  } catch (r) {
    if (r.code === "ENOTDIR")
      throw n;
    if (r.code === "ENOTEMPTY" || r.code === "EEXIST" || r.code === "EPERM")
      Bh(e, t);
    else if (r.code !== "ENOENT")
      throw r;
  }
}
function Bh(e, t) {
  if (Z(e), Z(t), t.readdirSync(e).forEach((n) => wc(Ec.join(e, n), t)), Wn) {
    const n = Date.now();
    do
      try {
        return t.rmdirSync(e, t);
      } catch {
      }
    while (Date.now() - n < 500);
  } else
    return t.rmdirSync(e, t);
}
var jh = Qo;
Qo.sync = wc;
const zr = Ne, Hh = Pe.fromCallback, _c = jh;
function qh(e, t) {
  if (zr.rm) return zr.rm(e, { recursive: !0, force: !0 }, t);
  _c(e, t);
}
function Gh(e) {
  if (zr.rmSync) return zr.rmSync(e, { recursive: !0, force: !0 });
  _c.sync(e);
}
var ci = {
  remove: Hh(qh),
  removeSync: Gh
};
const Vh = Pe.fromPromise, vc = Gt, Tc = ne, Ac = ot, Sc = ci, ra = Vh(async function(t) {
  let n;
  try {
    n = await vc.readdir(t);
  } catch {
    return Ac.mkdirs(t);
  }
  return Promise.all(n.map((r) => Sc.remove(Tc.join(t, r))));
});
function ia(e) {
  let t;
  try {
    t = vc.readdirSync(e);
  } catch {
    return Ac.mkdirsSync(e);
  }
  t.forEach((n) => {
    n = Tc.join(e, n), Sc.removeSync(n);
  });
}
var Wh = {
  emptyDirSync: ia,
  emptydirSync: ia,
  emptyDir: ra,
  emptydir: ra
};
const Yh = Pe.fromCallback, bc = ne, _t = Ne, Cc = ot;
function zh(e, t) {
  function n() {
    _t.writeFile(e, "", (r) => {
      if (r) return t(r);
      t();
    });
  }
  _t.stat(e, (r, i) => {
    if (!r && i.isFile()) return t();
    const o = bc.dirname(e);
    _t.stat(o, (s, a) => {
      if (s)
        return s.code === "ENOENT" ? Cc.mkdirs(o, (c) => {
          if (c) return t(c);
          n();
        }) : t(s);
      a.isDirectory() ? n() : _t.readdir(o, (c) => {
        if (c) return t(c);
      });
    });
  });
}
function Xh(e) {
  let t;
  try {
    t = _t.statSync(e);
  } catch {
  }
  if (t && t.isFile()) return;
  const n = bc.dirname(e);
  try {
    _t.statSync(n).isDirectory() || _t.readdirSync(n);
  } catch (r) {
    if (r && r.code === "ENOENT") Cc.mkdirsSync(n);
    else throw r;
  }
  _t.writeFileSync(e, "");
}
var Kh = {
  createFile: Yh(zh),
  createFileSync: Xh
};
const Jh = Pe.fromCallback, $c = ne, yt = Ne, Rc = ot, Qh = Vt.pathExists, { areIdentical: Oc } = vn;
function Zh(e, t, n) {
  function r(i, o) {
    yt.link(i, o, (s) => {
      if (s) return n(s);
      n(null);
    });
  }
  yt.lstat(t, (i, o) => {
    yt.lstat(e, (s, a) => {
      if (s)
        return s.message = s.message.replace("lstat", "ensureLink"), n(s);
      if (o && Oc(a, o)) return n(null);
      const c = $c.dirname(t);
      Qh(c, (h, l) => {
        if (h) return n(h);
        if (l) return r(e, t);
        Rc.mkdirs(c, (f) => {
          if (f) return n(f);
          r(e, t);
        });
      });
    });
  });
}
function ep(e, t) {
  let n;
  try {
    n = yt.lstatSync(t);
  } catch {
  }
  try {
    const o = yt.lstatSync(e);
    if (n && Oc(o, n)) return;
  } catch (o) {
    throw o.message = o.message.replace("lstat", "ensureLink"), o;
  }
  const r = $c.dirname(t);
  return yt.existsSync(r) || Rc.mkdirsSync(r), yt.linkSync(e, t);
}
var tp = {
  createLink: Jh(Zh),
  createLinkSync: ep
};
const vt = ne, Mn = Ne, np = Vt.pathExists;
function rp(e, t, n) {
  if (vt.isAbsolute(e))
    return Mn.lstat(e, (r) => r ? (r.message = r.message.replace("lstat", "ensureSymlink"), n(r)) : n(null, {
      toCwd: e,
      toDst: e
    }));
  {
    const r = vt.dirname(t), i = vt.join(r, e);
    return np(i, (o, s) => o ? n(o) : s ? n(null, {
      toCwd: i,
      toDst: e
    }) : Mn.lstat(e, (a) => a ? (a.message = a.message.replace("lstat", "ensureSymlink"), n(a)) : n(null, {
      toCwd: e,
      toDst: vt.relative(r, e)
    })));
  }
}
function ip(e, t) {
  let n;
  if (vt.isAbsolute(e)) {
    if (n = Mn.existsSync(e), !n) throw new Error("absolute srcpath does not exist");
    return {
      toCwd: e,
      toDst: e
    };
  } else {
    const r = vt.dirname(t), i = vt.join(r, e);
    if (n = Mn.existsSync(i), n)
      return {
        toCwd: i,
        toDst: e
      };
    if (n = Mn.existsSync(e), !n) throw new Error("relative srcpath does not exist");
    return {
      toCwd: e,
      toDst: vt.relative(r, e)
    };
  }
}
var op = {
  symlinkPaths: rp,
  symlinkPathsSync: ip
};
const Ic = Ne;
function sp(e, t, n) {
  if (n = typeof t == "function" ? t : n, t = typeof t == "function" ? !1 : t, t) return n(null, t);
  Ic.lstat(e, (r, i) => {
    if (r) return n(null, "file");
    t = i && i.isDirectory() ? "dir" : "file", n(null, t);
  });
}
function ap(e, t) {
  let n;
  if (t) return t;
  try {
    n = Ic.lstatSync(e);
  } catch {
    return "file";
  }
  return n && n.isDirectory() ? "dir" : "file";
}
var lp = {
  symlinkType: sp,
  symlinkTypeSync: ap
};
const cp = Pe.fromCallback, Dc = ne, Xe = Gt, Pc = ot, up = Pc.mkdirs, fp = Pc.mkdirsSync, Nc = op, dp = Nc.symlinkPaths, hp = Nc.symlinkPathsSync, Fc = lp, pp = Fc.symlinkType, mp = Fc.symlinkTypeSync, gp = Vt.pathExists, { areIdentical: xc } = vn;
function Ep(e, t, n, r) {
  r = typeof n == "function" ? n : r, n = typeof n == "function" ? !1 : n, Xe.lstat(t, (i, o) => {
    !i && o.isSymbolicLink() ? Promise.all([
      Xe.stat(e),
      Xe.stat(t)
    ]).then(([s, a]) => {
      if (xc(s, a)) return r(null);
      oa(e, t, n, r);
    }) : oa(e, t, n, r);
  });
}
function oa(e, t, n, r) {
  dp(e, t, (i, o) => {
    if (i) return r(i);
    e = o.toDst, pp(o.toCwd, n, (s, a) => {
      if (s) return r(s);
      const c = Dc.dirname(t);
      gp(c, (h, l) => {
        if (h) return r(h);
        if (l) return Xe.symlink(e, t, a, r);
        up(c, (f) => {
          if (f) return r(f);
          Xe.symlink(e, t, a, r);
        });
      });
    });
  });
}
function yp(e, t, n) {
  let r;
  try {
    r = Xe.lstatSync(t);
  } catch {
  }
  if (r && r.isSymbolicLink()) {
    const a = Xe.statSync(e), c = Xe.statSync(t);
    if (xc(a, c)) return;
  }
  const i = hp(e, t);
  e = i.toDst, n = mp(i.toCwd, n);
  const o = Dc.dirname(t);
  return Xe.existsSync(o) || fp(o), Xe.symlinkSync(e, t, n);
}
var wp = {
  createSymlink: cp(Ep),
  createSymlinkSync: yp
};
const { createFile: sa, createFileSync: aa } = Kh, { createLink: la, createLinkSync: ca } = tp, { createSymlink: ua, createSymlinkSync: fa } = wp;
var _p = {
  // file
  createFile: sa,
  createFileSync: aa,
  ensureFile: sa,
  ensureFileSync: aa,
  // link
  createLink: la,
  createLinkSync: ca,
  ensureLink: la,
  ensureLinkSync: ca,
  // symlink
  createSymlink: ua,
  createSymlinkSync: fa,
  ensureSymlink: ua,
  ensureSymlinkSync: fa
};
function vp(e, { EOL: t = `
`, finalEOL: n = !0, replacer: r = null, spaces: i } = {}) {
  const o = n ? t : "", s = JSON.stringify(e, r, i);
  if (s === void 0)
    throw new TypeError(`Converting ${typeof e} value to JSON is not supported`);
  return s.replace(/\n/g, t) + o;
}
function Tp(e) {
  return Buffer.isBuffer(e) && (e = e.toString("utf8")), e.replace(/^\uFEFF/, "");
}
var Zo = { stringify: vp, stripBom: Tp };
let yn;
try {
  yn = Ne;
} catch {
  yn = $t;
}
const ui = Pe, { stringify: Lc, stripBom: Uc } = Zo;
async function Ap(e, t = {}) {
  typeof t == "string" && (t = { encoding: t });
  const n = t.fs || yn, r = "throws" in t ? t.throws : !0;
  let i = await ui.fromCallback(n.readFile)(e, t);
  i = Uc(i);
  let o;
  try {
    o = JSON.parse(i, t ? t.reviver : null);
  } catch (s) {
    if (r)
      throw s.message = `${e}: ${s.message}`, s;
    return null;
  }
  return o;
}
const Sp = ui.fromPromise(Ap);
function bp(e, t = {}) {
  typeof t == "string" && (t = { encoding: t });
  const n = t.fs || yn, r = "throws" in t ? t.throws : !0;
  try {
    let i = n.readFileSync(e, t);
    return i = Uc(i), JSON.parse(i, t.reviver);
  } catch (i) {
    if (r)
      throw i.message = `${e}: ${i.message}`, i;
    return null;
  }
}
async function Cp(e, t, n = {}) {
  const r = n.fs || yn, i = Lc(t, n);
  await ui.fromCallback(r.writeFile)(e, i, n);
}
const $p = ui.fromPromise(Cp);
function Rp(e, t, n = {}) {
  const r = n.fs || yn, i = Lc(t, n);
  return r.writeFileSync(e, i, n);
}
var Op = {
  readFile: Sp,
  readFileSync: bp,
  writeFile: $p,
  writeFileSync: Rp
};
const $r = Op;
var Ip = {
  // jsonfile exports
  readJson: $r.readFile,
  readJsonSync: $r.readFileSync,
  writeJson: $r.writeFile,
  writeJsonSync: $r.writeFileSync
};
const Dp = Pe.fromCallback, Bn = Ne, kc = ne, Mc = ot, Pp = Vt.pathExists;
function Np(e, t, n, r) {
  typeof n == "function" && (r = n, n = "utf8");
  const i = kc.dirname(e);
  Pp(i, (o, s) => {
    if (o) return r(o);
    if (s) return Bn.writeFile(e, t, n, r);
    Mc.mkdirs(i, (a) => {
      if (a) return r(a);
      Bn.writeFile(e, t, n, r);
    });
  });
}
function Fp(e, ...t) {
  const n = kc.dirname(e);
  if (Bn.existsSync(n))
    return Bn.writeFileSync(e, ...t);
  Mc.mkdirsSync(n), Bn.writeFileSync(e, ...t);
}
var es = {
  outputFile: Dp(Np),
  outputFileSync: Fp
};
const { stringify: xp } = Zo, { outputFile: Lp } = es;
async function Up(e, t, n = {}) {
  const r = xp(t, n);
  await Lp(e, r, n);
}
var kp = Up;
const { stringify: Mp } = Zo, { outputFileSync: Bp } = es;
function jp(e, t, n) {
  const r = Mp(t, n);
  Bp(e, r, n);
}
var Hp = jp;
const qp = Pe.fromPromise, De = Ip;
De.outputJson = qp(kp);
De.outputJsonSync = Hp;
De.outputJSON = De.outputJson;
De.outputJSONSync = De.outputJsonSync;
De.writeJSON = De.writeJson;
De.writeJSONSync = De.writeJsonSync;
De.readJSON = De.readJson;
De.readJSONSync = De.readJsonSync;
var Gp = De;
const Vp = Ne, bo = ne, Wp = Jo.copy, Bc = ci.remove, Yp = ot.mkdirp, zp = Vt.pathExists, da = vn;
function Xp(e, t, n, r) {
  typeof n == "function" && (r = n, n = {}), n = n || {};
  const i = n.overwrite || n.clobber || !1;
  da.checkPaths(e, t, "move", n, (o, s) => {
    if (o) return r(o);
    const { srcStat: a, isChangingCase: c = !1 } = s;
    da.checkParentPaths(e, a, t, "move", (h) => {
      if (h) return r(h);
      if (Kp(t)) return ha(e, t, i, c, r);
      Yp(bo.dirname(t), (l) => l ? r(l) : ha(e, t, i, c, r));
    });
  });
}
function Kp(e) {
  const t = bo.dirname(e);
  return bo.parse(t).root === t;
}
function ha(e, t, n, r, i) {
  if (r) return ji(e, t, n, i);
  if (n)
    return Bc(t, (o) => o ? i(o) : ji(e, t, n, i));
  zp(t, (o, s) => o ? i(o) : s ? i(new Error("dest already exists.")) : ji(e, t, n, i));
}
function ji(e, t, n, r) {
  Vp.rename(e, t, (i) => i ? i.code !== "EXDEV" ? r(i) : Jp(e, t, n, r) : r());
}
function Jp(e, t, n, r) {
  Wp(e, t, {
    overwrite: n,
    errorOnExist: !0
  }, (o) => o ? r(o) : Bc(e, r));
}
var Qp = Xp;
const jc = Ne, Co = ne, Zp = Jo.copySync, Hc = ci.removeSync, em = ot.mkdirpSync, pa = vn;
function tm(e, t, n) {
  n = n || {};
  const r = n.overwrite || n.clobber || !1, { srcStat: i, isChangingCase: o = !1 } = pa.checkPathsSync(e, t, "move", n);
  return pa.checkParentPathsSync(e, i, t, "move"), nm(t) || em(Co.dirname(t)), rm(e, t, r, o);
}
function nm(e) {
  const t = Co.dirname(e);
  return Co.parse(t).root === t;
}
function rm(e, t, n, r) {
  if (r) return Hi(e, t, n);
  if (n)
    return Hc(t), Hi(e, t, n);
  if (jc.existsSync(t)) throw new Error("dest already exists.");
  return Hi(e, t, n);
}
function Hi(e, t, n) {
  try {
    jc.renameSync(e, t);
  } catch (r) {
    if (r.code !== "EXDEV") throw r;
    return im(e, t, n);
  }
}
function im(e, t, n) {
  return Zp(e, t, {
    overwrite: n,
    errorOnExist: !0
  }), Hc(e);
}
var om = tm;
const sm = Pe.fromCallback;
var am = {
  move: sm(Qp),
  moveSync: om
}, Ot = {
  // Export promiseified graceful-fs:
  ...Gt,
  // Export extra methods:
  ...Jo,
  ...Wh,
  ..._p,
  ...Gp,
  ...ot,
  ...am,
  ...es,
  ...Vt,
  ...ci
}, Wt = {}, At = {}, me = {}, St = {};
Object.defineProperty(St, "__esModule", { value: !0 });
St.CancellationError = St.CancellationToken = void 0;
const lm = Jl;
class cm extends lm.EventEmitter {
  get cancelled() {
    return this._cancelled || this._parent != null && this._parent.cancelled;
  }
  set parent(t) {
    this.removeParentCancelHandler(), this._parent = t, this.parentCancelHandler = () => this.cancel(), this._parent.onCancel(this.parentCancelHandler);
  }
  // babel cannot compile ... correctly for super calls
  constructor(t) {
    super(), this.parentCancelHandler = null, this._parent = null, this._cancelled = !1, t != null && (this.parent = t);
  }
  cancel() {
    this._cancelled = !0, this.emit("cancel");
  }
  onCancel(t) {
    this.cancelled ? t() : this.once("cancel", t);
  }
  createPromise(t) {
    if (this.cancelled)
      return Promise.reject(new $o());
    const n = () => {
      if (r != null)
        try {
          this.removeListener("cancel", r), r = null;
        } catch {
        }
    };
    let r = null;
    return new Promise((i, o) => {
      let s = null;
      if (r = () => {
        try {
          s != null && (s(), s = null);
        } finally {
          o(new $o());
        }
      }, this.cancelled) {
        r();
        return;
      }
      this.onCancel(r), t(i, o, (a) => {
        s = a;
      });
    }).then((i) => (n(), i)).catch((i) => {
      throw n(), i;
    });
  }
  removeParentCancelHandler() {
    const t = this._parent;
    t != null && this.parentCancelHandler != null && (t.removeListener("cancel", this.parentCancelHandler), this.parentCancelHandler = null);
  }
  dispose() {
    try {
      this.removeParentCancelHandler();
    } finally {
      this.removeAllListeners(), this._parent = null;
    }
  }
}
St.CancellationToken = cm;
class $o extends Error {
  constructor() {
    super("cancelled");
  }
}
St.CancellationError = $o;
var Tn = {};
Object.defineProperty(Tn, "__esModule", { value: !0 });
Tn.newError = um;
function um(e, t) {
  const n = new Error(e);
  return n.code = t, n;
}
var pe = {}, Ro = { exports: {} }, Rr = { exports: {} }, qi, ma;
function fm() {
  if (ma) return qi;
  ma = 1;
  var e = 1e3, t = e * 60, n = t * 60, r = n * 24, i = r * 7, o = r * 365.25;
  qi = function(l, f) {
    f = f || {};
    var p = typeof l;
    if (p === "string" && l.length > 0)
      return s(l);
    if (p === "number" && isFinite(l))
      return f.long ? c(l) : a(l);
    throw new Error(
      "val is not a non-empty string or a valid number. val=" + JSON.stringify(l)
    );
  };
  function s(l) {
    if (l = String(l), !(l.length > 100)) {
      var f = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
        l
      );
      if (f) {
        var p = parseFloat(f[1]), m = (f[2] || "ms").toLowerCase();
        switch (m) {
          case "years":
          case "year":
          case "yrs":
          case "yr":
          case "y":
            return p * o;
          case "weeks":
          case "week":
          case "w":
            return p * i;
          case "days":
          case "day":
          case "d":
            return p * r;
          case "hours":
          case "hour":
          case "hrs":
          case "hr":
          case "h":
            return p * n;
          case "minutes":
          case "minute":
          case "mins":
          case "min":
          case "m":
            return p * t;
          case "seconds":
          case "second":
          case "secs":
          case "sec":
          case "s":
            return p * e;
          case "milliseconds":
          case "millisecond":
          case "msecs":
          case "msec":
          case "ms":
            return p;
          default:
            return;
        }
      }
    }
  }
  function a(l) {
    var f = Math.abs(l);
    return f >= r ? Math.round(l / r) + "d" : f >= n ? Math.round(l / n) + "h" : f >= t ? Math.round(l / t) + "m" : f >= e ? Math.round(l / e) + "s" : l + "ms";
  }
  function c(l) {
    var f = Math.abs(l);
    return f >= r ? h(l, f, r, "day") : f >= n ? h(l, f, n, "hour") : f >= t ? h(l, f, t, "minute") : f >= e ? h(l, f, e, "second") : l + " ms";
  }
  function h(l, f, p, m) {
    var w = f >= p * 1.5;
    return Math.round(l / p) + " " + m + (w ? "s" : "");
  }
  return qi;
}
var Gi, ga;
function qc() {
  if (ga) return Gi;
  ga = 1;
  function e(t) {
    r.debug = r, r.default = r, r.coerce = h, r.disable = a, r.enable = o, r.enabled = c, r.humanize = fm(), r.destroy = l, Object.keys(t).forEach((f) => {
      r[f] = t[f];
    }), r.names = [], r.skips = [], r.formatters = {};
    function n(f) {
      let p = 0;
      for (let m = 0; m < f.length; m++)
        p = (p << 5) - p + f.charCodeAt(m), p |= 0;
      return r.colors[Math.abs(p) % r.colors.length];
    }
    r.selectColor = n;
    function r(f) {
      let p, m = null, w, E;
      function T(...A) {
        if (!T.enabled)
          return;
        const b = T, I = Number(/* @__PURE__ */ new Date()), N = I - (p || I);
        b.diff = N, b.prev = p, b.curr = I, p = I, A[0] = r.coerce(A[0]), typeof A[0] != "string" && A.unshift("%O");
        let j = 0;
        A[0] = A[0].replace(/%([a-zA-Z%])/g, (X, K) => {
          if (X === "%%")
            return "%";
          j++;
          const L = r.formatters[K];
          if (typeof L == "function") {
            const y = A[j];
            X = L.call(b, y), A.splice(j, 1), j--;
          }
          return X;
        }), r.formatArgs.call(b, A), (b.log || r.log).apply(b, A);
      }
      return T.namespace = f, T.useColors = r.useColors(), T.color = r.selectColor(f), T.extend = i, T.destroy = r.destroy, Object.defineProperty(T, "enabled", {
        enumerable: !0,
        configurable: !1,
        get: () => m !== null ? m : (w !== r.namespaces && (w = r.namespaces, E = r.enabled(f)), E),
        set: (A) => {
          m = A;
        }
      }), typeof r.init == "function" && r.init(T), T;
    }
    function i(f, p) {
      const m = r(this.namespace + (typeof p > "u" ? ":" : p) + f);
      return m.log = this.log, m;
    }
    function o(f) {
      r.save(f), r.namespaces = f, r.names = [], r.skips = [];
      const p = (typeof f == "string" ? f : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
      for (const m of p)
        m[0] === "-" ? r.skips.push(m.slice(1)) : r.names.push(m);
    }
    function s(f, p) {
      let m = 0, w = 0, E = -1, T = 0;
      for (; m < f.length; )
        if (w < p.length && (p[w] === f[m] || p[w] === "*"))
          p[w] === "*" ? (E = w, T = m, w++) : (m++, w++);
        else if (E !== -1)
          w = E + 1, T++, m = T;
        else
          return !1;
      for (; w < p.length && p[w] === "*"; )
        w++;
      return w === p.length;
    }
    function a() {
      const f = [
        ...r.names,
        ...r.skips.map((p) => "-" + p)
      ].join(",");
      return r.enable(""), f;
    }
    function c(f) {
      for (const p of r.skips)
        if (s(f, p))
          return !1;
      for (const p of r.names)
        if (s(f, p))
          return !0;
      return !1;
    }
    function h(f) {
      return f instanceof Error ? f.stack || f.message : f;
    }
    function l() {
      console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
    }
    return r.enable(r.load()), r;
  }
  return Gi = e, Gi;
}
var Ea;
function dm() {
  return Ea || (Ea = 1, function(e, t) {
    t.formatArgs = r, t.save = i, t.load = o, t.useColors = n, t.storage = s(), t.destroy = /* @__PURE__ */ (() => {
      let c = !1;
      return () => {
        c || (c = !0, console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."));
      };
    })(), t.colors = [
      "#0000CC",
      "#0000FF",
      "#0033CC",
      "#0033FF",
      "#0066CC",
      "#0066FF",
      "#0099CC",
      "#0099FF",
      "#00CC00",
      "#00CC33",
      "#00CC66",
      "#00CC99",
      "#00CCCC",
      "#00CCFF",
      "#3300CC",
      "#3300FF",
      "#3333CC",
      "#3333FF",
      "#3366CC",
      "#3366FF",
      "#3399CC",
      "#3399FF",
      "#33CC00",
      "#33CC33",
      "#33CC66",
      "#33CC99",
      "#33CCCC",
      "#33CCFF",
      "#6600CC",
      "#6600FF",
      "#6633CC",
      "#6633FF",
      "#66CC00",
      "#66CC33",
      "#9900CC",
      "#9900FF",
      "#9933CC",
      "#9933FF",
      "#99CC00",
      "#99CC33",
      "#CC0000",
      "#CC0033",
      "#CC0066",
      "#CC0099",
      "#CC00CC",
      "#CC00FF",
      "#CC3300",
      "#CC3333",
      "#CC3366",
      "#CC3399",
      "#CC33CC",
      "#CC33FF",
      "#CC6600",
      "#CC6633",
      "#CC9900",
      "#CC9933",
      "#CCCC00",
      "#CCCC33",
      "#FF0000",
      "#FF0033",
      "#FF0066",
      "#FF0099",
      "#FF00CC",
      "#FF00FF",
      "#FF3300",
      "#FF3333",
      "#FF3366",
      "#FF3399",
      "#FF33CC",
      "#FF33FF",
      "#FF6600",
      "#FF6633",
      "#FF9900",
      "#FF9933",
      "#FFCC00",
      "#FFCC33"
    ];
    function n() {
      if (typeof window < "u" && window.process && (window.process.type === "renderer" || window.process.__nwjs))
        return !0;
      if (typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/))
        return !1;
      let c;
      return typeof document < "u" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window < "u" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator < "u" && navigator.userAgent && (c = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(c[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function r(c) {
      if (c[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + c[0] + (this.useColors ? "%c " : " ") + "+" + e.exports.humanize(this.diff), !this.useColors)
        return;
      const h = "color: " + this.color;
      c.splice(1, 0, h, "color: inherit");
      let l = 0, f = 0;
      c[0].replace(/%[a-zA-Z%]/g, (p) => {
        p !== "%%" && (l++, p === "%c" && (f = l));
      }), c.splice(f, 0, h);
    }
    t.log = console.debug || console.log || (() => {
    });
    function i(c) {
      try {
        c ? t.storage.setItem("debug", c) : t.storage.removeItem("debug");
      } catch {
      }
    }
    function o() {
      let c;
      try {
        c = t.storage.getItem("debug") || t.storage.getItem("DEBUG");
      } catch {
      }
      return !c && typeof process < "u" && "env" in process && (c = process.env.DEBUG), c;
    }
    function s() {
      try {
        return localStorage;
      } catch {
      }
    }
    e.exports = qc()(t);
    const { formatters: a } = e.exports;
    a.j = function(c) {
      try {
        return JSON.stringify(c);
      } catch (h) {
        return "[UnexpectedJSONParseError]: " + h.message;
      }
    };
  }(Rr, Rr.exports)), Rr.exports;
}
var Or = { exports: {} }, Vi, ya;
function hm() {
  return ya || (ya = 1, Vi = (e, t = process.argv) => {
    const n = e.startsWith("-") ? "" : e.length === 1 ? "-" : "--", r = t.indexOf(n + e), i = t.indexOf("--");
    return r !== -1 && (i === -1 || r < i);
  }), Vi;
}
var Wi, wa;
function pm() {
  if (wa) return Wi;
  wa = 1;
  const e = si, t = Ql, n = hm(), { env: r } = process;
  let i;
  n("no-color") || n("no-colors") || n("color=false") || n("color=never") ? i = 0 : (n("color") || n("colors") || n("color=true") || n("color=always")) && (i = 1), "FORCE_COLOR" in r && (r.FORCE_COLOR === "true" ? i = 1 : r.FORCE_COLOR === "false" ? i = 0 : i = r.FORCE_COLOR.length === 0 ? 1 : Math.min(parseInt(r.FORCE_COLOR, 10), 3));
  function o(c) {
    return c === 0 ? !1 : {
      level: c,
      hasBasic: !0,
      has256: c >= 2,
      has16m: c >= 3
    };
  }
  function s(c, h) {
    if (i === 0)
      return 0;
    if (n("color=16m") || n("color=full") || n("color=truecolor"))
      return 3;
    if (n("color=256"))
      return 2;
    if (c && !h && i === void 0)
      return 0;
    const l = i || 0;
    if (r.TERM === "dumb")
      return l;
    if (process.platform === "win32") {
      const f = e.release().split(".");
      return Number(f[0]) >= 10 && Number(f[2]) >= 10586 ? Number(f[2]) >= 14931 ? 3 : 2 : 1;
    }
    if ("CI" in r)
      return ["TRAVIS", "CIRCLECI", "APPVEYOR", "GITLAB_CI", "GITHUB_ACTIONS", "BUILDKITE"].some((f) => f in r) || r.CI_NAME === "codeship" ? 1 : l;
    if ("TEAMCITY_VERSION" in r)
      return /^(9\.(0*[1-9]\d*)\.|\d{2,}\.)/.test(r.TEAMCITY_VERSION) ? 1 : 0;
    if (r.COLORTERM === "truecolor")
      return 3;
    if ("TERM_PROGRAM" in r) {
      const f = parseInt((r.TERM_PROGRAM_VERSION || "").split(".")[0], 10);
      switch (r.TERM_PROGRAM) {
        case "iTerm.app":
          return f >= 3 ? 3 : 2;
        case "Apple_Terminal":
          return 2;
      }
    }
    return /-256(color)?$/i.test(r.TERM) ? 2 : /^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(r.TERM) || "COLORTERM" in r ? 1 : l;
  }
  function a(c) {
    const h = s(c, c && c.isTTY);
    return o(h);
  }
  return Wi = {
    supportsColor: a,
    stdout: o(s(!0, t.isatty(1))),
    stderr: o(s(!0, t.isatty(2)))
  }, Wi;
}
var _a;
function mm() {
  return _a || (_a = 1, function(e, t) {
    const n = Ql, r = Vo;
    t.init = l, t.log = a, t.formatArgs = o, t.save = c, t.load = h, t.useColors = i, t.destroy = r.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    ), t.colors = [6, 2, 3, 4, 5, 1];
    try {
      const p = pm();
      p && (p.stderr || p).level >= 2 && (t.colors = [
        20,
        21,
        26,
        27,
        32,
        33,
        38,
        39,
        40,
        41,
        42,
        43,
        44,
        45,
        56,
        57,
        62,
        63,
        68,
        69,
        74,
        75,
        76,
        77,
        78,
        79,
        80,
        81,
        92,
        93,
        98,
        99,
        112,
        113,
        128,
        129,
        134,
        135,
        148,
        149,
        160,
        161,
        162,
        163,
        164,
        165,
        166,
        167,
        168,
        169,
        170,
        171,
        172,
        173,
        178,
        179,
        184,
        185,
        196,
        197,
        198,
        199,
        200,
        201,
        202,
        203,
        204,
        205,
        206,
        207,
        208,
        209,
        214,
        215,
        220,
        221
      ]);
    } catch {
    }
    t.inspectOpts = Object.keys(process.env).filter((p) => /^debug_/i.test(p)).reduce((p, m) => {
      const w = m.substring(6).toLowerCase().replace(/_([a-z])/g, (T, A) => A.toUpperCase());
      let E = process.env[m];
      return /^(yes|on|true|enabled)$/i.test(E) ? E = !0 : /^(no|off|false|disabled)$/i.test(E) ? E = !1 : E === "null" ? E = null : E = Number(E), p[w] = E, p;
    }, {});
    function i() {
      return "colors" in t.inspectOpts ? !!t.inspectOpts.colors : n.isatty(process.stderr.fd);
    }
    function o(p) {
      const { namespace: m, useColors: w } = this;
      if (w) {
        const E = this.color, T = "\x1B[3" + (E < 8 ? E : "8;5;" + E), A = `  ${T};1m${m} \x1B[0m`;
        p[0] = A + p[0].split(`
`).join(`
` + A), p.push(T + "m+" + e.exports.humanize(this.diff) + "\x1B[0m");
      } else
        p[0] = s() + m + " " + p[0];
    }
    function s() {
      return t.inspectOpts.hideDate ? "" : (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function a(...p) {
      return process.stderr.write(r.formatWithOptions(t.inspectOpts, ...p) + `
`);
    }
    function c(p) {
      p ? process.env.DEBUG = p : delete process.env.DEBUG;
    }
    function h() {
      return process.env.DEBUG;
    }
    function l(p) {
      p.inspectOpts = {};
      const m = Object.keys(t.inspectOpts);
      for (let w = 0; w < m.length; w++)
        p.inspectOpts[m[w]] = t.inspectOpts[m[w]];
    }
    e.exports = qc()(t);
    const { formatters: f } = e.exports;
    f.o = function(p) {
      return this.inspectOpts.colors = this.useColors, r.inspect(p, this.inspectOpts).split(`
`).map((m) => m.trim()).join(" ");
    }, f.O = function(p) {
      return this.inspectOpts.colors = this.useColors, r.inspect(p, this.inspectOpts);
    };
  }(Or, Or.exports)), Or.exports;
}
typeof process > "u" || process.type === "renderer" || process.browser === !0 || process.__nwjs ? Ro.exports = dm() : Ro.exports = mm();
var gm = Ro.exports, sr = {};
Object.defineProperty(sr, "__esModule", { value: !0 });
sr.ProgressCallbackTransform = void 0;
const Em = rr;
class ym extends Em.Transform {
  constructor(t, n, r) {
    super(), this.total = t, this.cancellationToken = n, this.onProgress = r, this.start = Date.now(), this.transferred = 0, this.delta = 0, this.nextUpdate = this.start + 1e3;
  }
  _transform(t, n, r) {
    if (this.cancellationToken.cancelled) {
      r(new Error("cancelled"), null);
      return;
    }
    this.transferred += t.length, this.delta += t.length;
    const i = Date.now();
    i >= this.nextUpdate && this.transferred !== this.total && (this.nextUpdate = i + 1e3, this.onProgress({
      total: this.total,
      delta: this.delta,
      transferred: this.transferred,
      percent: this.transferred / this.total * 100,
      bytesPerSecond: Math.round(this.transferred / ((i - this.start) / 1e3))
    }), this.delta = 0), r(null, t);
  }
  _flush(t) {
    if (this.cancellationToken.cancelled) {
      t(new Error("cancelled"));
      return;
    }
    this.onProgress({
      total: this.total,
      delta: this.delta,
      transferred: this.total,
      percent: 100,
      bytesPerSecond: Math.round(this.transferred / ((Date.now() - this.start) / 1e3))
    }), this.delta = 0, t(null);
  }
}
sr.ProgressCallbackTransform = ym;
Object.defineProperty(pe, "__esModule", { value: !0 });
pe.DigestTransform = pe.HttpExecutor = pe.HttpError = void 0;
pe.addSensitiveRedirectHeader = bm;
pe.addSensitiveFieldPattern = Cm;
pe.createHttpError = Io;
pe.parseJson = Rm;
pe.configureRequestOptionsFromUrl = zc;
pe.configureRequestUrl = rs;
pe.safeGetHeader = mn;
pe.configureRequestOptions = Xr;
pe.isSensitiveFieldName = Xc;
pe.hashSensitiveValue = Kc;
pe.safeStringifyJson = ln;
const Gc = ir, wm = gm, _m = $t, vm = rr, Oo = Rt, Tm = St, va = Tn, Am = sr, gt = (0, wm.default)("electron-builder"), ts = (e) => e.toLowerCase().replace(/[-_]/g, ""), Vc = /* @__PURE__ */ new Set(["authorization", "proxyauthorization", "privatetoken", "xapikey", "xauthtoken", "xaccesstoken", "xgitlabtoken", "cookie", "xcsrftoken"]), Wc = ["token", "password", "secret", "authorization", "credential", "apikey", "passphrase", "auth"], Sm = ["key"];
function bm(e) {
  Vc.add(ts(e));
}
function Cm(e) {
  Wc.push(e.toLowerCase().replace(/[-_]/g, ""));
}
function Io(e, t = null) {
  return new ns(e.statusCode || -1, `${e.statusCode} ${e.statusMessage}` + (t == null ? "" : `
` + JSON.stringify(t, null, "  ")) + `
Headers: ` + ln(e.headers), t);
}
const $m = /* @__PURE__ */ new Map([
  [429, "Too many requests"],
  [400, "Bad request"],
  [403, "Forbidden"],
  [404, "Not found"],
  [405, "Method not allowed"],
  [406, "Not acceptable"],
  [408, "Request timeout"],
  [413, "Request entity too large"],
  [500, "Internal server error"],
  [502, "Bad gateway"],
  [503, "Service unavailable"],
  [504, "Gateway timeout"],
  [505, "HTTP version not supported"]
]);
class ns extends Error {
  constructor(t, n = `HTTP error: ${$m.get(t) || t}`, r = null) {
    super(n), this.statusCode = t, this.description = r, this.name = "HttpError", this.code = `HTTP_ERROR_${t}`;
  }
  isServerError() {
    return this.statusCode >= 500 && this.statusCode <= 599;
  }
}
pe.HttpError = ns;
function Rm(e) {
  return e.then((t) => t == null || t.length === 0 ? null : JSON.parse(t));
}
class an {
  constructor() {
    this.maxRedirects = 10;
  }
  request(t, n = new Tm.CancellationToken(), r) {
    Xr(t);
    const i = r == null ? void 0 : JSON.stringify(r), o = i ? Buffer.from(i) : void 0;
    if (o != null) {
      gt.enabled && gt(ln(r));
      const { headers: s, ...a } = t;
      t = {
        method: "post",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": o.length,
          ...s
        },
        ...a
      };
    }
    return this.doApiRequest(t, n, (s) => s.end(o));
  }
  doApiRequest(t, n, r, i = 0) {
    if (gt.enabled) {
      const { headers: o, auth: s, ...a } = t;
      gt(`Request: ${ln(a)}`);
    }
    return n.createPromise((o, s, a) => {
      const c = this.createRequest(t, (h) => {
        try {
          this.handleResponse(h, t, n, o, s, i, r);
        } catch (l) {
          s(l);
        }
      });
      this.addErrorAndTimeoutHandlers(c, s, t.timeout), this.addRedirectHandlers(c, t, s, i, (h) => {
        this.doApiRequest(h, n, r, i).then(o).catch(s);
      }), r(c, s), a(() => c.abort());
    });
  }
  // noinspection JSUnusedLocalSymbols
  // eslint-disable-next-line
  addRedirectHandlers(t, n, r, i, o) {
  }
  addErrorAndTimeoutHandlers(t, n, r = 60 * 1e3) {
    this.addTimeOutHandler(t, n, r), t.on("error", n), t.on("aborted", () => {
      n(new Error("Request has been aborted by the server"));
    });
  }
  handleResponse(t, n, r, i, o, s, a) {
    var c;
    if (gt.enabled) {
      const { headers: m, auth: w, ...E } = n;
      gt(`Response: ${t.statusCode} ${t.statusMessage}, request options: ${ln(E)}`);
    }
    if (t.statusCode === 404) {
      o(Io(t, `method: ${n.method || "GET"} url: ${n.protocol || "https:"}//${n.hostname}${n.port ? `:${n.port}` : ""}${n.path}

Please double check that your authentication token is correct. Due to security reasons, actual status maybe not reported, but 404.
`));
      return;
    } else if (t.statusCode === 204) {
      i();
      return;
    }
    const h = (c = t.statusCode) !== null && c !== void 0 ? c : 0, l = h >= 300 && h < 400, f = mn(t, "location");
    if (l && f != null) {
      if (s > this.maxRedirects) {
        o(this.createMaxRedirectError());
        return;
      }
      this.doApiRequest(an.prepareRedirectUrlOptions(f, n), r, a, s).then(i).catch(o);
      return;
    }
    t.setEncoding("utf8");
    let p = "";
    t.on("error", o), t.on("data", (m) => p += m), t.on("end", () => {
      try {
        if (t.statusCode != null && t.statusCode >= 400) {
          const m = mn(t, "content-type"), w = m != null && (Array.isArray(m) ? m.find((E) => E.includes("json")) != null : m.includes("json"));
          o(Io(t, `method: ${n.method || "GET"} url: ${n.protocol || "https:"}//${n.hostname}${n.port ? `:${n.port}` : ""}${n.path}

          Data:
          ${w ? ln(JSON.parse(p)) : p}
          `));
        } else
          i(p.length === 0 ? null : p);
      } catch (m) {
        o(m);
      }
    });
  }
  async downloadToBuffer(t, n) {
    return await n.cancellationToken.createPromise((r, i, o) => {
      const s = [], a = {
        headers: n.headers || void 0,
        // because PrivateGitHubProvider requires HttpExecutor.prepareRedirectUrlOptions logic, so, we need to redirect manually
        redirect: "manual"
      };
      rs(t, a), Xr(a), this.doDownload(a, {
        destination: null,
        options: n,
        onCancel: o,
        callback: (c) => {
          c == null ? r(Buffer.concat(s)) : i(c);
        },
        responseHandler: (c, h) => {
          let l = 0;
          c.on("data", (f) => {
            if (l += f.length, l > 524288e3) {
              h(new Error("Maximum allowed size is 500 MB"));
              return;
            }
            s.push(f);
          }), c.on("end", () => {
            h(null);
          });
        }
      }, 0);
    });
  }
  doDownload(t, n, r) {
    const i = this.createRequest(t, (o) => {
      if (o.statusCode >= 400) {
        n.callback(new Error(`Cannot download "${t.protocol || "https:"}//${t.hostname}${t.path}", status ${o.statusCode}: ${o.statusMessage}`));
        return;
      }
      o.on("error", n.callback);
      const s = mn(o, "location");
      if (s != null) {
        r < this.maxRedirects ? this.doDownload(an.prepareRedirectUrlOptions(s, t), n, r++) : n.callback(this.createMaxRedirectError());
        return;
      }
      n.responseHandler == null ? Im(n, o) : n.responseHandler(o, n.callback);
    });
    this.addErrorAndTimeoutHandlers(i, n.callback, t.timeout), this.addRedirectHandlers(i, t, n.callback, r, (o) => {
      this.doDownload(o, n, r++);
    }), i.end();
  }
  createMaxRedirectError() {
    return new Error(`Too many redirects (> ${this.maxRedirects})`);
  }
  addTimeOutHandler(t, n, r) {
    t.on("socket", (i) => {
      i.setTimeout(r, () => {
        t.abort(), n(new Error("Request timed out"));
      });
    });
  }
  static prepareRedirectUrlOptions(t, n) {
    const r = zc(t, { ...n }), i = r.headers;
    if (i == null)
      return r;
    const o = an.reconstructOriginalUrl(n), s = Yc(t, n);
    if (an.isCrossOriginRedirect(o, s)) {
      gt.enabled && gt(`Cross-origin redirect (${o.host} → ${s.host}): stripping sensitive headers`);
      for (const a of Object.keys(i))
        Vc.has(ts(a)) && delete i[a];
    }
    return r;
  }
  static reconstructOriginalUrl(t) {
    const n = t.protocol || "https:";
    if (!t.hostname)
      throw new Error("Missing hostname in request options");
    const r = t.hostname, i = t.port ? `:${t.port}` : "", o = t.path || "/";
    return new Oo.URL(`${n}//${r}${i}${o}`);
  }
  static isCrossOriginRedirect(t, n) {
    if (t.hostname.toLowerCase() !== n.hostname.toLowerCase())
      return !0;
    if (t.protocol === "http:" && // This can be replaced with `!originalUrl.port`, but for the sake of clarity.
    ["80", ""].includes(t.port) && n.protocol === "https:" && // This can be replaced with `!redirectUrl.port`, but for the sake of clarity.
    ["443", ""].includes(n.port))
      return !1;
    if (t.protocol !== n.protocol)
      return !0;
    const r = t.port, i = n.port;
    return r !== i;
  }
  static async retryOnServerError(t, n = 3) {
    for (let r = 0; ; r++)
      try {
        return await t();
      } catch (i) {
        if (r < n && (i instanceof ns && i.isServerError() || i.code === "EPIPE")) {
          await new Promise((o) => setTimeout(o, 1e3 * (r + 1)));
          continue;
        }
        throw i;
      }
  }
}
pe.HttpExecutor = an;
function Yc(e, t) {
  try {
    return new Oo.URL(e);
  } catch {
    const n = t.hostname, r = t.protocol || "https:", i = t.port ? `:${t.port}` : "", o = `${r}//${n}${i}`;
    return new Oo.URL(e, o);
  }
}
function zc(e, t) {
  const n = Xr(t), r = Yc(e, t);
  return rs(r, n), n;
}
function rs(e, t) {
  t.protocol = e.protocol, t.hostname = e.hostname, e.port ? t.port = e.port : t.port && delete t.port, t.path = e.pathname + e.search;
}
class Do extends vm.Transform {
  // noinspection JSUnusedGlobalSymbols
  get actual() {
    return this._actual;
  }
  constructor(t, n = "sha512", r = "base64") {
    super(), this.expected = t, this.algorithm = n, this.encoding = r, this._actual = null, this.isValidateOnEnd = !0, this.digester = (0, Gc.createHash)(n);
  }
  // noinspection JSUnusedGlobalSymbols
  _transform(t, n, r) {
    this.digester.update(t), r(null, t);
  }
  // noinspection JSUnusedGlobalSymbols
  _flush(t) {
    if (this._actual = this.digester.digest(this.encoding), this.isValidateOnEnd)
      try {
        this.validate();
      } catch (n) {
        t(n);
        return;
      }
    t(null);
  }
  validate() {
    if (this._actual == null)
      throw (0, va.newError)("Not finished yet", "ERR_STREAM_NOT_FINISHED");
    if (this._actual !== this.expected)
      throw (0, va.newError)(`${this.algorithm} checksum mismatch, expected ${this.expected}, got ${this._actual}`, "ERR_CHECKSUM_MISMATCH");
    return null;
  }
}
pe.DigestTransform = Do;
function Om(e, t, n) {
  return e != null && t != null && e !== t ? (n(new Error(`checksum mismatch: expected ${t} but got ${e} (X-Checksum-Sha2 header)`)), !1) : !0;
}
function mn(e, t) {
  const n = e.headers[t];
  return n == null ? null : Array.isArray(n) ? n.length === 0 ? null : n[n.length - 1] : n;
}
function Im(e, t) {
  if (!Om(mn(t, "X-Checksum-Sha2"), e.options.sha2, e.callback))
    return;
  const n = [];
  if (e.options.onProgress != null) {
    const s = mn(t, "content-length");
    s != null && n.push(new Am.ProgressCallbackTransform(parseInt(s, 10), e.options.cancellationToken, e.options.onProgress));
  }
  const r = e.options.sha512;
  r != null ? n.push(new Do(r, "sha512", r.length === 128 && !r.includes("+") && !r.includes("Z") && !r.includes("=") ? "hex" : "base64")) : e.options.sha2 != null && n.push(new Do(e.options.sha2, "sha256", "hex"));
  const i = (0, _m.createWriteStream)(e.destination);
  n.push(i);
  let o = t;
  for (const s of n)
    s.on("error", (a) => {
      i.close(), e.options.cancellationToken.cancelled || e.callback(a);
    }), o = o.pipe(s);
  i.on("finish", () => {
    i.close(e.callback);
  });
}
function Xr(e, t, n) {
  n != null && (e.method = n), e.headers = { ...e.headers };
  const r = e.headers;
  return t != null && (r.authorization = t.startsWith("Basic") || t.startsWith("Bearer") ? t : `token ${t}`), r["User-Agent"] == null && (r["User-Agent"] = "electron-builder"), (n == null || n === "GET" || r["Cache-Control"] == null) && (r["Cache-Control"] = "no-cache"), e.protocol == null && process.versions.electron != null && (e.protocol = "https:"), e;
}
function Xc(e) {
  const t = ts(e);
  return Wc.some((n) => t.includes(n)) || Sm.some((n) => t.endsWith(n));
}
function Kc(e) {
  return `${(0, Gc.createHash)("sha256").update(e).digest("hex")} (sha256 hash)`;
}
function ln(e, t) {
  return JSON.stringify(e, (n, r) => Xc(n) || t != null && t.has(n) ? typeof r == "string" ? Kc(r) : "<stripped sensitive data>" : r, 2);
}
var fi = {};
Object.defineProperty(fi, "__esModule", { value: !0 });
fi.MemoLazy = void 0;
class Dm {
  constructor(t, n) {
    this.selector = t, this.creator = n, this.selected = void 0, this._value = void 0;
  }
  get hasValue() {
    return this._value !== void 0;
  }
  get value() {
    const t = this.selector();
    if (this._value !== void 0 && Jc(this.selected, t))
      return this._value;
    this.selected = t;
    const n = this.creator(t);
    return this.value = n, n;
  }
  set value(t) {
    this._value = t;
  }
}
fi.MemoLazy = Dm;
function Jc(e, t) {
  if (typeof e == "object" && e !== null && (typeof t == "object" && t !== null)) {
    const i = Object.keys(e), o = Object.keys(t);
    return i.length === o.length && i.every((s) => Jc(e[s], t[s]));
  }
  return e === t;
}
var ar = {};
Object.defineProperty(ar, "__esModule", { value: !0 });
ar.githubUrl = Pm;
ar.githubTagPrefix = Nm;
ar.getS3LikeProviderBaseUrl = Fm;
function Pm(e, t = "github.com") {
  return `${e.protocol || "https"}://${e.host || t}`;
}
function Nm(e) {
  var t;
  return e.tagNamePrefix ? e.tagNamePrefix : !((t = e.vPrefixedTagName) !== null && t !== void 0) || t ? "v" : "";
}
function Fm(e) {
  const t = e.provider;
  if (t === "s3")
    return xm(e);
  if (t === "spaces")
    return Lm(e);
  throw new Error(`Not supported provider: ${t}`);
}
function xm(e) {
  let t;
  if (e.accelerate == !0)
    t = `https://${e.bucket}.s3-accelerate.amazonaws.com`;
  else if (e.endpoint != null)
    t = `${e.endpoint}/${e.bucket}`;
  else if (e.bucket.includes(".")) {
    if (e.region == null)
      throw new Error(`Bucket name "${e.bucket}" includes a dot, but S3 region is missing`);
    e.region === "us-east-1" ? t = `https://s3.amazonaws.com/${e.bucket}` : t = `https://s3-${e.region}.amazonaws.com/${e.bucket}`;
  } else e.region === "cn-north-1" ? t = `https://${e.bucket}.s3.${e.region}.amazonaws.com.cn` : t = `https://${e.bucket}.s3.amazonaws.com`;
  return Qc(t, e.path);
}
function Qc(e, t) {
  return t != null && t.length > 0 && (t.startsWith("/") || (e += "/"), e += t), e;
}
function Lm(e) {
  if (e.name == null)
    throw new Error("name is missing");
  if (e.region == null)
    throw new Error("region is missing");
  return Qc(`https://${e.name}.${e.region}.digitaloceanspaces.com`, e.path);
}
var is = {};
Object.defineProperty(is, "__esModule", { value: !0 });
is.retry = Zc;
const Um = St;
async function Zc(e, t) {
  var n;
  const { retries: r, interval: i, backoff: o = 0, attempt: s = 0, shouldRetry: a, cancellationToken: c = new Um.CancellationToken() } = t;
  try {
    return await e();
  } catch (h) {
    if (await Promise.resolve((n = a == null ? void 0 : a(h)) !== null && n !== void 0 ? n : !0) && r > 0 && !c.cancelled)
      return await new Promise((l) => setTimeout(l, i + o * s)), await Zc(e, { ...t, retries: r - 1, attempt: s + 1 });
    throw h;
  }
}
var os = {};
Object.defineProperty(os, "__esModule", { value: !0 });
os.parseDn = km;
function km(e) {
  let t = !1, n = null, r = "", i = 0;
  e = e.trim();
  const o = /* @__PURE__ */ new Map();
  for (let s = 0; s <= e.length; s++) {
    if (s === e.length) {
      n !== null && o.set(n, r);
      break;
    }
    const a = e[s];
    if (t) {
      if (a === '"') {
        t = !1;
        continue;
      }
    } else {
      if (a === '"') {
        t = !0;
        continue;
      }
      if (a === "\\") {
        s++;
        const c = parseInt(e.slice(s, s + 2), 16);
        Number.isNaN(c) ? r += e[s] : (s++, r += String.fromCharCode(c));
        continue;
      }
      if (n === null && a === "=") {
        n = r, r = "";
        continue;
      }
      if (a === "," || a === ";" || a === "+") {
        n !== null && o.set(n, r), n = null, r = "";
        continue;
      }
    }
    if (a === " " && !t) {
      if (r.length === 0)
        continue;
      if (s > i) {
        let c = s;
        for (; e[c] === " "; )
          c++;
        i = c;
      }
      if (i >= e.length || e[i] === "," || e[i] === ";" || n === null && e[i] === "=" || n !== null && e[i] === "+") {
        s = i - 1;
        continue;
      }
    }
    r += a;
  }
  return o;
}
var wn = {};
Object.defineProperty(wn, "__esModule", { value: !0 });
wn.nil = wn.UUID = void 0;
const eu = ir, tu = Tn, Mm = "options.name must be either a string or a Buffer", Ta = (0, eu.randomBytes)(16);
Ta[0] = Ta[0] | 1;
const Vr = {}, z = [];
for (let e = 0; e < 256; e++) {
  const t = (e + 256).toString(16).substr(1);
  Vr[t] = e, z[e] = t;
}
class qt {
  constructor(t) {
    this.ascii = null, this.binary = null;
    const n = qt.check(t);
    if (!n)
      throw new Error("not a UUID");
    this.version = n.version, n.format === "ascii" ? this.ascii = t : this.binary = t;
  }
  static v5(t, n) {
    return Bm(t, "sha1", 80, n);
  }
  toString() {
    return this.ascii == null && (this.ascii = jm(this.binary)), this.ascii;
  }
  inspect() {
    return `UUID v${this.version} ${this.toString()}`;
  }
  static check(t, n = 0) {
    if (typeof t == "string")
      return t = t.toLowerCase(), /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-([a-f0-9]{12})$/.test(t) ? t === "00000000-0000-0000-0000-000000000000" ? { version: void 0, variant: "nil", format: "ascii" } : {
        version: (Vr[t[14] + t[15]] & 240) >> 4,
        variant: Aa((Vr[t[19] + t[20]] & 224) >> 5),
        format: "ascii"
      } : !1;
    if (Buffer.isBuffer(t)) {
      if (t.length < n + 16)
        return !1;
      let r = 0;
      for (; r < 16 && t[n + r] === 0; r++)
        ;
      return r === 16 ? { version: void 0, variant: "nil", format: "binary" } : {
        version: (t[n + 6] & 240) >> 4,
        variant: Aa((t[n + 8] & 224) >> 5),
        format: "binary"
      };
    }
    throw (0, tu.newError)("Unknown type of uuid", "ERR_UNKNOWN_UUID_TYPE");
  }
  // read stringified uuid into a Buffer
  static parse(t) {
    const n = Buffer.allocUnsafe(16);
    let r = 0;
    for (let i = 0; i < 16; i++)
      n[i] = Vr[t[r++] + t[r++]], (i === 3 || i === 5 || i === 7 || i === 9) && (r += 1);
    return n;
  }
}
wn.UUID = qt;
qt.OID = qt.parse("6ba7b812-9dad-11d1-80b4-00c04fd430c8");
function Aa(e) {
  switch (e) {
    case 0:
    case 1:
    case 3:
      return "ncs";
    case 4:
    case 5:
      return "rfc4122";
    case 6:
      return "microsoft";
    default:
      return "future";
  }
}
var jn;
(function(e) {
  e[e.ASCII = 0] = "ASCII", e[e.BINARY = 1] = "BINARY", e[e.OBJECT = 2] = "OBJECT";
})(jn || (jn = {}));
function Bm(e, t, n, r, i = jn.ASCII) {
  const o = (0, eu.createHash)(t);
  if (typeof e != "string" && !Buffer.isBuffer(e))
    throw (0, tu.newError)(Mm, "ERR_INVALID_UUID_NAME");
  o.update(r), o.update(e);
  const a = o.digest();
  let c;
  switch (i) {
    case jn.BINARY:
      a[6] = a[6] & 15 | n, a[8] = a[8] & 63 | 128, c = a;
      break;
    case jn.OBJECT:
      a[6] = a[6] & 15 | n, a[8] = a[8] & 63 | 128, c = new qt(a);
      break;
    default:
      c = z[a[0]] + z[a[1]] + z[a[2]] + z[a[3]] + "-" + z[a[4]] + z[a[5]] + "-" + z[a[6] & 15 | n] + z[a[7]] + "-" + z[a[8] & 63 | 128] + z[a[9]] + "-" + z[a[10]] + z[a[11]] + z[a[12]] + z[a[13]] + z[a[14]] + z[a[15]];
      break;
  }
  return c;
}
function jm(e) {
  return z[e[0]] + z[e[1]] + z[e[2]] + z[e[3]] + "-" + z[e[4]] + z[e[5]] + "-" + z[e[6]] + z[e[7]] + "-" + z[e[8]] + z[e[9]] + "-" + z[e[10]] + z[e[11]] + z[e[12]] + z[e[13]] + z[e[14]] + z[e[15]];
}
wn.nil = new qt("00000000-0000-0000-0000-000000000000");
var lr = {}, nu = {};
(function(e) {
  (function(t) {
    t.parser = function(d, u) {
      return new r(d, u);
    }, t.SAXParser = r, t.SAXStream = f, t.createStream = h, t.MAX_BUFFER_LENGTH = 64 * 1024;
    var n = [
      "comment",
      "sgmlDecl",
      "textNode",
      "tagName",
      "doctype",
      "procInstName",
      "procInstBody",
      "entity",
      "attribName",
      "attribValue",
      "cdata",
      "script"
    ];
    t.EVENTS = [
      "text",
      "processinginstruction",
      "sgmldeclaration",
      "doctype",
      "comment",
      "opentagstart",
      "attribute",
      "opentag",
      "closetag",
      "opencdata",
      "cdata",
      "closecdata",
      "error",
      "end",
      "ready",
      "script",
      "opennamespace",
      "closenamespace"
    ];
    function r(d, u) {
      if (!(this instanceof r))
        return new r(d, u);
      var S = this;
      o(S), S.q = S.c = "", S.bufferCheckPosition = t.MAX_BUFFER_LENGTH, S.encoding = null, S.opt = u || {}, S.opt.lowercase = S.opt.lowercase || S.opt.lowercasetags, S.looseCase = S.opt.lowercase ? "toLowerCase" : "toUpperCase", S.opt.maxEntityCount = S.opt.maxEntityCount || 512, S.opt.maxEntityDepth = S.opt.maxEntityDepth || 4, S.entityCount = S.entityDepth = 0, S.tags = [], S.closed = S.closedRoot = S.sawRoot = !1, S.tag = S.error = null, S.strict = !!d, S.noscript = !!(d || S.opt.noscript), S.state = y.BEGIN, S.strictEntities = S.opt.strictEntities, S.ENTITIES = S.strictEntities ? Object.create(t.XML_ENTITIES) : Object.create(t.ENTITIES), S.attribList = [], S.opt.xmlns && (S.ns = Object.create(T)), S.opt.unquotedAttributeValues === void 0 && (S.opt.unquotedAttributeValues = !d), S.trackPosition = S.opt.position !== !1, S.trackPosition && (S.position = S.line = S.column = 0), W(S, "onready");
    }
    Object.create || (Object.create = function(d) {
      function u() {
      }
      u.prototype = d;
      var S = new u();
      return S;
    }), Object.keys || (Object.keys = function(d) {
      var u = [];
      for (var S in d) d.hasOwnProperty(S) && u.push(S);
      return u;
    });
    function i(d) {
      for (var u = Math.max(t.MAX_BUFFER_LENGTH, 10), S = 0, _ = 0, J = n.length; _ < J; _++) {
        var ie = d[n[_]].length;
        if (ie > u)
          switch (n[_]) {
            case "textNode":
              F(d);
              break;
            case "cdata":
              $(d, "oncdata", d.cdata), d.cdata = "";
              break;
            case "script":
              $(d, "onscript", d.script), d.script = "";
              break;
            default:
              M(d, "Max buffer length exceeded: " + n[_]);
          }
        S = Math.max(S, ie);
      }
      var le = t.MAX_BUFFER_LENGTH - S;
      d.bufferCheckPosition = le + d.position;
    }
    function o(d) {
      for (var u = 0, S = n.length; u < S; u++)
        d[n[u]] = "";
    }
    function s(d) {
      F(d), d.cdata !== "" && ($(d, "oncdata", d.cdata), d.cdata = ""), d.script !== "" && ($(d, "onscript", d.script), d.script = "");
    }
    r.prototype = {
      end: function() {
        Y(this);
      },
      write: Rn,
      resume: function() {
        return this.error = null, this;
      },
      close: function() {
        return this.write(null);
      },
      flush: function() {
        s(this);
      }
    };
    var a;
    try {
      a = require("stream").Stream;
    } catch {
      a = function() {
      };
    }
    a || (a = function() {
    });
    var c = t.EVENTS.filter(function(d) {
      return d !== "error" && d !== "end";
    });
    function h(d, u) {
      return new f(d, u);
    }
    function l(d, u) {
      if (d.length >= 2) {
        if (d[0] === 255 && d[1] === 254)
          return "utf-16le";
        if (d[0] === 254 && d[1] === 255)
          return "utf-16be";
      }
      return d.length >= 3 && d[0] === 239 && d[1] === 187 && d[2] === 191 ? "utf8" : d.length >= 4 ? d[0] === 60 && d[1] === 0 && d[2] === 63 && d[3] === 0 ? "utf-16le" : d[0] === 0 && d[1] === 60 && d[2] === 0 && d[3] === 63 ? "utf-16be" : "utf8" : u ? "utf8" : null;
    }
    function f(d, u) {
      if (!(this instanceof f))
        return new f(d, u);
      a.apply(this), this._parser = new r(d, u), this.writable = !0, this.readable = !0;
      var S = this;
      this._parser.onend = function() {
        S.emit("end");
      }, this._parser.onerror = function(_) {
        S.emit("error", _), S._parser.error = null;
      }, this._decoder = null, this._decoderBuffer = null, c.forEach(function(_) {
        Object.defineProperty(S, "on" + _, {
          get: function() {
            return S._parser["on" + _];
          },
          set: function(J) {
            if (!J)
              return S.removeAllListeners(_), S._parser["on" + _] = J, J;
            S.on(_, J);
          },
          enumerable: !0,
          configurable: !1
        });
      });
    }
    f.prototype = Object.create(a.prototype, {
      constructor: {
        value: f
      }
    }), f.prototype._decodeBuffer = function(d, u) {
      if (this._decoderBuffer && (d = Buffer.concat([this._decoderBuffer, d]), this._decoderBuffer = null), !this._decoder) {
        var S = l(d, u);
        if (!S)
          return this._decoderBuffer = d, "";
        this._parser.encoding = S, this._decoder = new TextDecoder(S);
      }
      return this._decoder.decode(d, { stream: !u });
    }, f.prototype.write = function(d) {
      if (typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(d))
        d = this._decodeBuffer(d, !1);
      else if (this._decoderBuffer) {
        var u = this._decodeBuffer(Buffer.alloc(0), !0);
        u && (this._parser.write(u), this.emit("data", u));
      }
      return this._parser.write(d.toString()), this.emit("data", d), !0;
    }, f.prototype.end = function(d) {
      if (d && d.length && this.write(d), this._decoderBuffer) {
        var u = this._decodeBuffer(Buffer.alloc(0), !0);
        u && (this._parser.write(u), this.emit("data", u));
      } else if (this._decoder) {
        var S = this._decoder.decode();
        S && (this._parser.write(S), this.emit("data", S));
      }
      return this._parser.end(), !0;
    }, f.prototype.on = function(d, u) {
      var S = this;
      return !S._parser["on" + d] && c.indexOf(d) !== -1 && (S._parser["on" + d] = function() {
        var _ = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
        _.splice(0, 0, d), S.emit.apply(S, _);
      }), a.prototype.on.call(S, d, u);
    };
    var p = /^\[CDATA\[$/i, m = /^DOCTYPE$/i, w = "http://www.w3.org/XML/1998/namespace", E = "http://www.w3.org/2000/xmlns/", T = { xml: w, xmlns: E }, A = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, b = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, I = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, N = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
    function j(d) {
      return d === " " || d === `
` || d === "\r" || d === "	";
    }
    function V(d) {
      return d === '"' || d === "'";
    }
    function X(d) {
      return d === ">" || j(d);
    }
    function K(d, u) {
      return d.test(u);
    }
    function L(d, u) {
      return !K(d, u);
    }
    var y = 0;
    t.STATE = {
      BEGIN: y++,
      // leading byte order mark or whitespace
      BEGIN_WHITESPACE: y++,
      // leading whitespace
      TEXT: y++,
      // general stuff
      TEXT_ENTITY: y++,
      // &amp and such.
      OPEN_WAKA: y++,
      // <
      SGML_DECL: y++,
      // <!BLARG
      SGML_DECL_QUOTED: y++,
      // <!BLARG foo "bar
      DOCTYPE: y++,
      // <!DOCTYPE
      DOCTYPE_QUOTED: y++,
      // <!DOCTYPE "//blah
      DOCTYPE_DTD: y++,
      // <!DOCTYPE "//blah" [ ...
      DOCTYPE_DTD_QUOTED: y++,
      // <!DOCTYPE "//blah" [ "foo
      COMMENT_STARTING: y++,
      // <!-
      COMMENT: y++,
      // <!--
      COMMENT_ENDING: y++,
      // <!-- blah -
      COMMENT_ENDED: y++,
      // <!-- blah --
      CDATA: y++,
      // <![CDATA[ something
      CDATA_ENDING: y++,
      // ]
      CDATA_ENDING_2: y++,
      // ]]
      PROC_INST: y++,
      // <?hi
      PROC_INST_BODY: y++,
      // <?hi there
      PROC_INST_ENDING: y++,
      // <?hi "there" ?
      OPEN_TAG: y++,
      // <strong
      OPEN_TAG_SLASH: y++,
      // <strong /
      ATTRIB: y++,
      // <a
      ATTRIB_NAME: y++,
      // <a foo
      ATTRIB_NAME_SAW_WHITE: y++,
      // <a foo _
      ATTRIB_VALUE: y++,
      // <a foo=
      ATTRIB_VALUE_QUOTED: y++,
      // <a foo="bar
      ATTRIB_VALUE_CLOSED: y++,
      // <a foo="bar"
      ATTRIB_VALUE_UNQUOTED: y++,
      // <a foo=bar
      ATTRIB_VALUE_ENTITY_Q: y++,
      // <foo bar="&quot;"
      ATTRIB_VALUE_ENTITY_U: y++,
      // <foo bar=&quot
      CLOSE_TAG: y++,
      // </a
      CLOSE_TAG_SAW_WHITE: y++,
      // </a   >
      SCRIPT: y++,
      // <script> ...
      SCRIPT_ENDING: y++
      // <script> ... <
    }, t.XML_ENTITIES = Object.assign(/* @__PURE__ */ Object.create(null), {
      amp: "&",
      gt: ">",
      lt: "<",
      quot: '"',
      apos: "'"
    }), t.ENTITIES = Object.assign(/* @__PURE__ */ Object.create(null), {
      amp: "&",
      gt: ">",
      lt: "<",
      quot: '"',
      apos: "'",
      AElig: 198,
      Aacute: 193,
      Acirc: 194,
      Agrave: 192,
      Aring: 197,
      Atilde: 195,
      Auml: 196,
      Ccedil: 199,
      ETH: 208,
      Eacute: 201,
      Ecirc: 202,
      Egrave: 200,
      Euml: 203,
      Iacute: 205,
      Icirc: 206,
      Igrave: 204,
      Iuml: 207,
      Ntilde: 209,
      Oacute: 211,
      Ocirc: 212,
      Ograve: 210,
      Oslash: 216,
      Otilde: 213,
      Ouml: 214,
      THORN: 222,
      Uacute: 218,
      Ucirc: 219,
      Ugrave: 217,
      Uuml: 220,
      Yacute: 221,
      aacute: 225,
      acirc: 226,
      aelig: 230,
      agrave: 224,
      aring: 229,
      atilde: 227,
      auml: 228,
      ccedil: 231,
      eacute: 233,
      ecirc: 234,
      egrave: 232,
      eth: 240,
      euml: 235,
      iacute: 237,
      icirc: 238,
      igrave: 236,
      iuml: 239,
      ntilde: 241,
      oacute: 243,
      ocirc: 244,
      ograve: 242,
      oslash: 248,
      otilde: 245,
      ouml: 246,
      szlig: 223,
      thorn: 254,
      uacute: 250,
      ucirc: 251,
      ugrave: 249,
      uuml: 252,
      yacute: 253,
      yuml: 255,
      copy: 169,
      reg: 174,
      nbsp: 160,
      iexcl: 161,
      cent: 162,
      pound: 163,
      curren: 164,
      yen: 165,
      brvbar: 166,
      sect: 167,
      uml: 168,
      ordf: 170,
      laquo: 171,
      not: 172,
      shy: 173,
      macr: 175,
      deg: 176,
      plusmn: 177,
      sup1: 185,
      sup2: 178,
      sup3: 179,
      acute: 180,
      micro: 181,
      para: 182,
      middot: 183,
      cedil: 184,
      ordm: 186,
      raquo: 187,
      frac14: 188,
      frac12: 189,
      frac34: 190,
      iquest: 191,
      times: 215,
      divide: 247,
      OElig: 338,
      oelig: 339,
      Scaron: 352,
      scaron: 353,
      Yuml: 376,
      fnof: 402,
      circ: 710,
      tilde: 732,
      Alpha: 913,
      Beta: 914,
      Gamma: 915,
      Delta: 916,
      Epsilon: 917,
      Zeta: 918,
      Eta: 919,
      Theta: 920,
      Iota: 921,
      Kappa: 922,
      Lambda: 923,
      Mu: 924,
      Nu: 925,
      Xi: 926,
      Omicron: 927,
      Pi: 928,
      Rho: 929,
      Sigma: 931,
      Tau: 932,
      Upsilon: 933,
      Phi: 934,
      Chi: 935,
      Psi: 936,
      Omega: 937,
      alpha: 945,
      beta: 946,
      gamma: 947,
      delta: 948,
      epsilon: 949,
      zeta: 950,
      eta: 951,
      theta: 952,
      iota: 953,
      kappa: 954,
      lambda: 955,
      mu: 956,
      nu: 957,
      xi: 958,
      omicron: 959,
      pi: 960,
      rho: 961,
      sigmaf: 962,
      sigma: 963,
      tau: 964,
      upsilon: 965,
      phi: 966,
      chi: 967,
      psi: 968,
      omega: 969,
      thetasym: 977,
      upsih: 978,
      piv: 982,
      ensp: 8194,
      emsp: 8195,
      thinsp: 8201,
      zwnj: 8204,
      zwj: 8205,
      lrm: 8206,
      rlm: 8207,
      ndash: 8211,
      mdash: 8212,
      lsquo: 8216,
      rsquo: 8217,
      sbquo: 8218,
      ldquo: 8220,
      rdquo: 8221,
      bdquo: 8222,
      dagger: 8224,
      Dagger: 8225,
      bull: 8226,
      hellip: 8230,
      permil: 8240,
      prime: 8242,
      Prime: 8243,
      lsaquo: 8249,
      rsaquo: 8250,
      oline: 8254,
      frasl: 8260,
      euro: 8364,
      image: 8465,
      weierp: 8472,
      real: 8476,
      trade: 8482,
      alefsym: 8501,
      larr: 8592,
      uarr: 8593,
      rarr: 8594,
      darr: 8595,
      harr: 8596,
      crarr: 8629,
      lArr: 8656,
      uArr: 8657,
      rArr: 8658,
      dArr: 8659,
      hArr: 8660,
      forall: 8704,
      part: 8706,
      exist: 8707,
      empty: 8709,
      nabla: 8711,
      isin: 8712,
      notin: 8713,
      ni: 8715,
      prod: 8719,
      sum: 8721,
      minus: 8722,
      lowast: 8727,
      radic: 8730,
      prop: 8733,
      infin: 8734,
      ang: 8736,
      and: 8743,
      or: 8744,
      cap: 8745,
      cup: 8746,
      int: 8747,
      there4: 8756,
      sim: 8764,
      cong: 8773,
      asymp: 8776,
      ne: 8800,
      equiv: 8801,
      le: 8804,
      ge: 8805,
      sub: 8834,
      sup: 8835,
      nsub: 8836,
      sube: 8838,
      supe: 8839,
      oplus: 8853,
      otimes: 8855,
      perp: 8869,
      sdot: 8901,
      lceil: 8968,
      rceil: 8969,
      lfloor: 8970,
      rfloor: 8971,
      lang: 9001,
      rang: 9002,
      loz: 9674,
      spades: 9824,
      clubs: 9827,
      hearts: 9829,
      diams: 9830
    }), Object.keys(t.ENTITIES).forEach(function(d) {
      var u = t.ENTITIES[d], S = typeof u == "number" ? String.fromCharCode(u) : u;
      t.ENTITIES[d] = S;
    });
    for (var H in t.STATE)
      t.STATE[t.STATE[H]] = H;
    y = t.STATE;
    function W(d, u, S) {
      d[u] && d[u](S);
    }
    function re(d) {
      var u = d && d.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
      return u ? u[2] : null;
    }
    function O(d) {
      return d ? d.toLowerCase().replace(/[^a-z0-9]/g, "") : null;
    }
    function R(d, u) {
      const S = O(d), _ = O(u);
      return !S || !_ ? !0 : _ === "utf16" ? S === "utf16le" || S === "utf16be" : S === _;
    }
    function P(d, u) {
      if (!(!d.strict || !d.encoding || !u || u.name !== "xml")) {
        var S = re(u.body);
        S && !R(d.encoding, S) && x(
          d,
          "XML declaration encoding " + S + " does not match detected stream encoding " + d.encoding.toUpperCase()
        );
      }
    }
    function $(d, u, S) {
      d.textNode && F(d), W(d, u, S);
    }
    function F(d) {
      d.textNode = D(d.opt, d.textNode), d.textNode && W(d, "ontext", d.textNode), d.textNode = "";
    }
    function D(d, u) {
      return d.trim && (u = u.trim()), d.normalize && (u = u.replace(/\s+/g, " ")), u;
    }
    function M(d, u) {
      return F(d), d.trackPosition && (u += `
Line: ` + d.line + `
Column: ` + d.column + `
Char: ` + d.c), u = new Error(u), d.error = u, W(d, "onerror", u), d;
    }
    function Y(d) {
      return d.sawRoot && !d.closedRoot && x(d, "Unclosed root tag"), d.state !== y.BEGIN && d.state !== y.BEGIN_WHITESPACE && d.state !== y.TEXT && M(d, "Unexpected end"), F(d), d.c = "", d.closed = !0, W(d, "onend"), r.call(d, d.strict, d.opt), d;
    }
    function x(d, u) {
      if (typeof d != "object" || !(d instanceof r))
        throw new Error("bad call to strictFail");
      d.strict && M(d, u);
    }
    function Q(d) {
      d.strict || (d.tagName = d.tagName[d.looseCase]());
      var u = d.tags[d.tags.length - 1] || d, S = d.tag = { name: d.tagName, attributes: {} };
      d.opt.xmlns && (S.ns = u.ns), d.attribList.length = 0, $(d, "onopentagstart", S);
    }
    function de(d, u) {
      var S = d.indexOf(":"), _ = S < 0 ? ["", d] : d.split(":"), J = _[0], ie = _[1];
      return u && d === "xmlns" && (J = "xmlns", ie = ""), { prefix: J, local: ie };
    }
    function B(d) {
      if (d.strict || (d.attribName = d.attribName[d.looseCase]()), d.attribList.indexOf(d.attribName) !== -1 || d.tag.attributes.hasOwnProperty(d.attribName)) {
        d.attribName = d.attribValue = "";
        return;
      }
      if (d.opt.xmlns) {
        var u = de(d.attribName, !0), S = u.prefix, _ = u.local;
        if (S === "xmlns")
          if (_ === "xml" && d.attribValue !== w)
            x(
              d,
              "xml: prefix must be bound to " + w + `
Actual: ` + d.attribValue
            );
          else if (_ === "xmlns" && d.attribValue !== E)
            x(
              d,
              "xmlns: prefix must be bound to " + E + `
Actual: ` + d.attribValue
            );
          else {
            var J = d.tag, ie = d.tags[d.tags.length - 1] || d;
            J.ns === ie.ns && (J.ns = Object.create(ie.ns)), J.ns[_] = d.attribValue;
          }
        d.attribList.push([d.attribName, d.attribValue]);
      } else
        d.tag.attributes[d.attribName] = d.attribValue, $(d, "onattribute", {
          name: d.attribName,
          value: d.attribValue
        });
      d.attribName = d.attribValue = "";
    }
    function Te(d, u) {
      if (d.opt.xmlns) {
        var S = d.tag, _ = de(d.tagName);
        S.prefix = _.prefix, S.local = _.local, S.uri = S.ns[_.prefix] || "", S.prefix && !S.uri && (x(
          d,
          "Unbound namespace prefix: " + JSON.stringify(d.tagName)
        ), S.uri = _.prefix);
        var J = d.tags[d.tags.length - 1] || d;
        S.ns && J.ns !== S.ns && Object.keys(S.ns).forEach(function(Kt) {
          $(d, "onopennamespace", {
            prefix: Kt,
            uri: S.ns[Kt]
          });
        });
        for (var ie = 0, le = d.attribList.length; ie < le; ie++) {
          var Ae = d.attribList[ie], Se = Ae[0], We = Ae[1], he = de(Se, !0), Ye = he.prefix, Pi = he.local, Er = Ye === "" ? "" : S.ns[Ye] || "", ft = {
            name: Se,
            value: We,
            prefix: Ye,
            local: Pi,
            uri: Er
          };
          Ye && Ye !== "xmlns" && !Er && (x(
            d,
            "Unbound namespace prefix: " + JSON.stringify(Ye)
          ), ft.uri = Ye), d.tag.attributes[Se] = ft, $(d, "onattribute", ft);
        }
        d.attribList.length = 0;
      }
      d.tag.isSelfClosing = !!u, d.sawRoot = !0, d.tags.push(d.tag), $(d, "onopentag", d.tag), u || (!d.noscript && d.tagName.toLowerCase() === "script" ? d.state = y.SCRIPT : d.state = y.TEXT, d.tag = null, d.tagName = ""), d.attribName = d.attribValue = "", d.attribList.length = 0;
    }
    function Cn(d) {
      if (!d.tagName) {
        x(d, "Weird empty close tag."), d.textNode += "</>", d.state = y.TEXT;
        return;
      }
      if (d.script) {
        if (d.tagName !== "script") {
          d.script += "</" + d.tagName + ">", d.tagName = "", d.state = y.SCRIPT;
          return;
        }
        $(d, "onscript", d.script), d.script = "";
      }
      var u = d.tags.length, S = d.tagName;
      d.strict || (S = S[d.looseCase]());
      for (var _ = S; u--; ) {
        var J = d.tags[u];
        if (J.name !== _)
          x(d, "Unexpected close tag");
        else
          break;
      }
      if (u < 0) {
        x(d, "Unmatched closing tag: " + d.tagName), d.textNode += "</" + d.tagName + ">", d.state = y.TEXT;
        return;
      }
      d.tagName = S;
      for (var ie = d.tags.length; ie-- > u; ) {
        var le = d.tag = d.tags.pop();
        d.tagName = d.tag.name, $(d, "onclosetag", d.tagName);
        var Ae = {};
        for (var Se in le.ns)
          Ae[Se] = le.ns[Se];
        var We = d.tags[d.tags.length - 1] || d;
        d.opt.xmlns && le.ns !== We.ns && Object.keys(le.ns).forEach(function(he) {
          var Ye = le.ns[he];
          $(d, "onclosenamespace", { prefix: he, uri: Ye });
        });
      }
      u === 0 && (d.closedRoot = !0), d.tagName = d.attribValue = d.attribName = "", d.attribList.length = 0, d.state = y.TEXT;
    }
    function Ve(d) {
      var u = d.entity, S = u.toLowerCase(), _, J = "";
      return d.ENTITIES[u] ? d.ENTITIES[u] : d.ENTITIES[S] ? d.ENTITIES[S] : (u = S, u.charAt(0) === "#" && (u.charAt(1) === "x" ? (u = u.slice(2), _ = parseInt(u, 16), J = _.toString(16)) : (u = u.slice(1), _ = parseInt(u, 10), J = _.toString(10))), u = u.replace(/^0+/, ""), isNaN(_) || J.toLowerCase() !== u || _ < 0 || _ > 1114111 || !gr(_) ? (x(d, "Invalid character entity"), "&" + d.entity + ";") : String.fromCodePoint(_));
    }
    function gr(d) {
      return d === 9 || d === 10 || d === 13 || d >= 32 && d <= 55295 || d >= 57344 && d <= 65533 || d >= 65536 && d <= 1114111;
    }
    function $n(d, u) {
      u === "<" ? (d.state = y.OPEN_WAKA, d.startTagPosition = d.position) : j(u) || (x(d, "Non-whitespace before first tag."), d.textNode = u, d.state = y.TEXT);
    }
    function Xt(d, u) {
      var S = "";
      return u < d.length && (S = d.charAt(u)), S;
    }
    function Rn(d) {
      var u = this;
      if (this.error)
        throw this.error;
      if (u.closed)
        return M(
          u,
          "Cannot write after close. Assign an onready handler."
        );
      if (d === null)
        return Y(u);
      typeof d == "object" && (d = d.toString());
      for (var S = 0, _ = ""; _ = Xt(d, S++), u.c = _, !!_; )
        switch (u.trackPosition && (u.position++, _ === `
` ? (u.line++, u.column = 0) : u.column++), u.state) {
          case y.BEGIN:
            if (u.state = y.BEGIN_WHITESPACE, _ === "\uFEFF")
              continue;
            $n(u, _);
            continue;
          case y.BEGIN_WHITESPACE:
            $n(u, _);
            continue;
          case y.TEXT:
            if (u.sawRoot && !u.closedRoot) {
              for (var ie = S - 1; _ && _ !== "<" && _ !== "&"; )
                _ = Xt(d, S++), _ && u.trackPosition && (u.position++, _ === `
` ? (u.line++, u.column = 0) : u.column++);
              u.textNode += d.substring(ie, S - 1);
            }
            _ === "<" && !(u.sawRoot && u.closedRoot && !u.strict) ? (u.state = y.OPEN_WAKA, u.startTagPosition = u.position) : (!j(_) && (!u.sawRoot || u.closedRoot) && x(u, "Text data outside of root node."), _ === "&" ? u.state = y.TEXT_ENTITY : u.textNode += _);
            continue;
          case y.SCRIPT:
            _ === "<" ? u.state = y.SCRIPT_ENDING : u.script += _;
            continue;
          case y.SCRIPT_ENDING:
            _ === "/" ? u.state = y.CLOSE_TAG : (u.script += "<" + _, u.state = y.SCRIPT);
            continue;
          case y.OPEN_WAKA:
            if (_ === "!")
              u.state = y.SGML_DECL, u.sgmlDecl = "";
            else if (!j(_)) if (K(A, _))
              u.state = y.OPEN_TAG, u.tagName = _;
            else if (_ === "/")
              u.state = y.CLOSE_TAG, u.tagName = "";
            else if (_ === "?")
              u.state = y.PROC_INST, u.procInstName = u.procInstBody = "";
            else {
              if (x(u, "Unencoded <"), u.startTagPosition + 1 < u.position) {
                var J = u.position - u.startTagPosition;
                _ = new Array(J).join(" ") + _;
              }
              u.textNode += "<" + _, u.state = y.TEXT;
            }
            continue;
          case y.SGML_DECL:
            if (u.sgmlDecl + _ === "--") {
              u.state = y.COMMENT, u.comment = "", u.sgmlDecl = "";
              continue;
            }
            u.doctype && u.doctype !== !0 && u.sgmlDecl ? (u.state = y.DOCTYPE_DTD, u.doctype += "<!" + u.sgmlDecl + _, u.sgmlDecl = "") : p.test(u.sgmlDecl + _) ? ($(u, "onopencdata"), u.state = y.CDATA, u.sgmlDecl = "", u.cdata = "") : m.test(u.sgmlDecl + _) ? (u.state = y.DOCTYPE, (u.doctype || u.sawRoot) && x(
              u,
              "Inappropriately located doctype declaration"
            ), u.doctype = "", u.sgmlDecl = "") : _ === ">" ? ($(u, "onsgmldeclaration", u.sgmlDecl), u.sgmlDecl = "", u.state = y.TEXT) : (V(_) && (u.state = y.SGML_DECL_QUOTED), u.sgmlDecl += _);
            continue;
          case y.SGML_DECL_QUOTED:
            _ === u.q && (u.state = y.SGML_DECL, u.q = ""), u.sgmlDecl += _;
            continue;
          case y.DOCTYPE:
            _ === ">" ? (u.state = y.TEXT, $(u, "ondoctype", u.doctype), u.doctype = !0) : (u.doctype += _, _ === "[" ? u.state = y.DOCTYPE_DTD : V(_) && (u.state = y.DOCTYPE_QUOTED, u.q = _));
            continue;
          case y.DOCTYPE_QUOTED:
            u.doctype += _, _ === u.q && (u.q = "", u.state = y.DOCTYPE);
            continue;
          case y.DOCTYPE_DTD:
            _ === "]" ? (u.doctype += _, u.state = y.DOCTYPE) : _ === "<" ? (u.state = y.OPEN_WAKA, u.startTagPosition = u.position) : V(_) ? (u.doctype += _, u.state = y.DOCTYPE_DTD_QUOTED, u.q = _) : u.doctype += _;
            continue;
          case y.DOCTYPE_DTD_QUOTED:
            u.doctype += _, _ === u.q && (u.state = y.DOCTYPE_DTD, u.q = "");
            continue;
          case y.COMMENT:
            _ === "-" ? u.state = y.COMMENT_ENDING : u.comment += _;
            continue;
          case y.COMMENT_ENDING:
            _ === "-" ? (u.state = y.COMMENT_ENDED, u.comment = D(u.opt, u.comment), u.comment && $(u, "oncomment", u.comment), u.comment = "") : (u.comment += "-" + _, u.state = y.COMMENT);
            continue;
          case y.COMMENT_ENDED:
            _ !== ">" ? (x(u, "Malformed comment"), u.comment += "--" + _, u.state = y.COMMENT) : u.doctype && u.doctype !== !0 ? u.state = y.DOCTYPE_DTD : u.state = y.TEXT;
            continue;
          case y.CDATA:
            for (var ie = S - 1; _ && _ !== "]"; )
              _ = Xt(d, S++), _ && u.trackPosition && (u.position++, _ === `
` ? (u.line++, u.column = 0) : u.column++);
            u.cdata += d.substring(ie, S - 1), _ === "]" && (u.state = y.CDATA_ENDING);
            continue;
          case y.CDATA_ENDING:
            _ === "]" ? u.state = y.CDATA_ENDING_2 : (u.cdata += "]" + _, u.state = y.CDATA);
            continue;
          case y.CDATA_ENDING_2:
            _ === ">" ? (u.cdata && $(u, "oncdata", u.cdata), $(u, "onclosecdata"), u.cdata = "", u.state = y.TEXT) : _ === "]" ? u.cdata += "]" : (u.cdata += "]]" + _, u.state = y.CDATA);
            continue;
          case y.PROC_INST:
            _ === "?" ? u.state = y.PROC_INST_ENDING : j(_) ? u.state = y.PROC_INST_BODY : u.procInstName += _;
            continue;
          case y.PROC_INST_BODY:
            if (!u.procInstBody && j(_))
              continue;
            _ === "?" ? u.state = y.PROC_INST_ENDING : u.procInstBody += _;
            continue;
          case y.PROC_INST_ENDING:
            if (_ === ">") {
              const We = {
                name: u.procInstName,
                body: u.procInstBody
              };
              P(u, We), $(u, "onprocessinginstruction", We), u.procInstName = u.procInstBody = "", u.state = y.TEXT;
            } else
              u.procInstBody += "?" + _, u.state = y.PROC_INST_BODY;
            continue;
          case y.OPEN_TAG:
            K(b, _) ? u.tagName += _ : (Q(u), _ === ">" ? Te(u) : _ === "/" ? u.state = y.OPEN_TAG_SLASH : (j(_) || x(u, "Invalid character in tag name"), u.state = y.ATTRIB));
            continue;
          case y.OPEN_TAG_SLASH:
            _ === ">" ? (Te(u, !0), Cn(u)) : (x(
              u,
              "Forward-slash in opening tag not followed by >"
            ), u.state = y.ATTRIB);
            continue;
          case y.ATTRIB:
            if (j(_))
              continue;
            _ === ">" ? Te(u) : _ === "/" ? u.state = y.OPEN_TAG_SLASH : K(A, _) ? (u.attribName = _, u.attribValue = "", u.state = y.ATTRIB_NAME) : x(u, "Invalid attribute name");
            continue;
          case y.ATTRIB_NAME:
            _ === "=" ? u.state = y.ATTRIB_VALUE : _ === ">" ? (x(u, "Attribute without value"), u.attribValue = u.attribName, B(u), Te(u)) : j(_) ? u.state = y.ATTRIB_NAME_SAW_WHITE : K(b, _) ? u.attribName += _ : x(u, "Invalid attribute name");
            continue;
          case y.ATTRIB_NAME_SAW_WHITE:
            if (_ === "=")
              u.state = y.ATTRIB_VALUE;
            else {
              if (j(_))
                continue;
              x(u, "Attribute without value"), u.tag.attributes[u.attribName] = "", u.attribValue = "", $(u, "onattribute", {
                name: u.attribName,
                value: ""
              }), u.attribName = "", _ === ">" ? Te(u) : K(A, _) ? (u.attribName = _, u.state = y.ATTRIB_NAME) : (x(u, "Invalid attribute name"), u.state = y.ATTRIB);
            }
            continue;
          case y.ATTRIB_VALUE:
            if (j(_))
              continue;
            V(_) ? (u.q = _, u.state = y.ATTRIB_VALUE_QUOTED) : (u.opt.unquotedAttributeValues || M(u, "Unquoted attribute value"), u.state = y.ATTRIB_VALUE_UNQUOTED, u.attribValue = _);
            continue;
          case y.ATTRIB_VALUE_QUOTED:
            if (_ !== u.q) {
              _ === "&" ? u.state = y.ATTRIB_VALUE_ENTITY_Q : u.attribValue += _;
              continue;
            }
            B(u), u.q = "", u.state = y.ATTRIB_VALUE_CLOSED;
            continue;
          case y.ATTRIB_VALUE_CLOSED:
            j(_) ? u.state = y.ATTRIB : _ === ">" ? Te(u) : _ === "/" ? u.state = y.OPEN_TAG_SLASH : K(A, _) ? (x(u, "No whitespace between attributes"), u.attribName = _, u.attribValue = "", u.state = y.ATTRIB_NAME) : x(u, "Invalid attribute name");
            continue;
          case y.ATTRIB_VALUE_UNQUOTED:
            if (!X(_)) {
              _ === "&" ? u.state = y.ATTRIB_VALUE_ENTITY_U : u.attribValue += _;
              continue;
            }
            B(u), _ === ">" ? Te(u) : u.state = y.ATTRIB;
            continue;
          case y.CLOSE_TAG:
            if (u.tagName)
              _ === ">" ? Cn(u) : K(b, _) ? u.tagName += _ : u.script ? (u.script += "</" + u.tagName + _, u.tagName = "", u.state = y.SCRIPT) : (j(_) || x(u, "Invalid tagname in closing tag"), u.state = y.CLOSE_TAG_SAW_WHITE);
            else {
              if (j(_))
                continue;
              L(A, _) ? u.script ? (u.script += "</" + _, u.state = y.SCRIPT) : x(u, "Invalid tagname in closing tag.") : u.tagName = _;
            }
            continue;
          case y.CLOSE_TAG_SAW_WHITE:
            if (j(_))
              continue;
            _ === ">" ? Cn(u) : x(u, "Invalid characters in closing tag");
            continue;
          case y.TEXT_ENTITY:
          case y.ATTRIB_VALUE_ENTITY_Q:
          case y.ATTRIB_VALUE_ENTITY_U:
            var le, Ae;
            switch (u.state) {
              case y.TEXT_ENTITY:
                le = y.TEXT, Ae = "textNode";
                break;
              case y.ATTRIB_VALUE_ENTITY_Q:
                le = y.ATTRIB_VALUE_QUOTED, Ae = "attribValue";
                break;
              case y.ATTRIB_VALUE_ENTITY_U:
                le = y.ATTRIB_VALUE_UNQUOTED, Ae = "attribValue";
                break;
            }
            if (_ === ";") {
              var Se = Ve(u);
              u.opt.unparsedEntities && !Object.values(t.XML_ENTITIES).includes(Se) ? ((u.entityCount += 1) > u.opt.maxEntityCount && M(
                u,
                "Parsed entity count exceeds max entity count"
              ), (u.entityDepth += 1) > u.opt.maxEntityDepth && M(
                u,
                "Parsed entity depth exceeds max entity depth"
              ), u.entity = "", u.state = le, u.write(Se), u.entityDepth -= 1) : (u[Ae] += Se, u.entity = "", u.state = le);
            } else K(u.entity.length ? N : I, _) ? u.entity += _ : (x(u, "Invalid character in entity name"), u[Ae] += "&" + u.entity + _, u.entity = "", u.state = le);
            continue;
          default:
            throw new Error(u, "Unknown state: " + u.state);
        }
      return u.position >= u.bufferCheckPosition && i(u), u;
    }
    /*! http://mths.be/fromcodepoint v0.1.0 by @mathias */
    String.fromCodePoint || function() {
      var d = String.fromCharCode, u = Math.floor, S = function() {
        var _ = 16384, J = [], ie, le, Ae = -1, Se = arguments.length;
        if (!Se)
          return "";
        for (var We = ""; ++Ae < Se; ) {
          var he = Number(arguments[Ae]);
          if (!isFinite(he) || // `NaN`, `+Infinity`, or `-Infinity`
          he < 0 || // not a valid Unicode code point
          he > 1114111 || // not a valid Unicode code point
          u(he) !== he)
            throw RangeError("Invalid code point: " + he);
          he <= 65535 ? J.push(he) : (he -= 65536, ie = (he >> 10) + 55296, le = he % 1024 + 56320, J.push(ie, le)), (Ae + 1 === Se || J.length > _) && (We += d.apply(null, J), J.length = 0);
        }
        return We;
      };
      Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
        value: S,
        configurable: !0,
        writable: !0
      }) : String.fromCodePoint = S;
    }();
  })(e);
})(nu);
Object.defineProperty(lr, "__esModule", { value: !0 });
lr.XElement = void 0;
lr.parseXml = Vm;
const Hm = nu, Ir = Tn;
class ru {
  constructor(t) {
    if (this.name = t, this.value = "", this.attributes = null, this.isCData = !1, this.elements = null, !t)
      throw (0, Ir.newError)("Element name cannot be empty", "ERR_XML_ELEMENT_NAME_EMPTY");
    if (!Gm(t))
      throw (0, Ir.newError)(`Invalid element name: ${t}`, "ERR_XML_ELEMENT_INVALID_NAME");
  }
  attribute(t) {
    const n = this.attributes === null ? null : this.attributes[t];
    if (n == null)
      throw (0, Ir.newError)(`No attribute "${t}"`, "ERR_XML_MISSED_ATTRIBUTE");
    return n;
  }
  removeAttribute(t) {
    this.attributes !== null && delete this.attributes[t];
  }
  element(t, n = !1, r = null) {
    const i = this.elementOrNull(t, n);
    if (i === null)
      throw (0, Ir.newError)(r || `No element "${t}"`, "ERR_XML_MISSED_ELEMENT");
    return i;
  }
  elementOrNull(t, n = !1) {
    if (this.elements === null)
      return null;
    for (const r of this.elements)
      if (Sa(r, t, n))
        return r;
    return null;
  }
  getElements(t, n = !1) {
    return this.elements === null ? [] : this.elements.filter((r) => Sa(r, t, n));
  }
  elementValueOrEmpty(t, n = !1) {
    const r = this.elementOrNull(t, n);
    return r === null ? "" : r.value;
  }
}
lr.XElement = ru;
const qm = new RegExp(/^[A-Za-z_][:A-Za-z0-9_-]*$/i);
function Gm(e) {
  return qm.test(e);
}
function Sa(e, t, n) {
  const r = e.name;
  return r === t || n === !0 && r.length === t.length && r.toLowerCase() === t.toLowerCase();
}
function Vm(e) {
  let t = null;
  const n = Hm.parser(!0, {}), r = [];
  return n.onopentag = (i) => {
    const o = new ru(i.name);
    if (o.attributes = i.attributes, t === null)
      t = o;
    else {
      const s = r[r.length - 1];
      s.elements == null && (s.elements = []), s.elements.push(o);
    }
    r.push(o);
  }, n.onclosetag = () => {
    r.pop();
  }, n.ontext = (i) => {
    r.length > 0 && (r[r.length - 1].value = i);
  }, n.oncdata = (i) => {
    const o = r[r.length - 1];
    o.value = i, o.isCData = !0;
  }, n.onerror = (i) => {
    throw i;
  }, n.write(e), t;
}
var Yt = {};
Object.defineProperty(Yt, "__esModule", { value: !0 });
Yt.mapToObject = iu;
Yt.isValidKey = di;
Yt.asArray = Wm;
Yt.deepAssign = zm;
Yt.objectToArgs = Jm;
function iu(e) {
  const t = {};
  for (const [n, r] of e)
    di(n) && (r instanceof Map ? t[n] = iu(r) : t[n] = r);
  return t;
}
function di(e) {
  return ["__proto__", "prototype", "constructor"].includes(e) ? !1 : ["string", "number", "symbol", "boolean"].includes(typeof e) || e === null;
}
function Wm(e) {
  return e == null ? [] : Array.isArray(e) ? e : [e];
}
function ba(e) {
  if (Array.isArray(e))
    return !1;
  const t = typeof e;
  return t === "object" || t === "function";
}
function Ym(e, t, n) {
  const r = t[n];
  if (r === void 0)
    return;
  const i = e[n];
  i == null || r == null || !ba(i) || !ba(r) ? Array.isArray(i) && Array.isArray(r) ? e[n] = Array.from(new Set(i.concat(r))) : e[n] = r : e[n] = ou(i, r);
}
function ou(e, t) {
  if (e !== t)
    for (const n of Object.getOwnPropertyNames(t))
      di(n) && Ym(e, t, n);
  return e;
}
function zm(e, ...t) {
  for (const n of t)
    n != null && ou(e, n);
  return e;
}
const Xm = /^[a-zA-Z][a-zA-Z0-9-]*$/, Km = /[\0\r\n]/;
function Jm(e) {
  const t = Object.entries(e).reduce((n, [r, i]) => {
    if (!di(r) || i == null)
      return n;
    if (!Xm.test(r))
      throw new Error(`objectToArgs: unsafe flag name rejected: ${JSON.stringify(r)}`);
    if (Km.test(i))
      throw new Error(`objectToArgs: value for --${r} contains a null byte or newline`);
    return n.concat([`--${r}`, i]);
  }, []);
  return Object.freeze(t);
}
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.CURRENT_APP_PACKAGE_FILE_NAME = e.CURRENT_APP_INSTALLER_FILE_NAME = e.objectToArgs = e.deepAssign = e.asArray = e.mapToObject = e.isValidKey = e.XElement = e.parseXml = e.UUID = e.parseDn = e.retry = e.githubTagPrefix = e.githubUrl = e.getS3LikeProviderBaseUrl = e.ProgressCallbackTransform = e.MemoLazy = e.safeStringifyJson = e.safeGetHeader = e.parseJson = e.isSensitiveFieldName = e.HttpExecutor = e.hashSensitiveValue = e.HttpError = e.DigestTransform = e.createHttpError = e.configureRequestUrl = e.configureRequestOptionsFromUrl = e.configureRequestOptions = e.newError = e.CancellationToken = e.CancellationError = void 0;
  var t = St;
  Object.defineProperty(e, "CancellationError", { enumerable: !0, get: function() {
    return t.CancellationError;
  } }), Object.defineProperty(e, "CancellationToken", { enumerable: !0, get: function() {
    return t.CancellationToken;
  } });
  var n = Tn;
  Object.defineProperty(e, "newError", { enumerable: !0, get: function() {
    return n.newError;
  } });
  var r = pe;
  Object.defineProperty(e, "configureRequestOptions", { enumerable: !0, get: function() {
    return r.configureRequestOptions;
  } }), Object.defineProperty(e, "configureRequestOptionsFromUrl", { enumerable: !0, get: function() {
    return r.configureRequestOptionsFromUrl;
  } }), Object.defineProperty(e, "configureRequestUrl", { enumerable: !0, get: function() {
    return r.configureRequestUrl;
  } }), Object.defineProperty(e, "createHttpError", { enumerable: !0, get: function() {
    return r.createHttpError;
  } }), Object.defineProperty(e, "DigestTransform", { enumerable: !0, get: function() {
    return r.DigestTransform;
  } }), Object.defineProperty(e, "HttpError", { enumerable: !0, get: function() {
    return r.HttpError;
  } }), Object.defineProperty(e, "hashSensitiveValue", { enumerable: !0, get: function() {
    return r.hashSensitiveValue;
  } }), Object.defineProperty(e, "HttpExecutor", { enumerable: !0, get: function() {
    return r.HttpExecutor;
  } }), Object.defineProperty(e, "isSensitiveFieldName", { enumerable: !0, get: function() {
    return r.isSensitiveFieldName;
  } }), Object.defineProperty(e, "parseJson", { enumerable: !0, get: function() {
    return r.parseJson;
  } }), Object.defineProperty(e, "safeGetHeader", { enumerable: !0, get: function() {
    return r.safeGetHeader;
  } }), Object.defineProperty(e, "safeStringifyJson", { enumerable: !0, get: function() {
    return r.safeStringifyJson;
  } });
  var i = fi;
  Object.defineProperty(e, "MemoLazy", { enumerable: !0, get: function() {
    return i.MemoLazy;
  } });
  var o = sr;
  Object.defineProperty(e, "ProgressCallbackTransform", { enumerable: !0, get: function() {
    return o.ProgressCallbackTransform;
  } });
  var s = ar;
  Object.defineProperty(e, "getS3LikeProviderBaseUrl", { enumerable: !0, get: function() {
    return s.getS3LikeProviderBaseUrl;
  } }), Object.defineProperty(e, "githubUrl", { enumerable: !0, get: function() {
    return s.githubUrl;
  } }), Object.defineProperty(e, "githubTagPrefix", { enumerable: !0, get: function() {
    return s.githubTagPrefix;
  } });
  var a = is;
  Object.defineProperty(e, "retry", { enumerable: !0, get: function() {
    return a.retry;
  } });
  var c = os;
  Object.defineProperty(e, "parseDn", { enumerable: !0, get: function() {
    return c.parseDn;
  } });
  var h = wn;
  Object.defineProperty(e, "UUID", { enumerable: !0, get: function() {
    return h.UUID;
  } });
  var l = lr;
  Object.defineProperty(e, "parseXml", { enumerable: !0, get: function() {
    return l.parseXml;
  } }), Object.defineProperty(e, "XElement", { enumerable: !0, get: function() {
    return l.XElement;
  } });
  var f = Yt;
  Object.defineProperty(e, "isValidKey", { enumerable: !0, get: function() {
    return f.isValidKey;
  } }), Object.defineProperty(e, "mapToObject", { enumerable: !0, get: function() {
    return f.mapToObject;
  } }), Object.defineProperty(e, "asArray", { enumerable: !0, get: function() {
    return f.asArray;
  } }), Object.defineProperty(e, "deepAssign", { enumerable: !0, get: function() {
    return f.deepAssign;
  } }), Object.defineProperty(e, "objectToArgs", { enumerable: !0, get: function() {
    return f.objectToArgs;
  } }), e.CURRENT_APP_INSTALLER_FILE_NAME = "installer.exe", e.CURRENT_APP_PACKAGE_FILE_NAME = "package.7z";
})(me);
var ve = {}, ss = {}, Je = {};
function su(e) {
  return typeof e > "u" || e === null;
}
function Qm(e) {
  return typeof e == "object" && e !== null;
}
function Zm(e) {
  return Array.isArray(e) ? e : su(e) ? [] : [e];
}
function eg(e, t) {
  if (t) {
    const n = Object.keys(t);
    for (let r = 0, i = n.length; r < i; r += 1) {
      const o = n[r];
      e[o] = t[o];
    }
  }
  return e;
}
function tg(e, t) {
  let n = "";
  for (let r = 0; r < t; r += 1)
    n += e;
  return n;
}
function ng(e) {
  return e === 0 && Number.NEGATIVE_INFINITY === 1 / e;
}
Je.isNothing = su;
Je.isObject = Qm;
Je.toArray = Zm;
Je.repeat = tg;
Je.isNegativeZero = ng;
Je.extend = eg;
function au(e, t) {
  let n = "";
  const r = e.reason || "(unknown reason)";
  return e.mark ? (e.mark.name && (n += 'in "' + e.mark.name + '" '), n += "(" + (e.mark.line + 1) + ":" + (e.mark.column + 1) + ")", !t && e.mark.snippet && (n += `

` + e.mark.snippet), r + " " + n) : r;
}
function Yn(e, t) {
  Error.call(this), this.name = "YAMLException", this.reason = e, this.mark = t, this.message = au(this, !1), Error.captureStackTrace ? Error.captureStackTrace(this, this.constructor) : this.stack = new Error().stack || "";
}
Yn.prototype = Object.create(Error.prototype);
Yn.prototype.constructor = Yn;
Yn.prototype.toString = function(t) {
  return this.name + ": " + au(this, t);
};
var cr = Yn;
const Ln = Je;
function Yi(e, t, n, r, i) {
  let o = "", s = "";
  const a = Math.floor(i / 2) - 1;
  return r - t > a && (o = " ... ", t = r - a + o.length), n - r > a && (s = " ...", n = r + a - s.length), {
    str: o + e.slice(t, n).replace(/\t/g, "→") + s,
    pos: r - t + o.length
    // relative position
  };
}
function zi(e, t) {
  return Ln.repeat(" ", t - e.length) + e;
}
function rg(e, t) {
  if (t = Object.create(t || null), !e.buffer) return null;
  t.maxLength || (t.maxLength = 79), typeof t.indent != "number" && (t.indent = 1), typeof t.linesBefore != "number" && (t.linesBefore = 3), typeof t.linesAfter != "number" && (t.linesAfter = 2);
  const n = /\r?\n|\r|\0/g, r = [0], i = [];
  let o, s = -1;
  for (; o = n.exec(e.buffer); )
    i.push(o.index), r.push(o.index + o[0].length), e.position <= o.index && s < 0 && (s = r.length - 2);
  s < 0 && (s = r.length - 1);
  let a = "";
  const c = Math.min(e.line + t.linesAfter, i.length).toString().length, h = t.maxLength - (t.indent + c + 3);
  for (let f = 1; f <= t.linesBefore && !(s - f < 0); f++) {
    const p = Yi(
      e.buffer,
      r[s - f],
      i[s - f],
      e.position - (r[s] - r[s - f]),
      h
    );
    a = Ln.repeat(" ", t.indent) + zi((e.line - f + 1).toString(), c) + " | " + p.str + `
` + a;
  }
  const l = Yi(e.buffer, r[s], i[s], e.position, h);
  a += Ln.repeat(" ", t.indent) + zi((e.line + 1).toString(), c) + " | " + l.str + `
`, a += Ln.repeat("-", t.indent + c + 3 + l.pos) + `^
`;
  for (let f = 1; f <= t.linesAfter && !(s + f >= i.length); f++) {
    const p = Yi(
      e.buffer,
      r[s + f],
      i[s + f],
      e.position - (r[s] - r[s + f]),
      h
    );
    a += Ln.repeat(" ", t.indent) + zi((e.line + f + 1).toString(), c) + " | " + p.str + `
`;
  }
  return a.replace(/\n$/, "");
}
var ig = rg;
const Ca = cr, og = [
  "kind",
  "multi",
  "resolve",
  "construct",
  "instanceOf",
  "predicate",
  "represent",
  "representName",
  "defaultStyle",
  "styleAliases"
], sg = [
  "scalar",
  "sequence",
  "mapping"
];
function ag(e) {
  const t = {};
  return e !== null && Object.keys(e).forEach(function(n) {
    e[n].forEach(function(r) {
      t[String(r)] = n;
    });
  }), t;
}
function lg(e, t) {
  if (t = t || {}, Object.keys(t).forEach(function(n) {
    if (og.indexOf(n) === -1)
      throw new Ca('Unknown option "' + n + '" is met in definition of "' + e + '" YAML type.');
  }), this.options = t, this.tag = e, this.kind = t.kind || null, this.resolve = t.resolve || function() {
    return !0;
  }, this.construct = t.construct || function(n) {
    return n;
  }, this.instanceOf = t.instanceOf || null, this.predicate = t.predicate || null, this.represent = t.represent || null, this.representName = t.representName || null, this.defaultStyle = t.defaultStyle || null, this.multi = t.multi || !1, this.styleAliases = ag(t.styleAliases || null), sg.indexOf(this.kind) === -1)
    throw new Ca('Unknown kind "' + this.kind + '" is specified for "' + e + '" YAML type.');
}
var Fe = lg;
const Nn = cr, Xi = Fe;
function $a(e, t) {
  const n = [];
  return e[t].forEach(function(r) {
    let i = n.length;
    n.forEach(function(o, s) {
      o.tag === r.tag && o.kind === r.kind && o.multi === r.multi && (i = s);
    }), n[i] = r;
  }), n;
}
function cg() {
  const e = {
    scalar: {},
    sequence: {},
    mapping: {},
    fallback: {},
    multi: {
      scalar: [],
      sequence: [],
      mapping: [],
      fallback: []
    }
  };
  function t(n) {
    n.multi ? (e.multi[n.kind].push(n), e.multi.fallback.push(n)) : e[n.kind][n.tag] = e.fallback[n.tag] = n;
  }
  for (let n = 0, r = arguments.length; n < r; n += 1)
    arguments[n].forEach(t);
  return e;
}
function Po(e) {
  return this.extend(e);
}
Po.prototype.extend = function(t) {
  let n = [], r = [];
  if (t instanceof Xi)
    r.push(t);
  else if (Array.isArray(t))
    r = r.concat(t);
  else if (t && (Array.isArray(t.implicit) || Array.isArray(t.explicit)))
    t.implicit && (n = n.concat(t.implicit)), t.explicit && (r = r.concat(t.explicit));
  else
    throw new Nn("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
  n.forEach(function(o) {
    if (!(o instanceof Xi))
      throw new Nn("Specified list of YAML types (or a single Type object) contains a non-Type object.");
    if (o.loadKind && o.loadKind !== "scalar")
      throw new Nn("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
    if (o.multi)
      throw new Nn("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
  }), r.forEach(function(o) {
    if (!(o instanceof Xi))
      throw new Nn("Specified list of YAML types (or a single Type object) contains a non-Type object.");
  });
  const i = Object.create(Po.prototype);
  return i.implicit = (this.implicit || []).concat(n), i.explicit = (this.explicit || []).concat(r), i.compiledImplicit = $a(i, "implicit"), i.compiledExplicit = $a(i, "explicit"), i.compiledTypeMap = cg(i.compiledImplicit, i.compiledExplicit), i;
};
var lu = Po;
const ug = Fe;
var cu = new ug("tag:yaml.org,2002:str", {
  kind: "scalar",
  construct: function(e) {
    return e !== null ? e : "";
  }
});
const fg = Fe;
var uu = new fg("tag:yaml.org,2002:seq", {
  kind: "sequence",
  construct: function(e) {
    return e !== null ? e : [];
  }
});
const dg = Fe;
var fu = new dg("tag:yaml.org,2002:map", {
  kind: "mapping",
  construct: function(e) {
    return e !== null ? e : {};
  }
});
const hg = lu;
var du = new hg({
  explicit: [
    cu,
    uu,
    fu
  ]
});
const pg = Fe;
function mg(e) {
  if (e === null) return !0;
  const t = e.length;
  return t === 1 && e === "~" || t === 4 && (e === "null" || e === "Null" || e === "NULL");
}
function gg() {
  return null;
}
function Eg(e) {
  return e === null;
}
var hu = new pg("tag:yaml.org,2002:null", {
  kind: "scalar",
  resolve: mg,
  construct: gg,
  predicate: Eg,
  represent: {
    canonical: function() {
      return "~";
    },
    lowercase: function() {
      return "null";
    },
    uppercase: function() {
      return "NULL";
    },
    camelcase: function() {
      return "Null";
    },
    empty: function() {
      return "";
    }
  },
  defaultStyle: "lowercase"
});
const yg = Fe;
function wg(e) {
  if (e === null) return !1;
  const t = e.length;
  return t === 4 && (e === "true" || e === "True" || e === "TRUE") || t === 5 && (e === "false" || e === "False" || e === "FALSE");
}
function _g(e) {
  return e === "true" || e === "True" || e === "TRUE";
}
function vg(e) {
  return Object.prototype.toString.call(e) === "[object Boolean]";
}
var pu = new yg("tag:yaml.org,2002:bool", {
  kind: "scalar",
  resolve: wg,
  construct: _g,
  predicate: vg,
  represent: {
    lowercase: function(e) {
      return e ? "true" : "false";
    },
    uppercase: function(e) {
      return e ? "TRUE" : "FALSE";
    },
    camelcase: function(e) {
      return e ? "True" : "False";
    }
  },
  defaultStyle: "lowercase"
});
const Tg = Je, Ag = Fe;
function Sg(e) {
  return e >= 48 && e <= 57 || e >= 65 && e <= 70 || e >= 97 && e <= 102;
}
function bg(e) {
  return e >= 48 && e <= 55;
}
function Cg(e) {
  return e >= 48 && e <= 57;
}
function $g(e) {
  if (e === null) return !1;
  const t = e.length;
  let n = 0, r = !1;
  if (!t) return !1;
  let i = e[n];
  if ((i === "-" || i === "+") && (i = e[++n]), i === "0") {
    if (n + 1 === t) return !0;
    if (i = e[++n], i === "b") {
      for (n++; n < t; n++) {
        if (i = e[n], i !== "0" && i !== "1") return !1;
        r = !0;
      }
      return r && isFinite(Un(e));
    }
    if (i === "x") {
      for (n++; n < t; n++) {
        if (!Sg(e.charCodeAt(n))) return !1;
        r = !0;
      }
      return r && isFinite(Un(e));
    }
    if (i === "o") {
      for (n++; n < t; n++) {
        if (!bg(e.charCodeAt(n))) return !1;
        r = !0;
      }
      return r && isFinite(Un(e));
    }
  }
  for (; n < t; n++) {
    if (!Cg(e.charCodeAt(n)))
      return !1;
    r = !0;
  }
  return r ? isFinite(Un(e)) : !1;
}
function Un(e) {
  let t = e, n = 1, r = t[0];
  if ((r === "-" || r === "+") && (r === "-" && (n = -1), t = t.slice(1), r = t[0]), t === "0") return 0;
  if (r === "0") {
    if (t[1] === "b") return n * parseInt(t.slice(2), 2);
    if (t[1] === "x") return n * parseInt(t.slice(2), 16);
    if (t[1] === "o") return n * parseInt(t.slice(2), 8);
  }
  return n * parseInt(t, 10);
}
function Rg(e) {
  return Un(e);
}
function Og(e) {
  return Object.prototype.toString.call(e) === "[object Number]" && e % 1 === 0 && !Tg.isNegativeZero(e);
}
var mu = new Ag("tag:yaml.org,2002:int", {
  kind: "scalar",
  resolve: $g,
  construct: Rg,
  predicate: Og,
  represent: {
    binary: function(e) {
      return e >= 0 ? "0b" + e.toString(2) : "-0b" + e.toString(2).slice(1);
    },
    octal: function(e) {
      return e >= 0 ? "0o" + e.toString(8) : "-0o" + e.toString(8).slice(1);
    },
    decimal: function(e) {
      return e.toString(10);
    },
    hexadecimal: function(e) {
      return e >= 0 ? "0x" + e.toString(16).toUpperCase() : "-0x" + e.toString(16).toUpperCase().slice(1);
    }
  },
  defaultStyle: "decimal",
  styleAliases: {
    binary: [2, "bin"],
    octal: [8, "oct"],
    decimal: [10, "dec"],
    hexadecimal: [16, "hex"]
  }
});
const gu = Je, Ig = Fe, Dg = new RegExp(
  // 2.5e4, 2.5 and integers
  "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
), Pg = new RegExp(
  "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
);
function Ng(e) {
  return e === null || !Dg.test(e) ? !1 : isFinite(parseFloat(e, 10)) ? !0 : Pg.test(e);
}
function Fg(e) {
  let t = e.toLowerCase();
  const n = t[0] === "-" ? -1 : 1;
  return "+-".indexOf(t[0]) >= 0 && (t = t.slice(1)), t === ".inf" ? n === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY : t === ".nan" ? NaN : n * parseFloat(t, 10);
}
const xg = /^[-+]?[0-9]+e/;
function Lg(e, t) {
  if (isNaN(e))
    switch (t) {
      case "lowercase":
        return ".nan";
      case "uppercase":
        return ".NAN";
      case "camelcase":
        return ".NaN";
    }
  else if (Number.POSITIVE_INFINITY === e)
    switch (t) {
      case "lowercase":
        return ".inf";
      case "uppercase":
        return ".INF";
      case "camelcase":
        return ".Inf";
    }
  else if (Number.NEGATIVE_INFINITY === e)
    switch (t) {
      case "lowercase":
        return "-.inf";
      case "uppercase":
        return "-.INF";
      case "camelcase":
        return "-.Inf";
    }
  else if (gu.isNegativeZero(e))
    return "-0.0";
  const n = e.toString(10);
  return xg.test(n) ? n.replace("e", ".e") : n;
}
function Ug(e) {
  return Object.prototype.toString.call(e) === "[object Number]" && (e % 1 !== 0 || gu.isNegativeZero(e));
}
var Eu = new Ig("tag:yaml.org,2002:float", {
  kind: "scalar",
  resolve: Ng,
  construct: Fg,
  predicate: Ug,
  represent: Lg,
  defaultStyle: "lowercase"
}), yu = du.extend({
  implicit: [
    hu,
    pu,
    mu,
    Eu
  ]
}), wu = yu;
const kg = Fe, _u = new RegExp(
  "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
), vu = new RegExp(
  "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
);
function Mg(e) {
  return e === null ? !1 : _u.exec(e) !== null || vu.exec(e) !== null;
}
function Bg(e) {
  let t = 0, n = null, r = _u.exec(e);
  if (r === null && (r = vu.exec(e)), r === null) throw new Error("Date resolve error");
  const i = +r[1], o = +r[2] - 1, s = +r[3];
  if (!r[4])
    return new Date(Date.UTC(i, o, s));
  const a = +r[4], c = +r[5], h = +r[6];
  if (r[7]) {
    for (t = r[7].slice(0, 3); t.length < 3; )
      t += "0";
    t = +t;
  }
  if (r[9]) {
    const f = +r[10], p = +(r[11] || 0);
    n = (f * 60 + p) * 6e4, r[9] === "-" && (n = -n);
  }
  const l = new Date(Date.UTC(i, o, s, a, c, h, t));
  return n && l.setTime(l.getTime() - n), l;
}
function jg(e) {
  return e.toISOString();
}
var Tu = new kg("tag:yaml.org,2002:timestamp", {
  kind: "scalar",
  resolve: Mg,
  construct: Bg,
  instanceOf: Date,
  represent: jg
});
const Hg = Fe;
function qg(e) {
  return e === "<<" || e === null;
}
var Au = new Hg("tag:yaml.org,2002:merge", {
  kind: "scalar",
  resolve: qg
});
const Gg = Fe, as = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=
\r`;
function Vg(e) {
  if (e === null) return !1;
  let t = 0;
  const n = e.length, r = as;
  for (let i = 0; i < n; i++) {
    const o = r.indexOf(e.charAt(i));
    if (!(o > 64)) {
      if (o < 0) return !1;
      t += 6;
    }
  }
  return t % 8 === 0;
}
function Wg(e) {
  const t = e.replace(/[\r\n=]/g, ""), n = t.length, r = as;
  let i = 0;
  const o = [];
  for (let a = 0; a < n; a++)
    a % 4 === 0 && a && (o.push(i >> 16 & 255), o.push(i >> 8 & 255), o.push(i & 255)), i = i << 6 | r.indexOf(t.charAt(a));
  const s = n % 4 * 6;
  return s === 0 ? (o.push(i >> 16 & 255), o.push(i >> 8 & 255), o.push(i & 255)) : s === 18 ? (o.push(i >> 10 & 255), o.push(i >> 2 & 255)) : s === 12 && o.push(i >> 4 & 255), new Uint8Array(o);
}
function Yg(e) {
  let t = "", n = 0;
  const r = e.length, i = as;
  for (let s = 0; s < r; s++)
    s % 3 === 0 && s && (t += i[n >> 18 & 63], t += i[n >> 12 & 63], t += i[n >> 6 & 63], t += i[n & 63]), n = (n << 8) + e[s];
  const o = r % 3;
  return o === 0 ? (t += i[n >> 18 & 63], t += i[n >> 12 & 63], t += i[n >> 6 & 63], t += i[n & 63]) : o === 2 ? (t += i[n >> 10 & 63], t += i[n >> 4 & 63], t += i[n << 2 & 63], t += i[64]) : o === 1 && (t += i[n >> 2 & 63], t += i[n << 4 & 63], t += i[64], t += i[64]), t;
}
function zg(e) {
  return Object.prototype.toString.call(e) === "[object Uint8Array]";
}
var Su = new Gg("tag:yaml.org,2002:binary", {
  kind: "scalar",
  resolve: Vg,
  construct: Wg,
  predicate: zg,
  represent: Yg
});
const Xg = Fe, Ra = Object.prototype.hasOwnProperty, Kg = Object.prototype.toString;
function Jg(e) {
  if (e === null) return !0;
  const t = {}, n = e;
  for (let r = 0, i = n.length; r < i; r += 1) {
    const o = n[r];
    let s = !1;
    if (Kg.call(o) !== "[object Object]") return !1;
    let a;
    for (a in o)
      if (Ra.call(o, a))
        if (!s) s = !0;
        else return !1;
    if (!s || Ra.call(t, a)) return !1;
    Object.defineProperty(t, a, { value: !0 });
  }
  return !0;
}
function Qg(e) {
  return e !== null ? e : [];
}
var bu = new Xg("tag:yaml.org,2002:omap", {
  kind: "sequence",
  resolve: Jg,
  construct: Qg
});
const Zg = Fe, e0 = Object.prototype.toString;
function t0(e) {
  if (e === null) return !0;
  const t = e, n = new Array(t.length);
  for (let r = 0, i = t.length; r < i; r += 1) {
    const o = t[r];
    if (e0.call(o) !== "[object Object]") return !1;
    const s = Object.keys(o);
    if (s.length !== 1) return !1;
    n[r] = [s[0], o[s[0]]];
  }
  return !0;
}
function n0(e) {
  if (e === null) return [];
  const t = e, n = new Array(t.length);
  for (let r = 0, i = t.length; r < i; r += 1) {
    const o = t[r], s = Object.keys(o);
    n[r] = [s[0], o[s[0]]];
  }
  return n;
}
var Cu = new Zg("tag:yaml.org,2002:pairs", {
  kind: "sequence",
  resolve: t0,
  construct: n0
});
const r0 = Fe, i0 = Object.prototype.hasOwnProperty;
function o0(e) {
  if (e === null) return !0;
  const t = e;
  for (const n in t)
    if (i0.call(t, n) && t[n] !== null)
      return !1;
  return !0;
}
function s0(e) {
  return e !== null ? e : {};
}
var $u = new r0("tag:yaml.org,2002:set", {
  kind: "mapping",
  resolve: o0,
  construct: s0
}), ls = wu.extend({
  implicit: [
    Tu,
    Au
  ],
  explicit: [
    Su,
    bu,
    Cu,
    $u
  ]
});
const kt = Je, Ru = cr, a0 = ig, l0 = ls, Ke = Object.prototype.hasOwnProperty, Kr = 1, Ou = 2, Iu = 3, Jr = 4, Ki = 1, c0 = 2, Oa = 3, u0 = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/, f0 = /[\x85\u2028\u2029]/, d0 = /[,\[\]{}]/, Du = /^(?:!|!!|![0-9A-Za-z-]+!)$/, Pu = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
function Ia(e) {
  return Object.prototype.toString.call(e);
}
function it(e) {
  return e === 10 || e === 13;
}
function ct(e) {
  return e === 9 || e === 32;
}
function ke(e) {
  return e === 9 || e === 32 || e === 10 || e === 13;
}
function cn(e) {
  return e === 44 || e === 91 || e === 93 || e === 123 || e === 125;
}
function h0(e) {
  if (e >= 48 && e <= 57)
    return e - 48;
  const t = e | 32;
  return t >= 97 && t <= 102 ? t - 97 + 10 : -1;
}
function p0(e) {
  return e === 120 ? 2 : e === 117 ? 4 : e === 85 ? 8 : 0;
}
function m0(e) {
  return e >= 48 && e <= 57 ? e - 48 : -1;
}
function Da(e) {
  switch (e) {
    case 48:
      return "\0";
    case 97:
      return "\x07";
    case 98:
      return "\b";
    case 116:
      return "	";
    case 9:
      return "	";
    case 110:
      return `
`;
    case 118:
      return "\v";
    case 102:
      return "\f";
    case 114:
      return "\r";
    case 101:
      return "\x1B";
    case 32:
      return " ";
    case 34:
      return '"';
    case 47:
      return "/";
    case 92:
      return "\\";
    case 78:
      return "";
    case 95:
      return " ";
    case 76:
      return "\u2028";
    case 80:
      return "\u2029";
    default:
      return "";
  }
}
function g0(e) {
  return e <= 65535 ? String.fromCharCode(e) : String.fromCharCode(
    (e - 65536 >> 10) + 55296,
    (e - 65536 & 1023) + 56320
  );
}
function Nu(e, t, n) {
  t === "__proto__" ? Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !0,
    writable: !0,
    value: n
  }) : e[t] = n;
}
const Fu = new Array(256), xu = new Array(256);
for (let e = 0; e < 256; e++)
  Fu[e] = Da(e) ? 1 : 0, xu[e] = Da(e);
function E0(e, t) {
  this.input = e, this.filename = t.filename || null, this.schema = t.schema || l0, this.onWarning = t.onWarning || null, this.legacy = t.legacy || !1, this.json = t.json || !1, this.listener = t.listener || null, this.maxDepth = typeof t.maxDepth == "number" ? t.maxDepth : 100, this.maxTotalMergeKeys = typeof t.maxTotalMergeKeys == "number" ? t.maxTotalMergeKeys : 1e4, this.implicitTypes = this.schema.compiledImplicit, this.typeMap = this.schema.compiledTypeMap, this.length = e.length, this.position = 0, this.line = 0, this.lineStart = 0, this.lineIndent = 0, this.depth = 0, this.totalMergeKeys = 0, this.firstTabInLine = -1, this.documents = [], this.anchorMapTransactions = [];
}
function Lu(e, t) {
  const n = {
    name: e.filename,
    buffer: e.input.slice(0, -1),
    // omit trailing \0
    position: e.position,
    line: e.line,
    column: e.position - e.lineStart
  };
  return n.snippet = a0(n), new Ru(t, n);
}
function k(e, t) {
  throw Lu(e, t);
}
function Qr(e, t) {
  e.onWarning && e.onWarning.call(null, Lu(e, t));
}
function Mt(e, t, n) {
  const r = e.anchorMapTransactions;
  if (r.length !== 0) {
    const i = r[r.length - 1];
    Ke.call(i, t) || (i[t] = {
      existed: Ke.call(e.anchorMap, t),
      value: e.anchorMap[t]
    });
  }
  e.anchorMap[t] = n;
}
function y0(e) {
  e.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
}
function w0(e) {
  const t = e.anchorMapTransactions.pop(), n = e.anchorMapTransactions;
  if (n.length === 0) return;
  const r = n[n.length - 1], i = Object.keys(t);
  for (let o = 0, s = i.length; o < s; o += 1) {
    const a = i[o];
    Ke.call(r, a) || (r[a] = t[a]);
  }
}
function _0(e) {
  const t = e.anchorMapTransactions.pop(), n = Object.keys(t);
  for (let r = n.length - 1; r >= 0; r -= 1) {
    const i = t[n[r]];
    i.existed ? e.anchorMap[n[r]] = i.value : delete e.anchorMap[n[r]];
  }
}
function Uu(e) {
  return {
    position: e.position,
    line: e.line,
    lineStart: e.lineStart,
    lineIndent: e.lineIndent,
    firstTabInLine: e.firstTabInLine,
    tag: e.tag,
    anchor: e.anchor,
    kind: e.kind,
    result: e.result
  };
}
function Pa(e, t) {
  e.position = t.position, e.line = t.line, e.lineStart = t.lineStart, e.lineIndent = t.lineIndent, e.firstTabInLine = t.firstTabInLine, e.tag = t.tag, e.anchor = t.anchor, e.kind = t.kind, e.result = t.result;
}
const Na = {
  YAML: function(t, n, r) {
    t.version !== null && k(t, "duplication of %YAML directive"), r.length !== 1 && k(t, "YAML directive accepts exactly one argument");
    const i = /^([0-9]+)\.([0-9]+)$/.exec(r[0]);
    i === null && k(t, "ill-formed argument of the YAML directive");
    const o = parseInt(i[1], 10), s = parseInt(i[2], 10);
    o !== 1 && k(t, "unacceptable YAML version of the document"), t.version = r[0], t.checkLineBreaks = s < 2, s !== 1 && s !== 2 && Qr(t, "unsupported YAML version of the document");
  },
  TAG: function(t, n, r) {
    let i;
    r.length !== 2 && k(t, "TAG directive accepts exactly two arguments");
    const o = r[0];
    i = r[1], Du.test(o) || k(t, "ill-formed tag handle (first argument) of the TAG directive"), Ke.call(t.tagMap, o) && k(t, 'there is a previously declared suffix for "' + o + '" tag handle'), Pu.test(i) || k(t, "ill-formed tag prefix (second argument) of the TAG directive");
    try {
      i = decodeURIComponent(i);
    } catch {
      k(t, "tag prefix is malformed: " + i);
    }
    t.tagMap[o] = i;
  }
};
function Tt(e, t, n, r) {
  if (t < n) {
    const i = e.input.slice(t, n);
    if (r)
      for (let o = 0, s = i.length; o < s; o += 1) {
        const a = i.charCodeAt(o);
        a === 9 || a >= 32 && a <= 1114111 || k(e, "expected valid JSON character");
      }
    else u0.test(i) && k(e, "the stream contains non-printable characters");
    e.result += i;
  }
}
function Fa(e) {
  e.totalMergeKeys++, e.maxTotalMergeKeys !== -1 && e.totalMergeKeys > e.maxTotalMergeKeys && k(e, "merge keys exceeded maxTotalMergeKeys (" + e.maxTotalMergeKeys + ")");
}
function xa(e, t, n, r) {
  kt.isObject(n) || k(e, "cannot merge mappings; the provided source object is unacceptable"), Fa(e);
  const i = Object.keys(n);
  for (let o = 0, s = i.length; o < s; o += 1) {
    const a = i[o];
    Fa(e), Ke.call(t, a) || (Nu(t, a, n[a]), r[a] = !0);
  }
}
function un(e, t, n, r, i, o, s, a, c) {
  if (Array.isArray(i)) {
    i = Array.prototype.slice.call(i);
    for (let h = 0, l = i.length; h < l; h += 1)
      Array.isArray(i[h]) && k(e, "nested arrays are not supported inside keys"), typeof i == "object" && Ia(i[h]) === "[object Object]" && (i[h] = "[object Object]");
  }
  if (typeof i == "object" && Ia(i) === "[object Object]" && (i = "[object Object]"), i = String(i), t === null && (t = {}), r === "tag:yaml.org,2002:merge")
    if (Array.isArray(o)) {
      o.length > 100 && k(e, "abnormal merge sequence size");
      for (let h = 0, l = o.length; h < l; h += 1)
        xa(e, t, o[h], n);
    } else
      xa(e, t, o, n);
  else
    !e.json && !Ke.call(n, i) && Ke.call(t, i) && (e.line = s || e.line, e.lineStart = a || e.lineStart, e.position = c || e.position, k(e, "duplicated mapping key")), Nu(t, i, o), delete n[i];
  return t;
}
function cs(e) {
  const t = e.input.charCodeAt(e.position);
  t === 10 ? e.position++ : t === 13 ? (e.position++, e.input.charCodeAt(e.position) === 10 && e.position++) : k(e, "a line break is expected"), e.line += 1, e.lineStart = e.position, e.firstTabInLine = -1;
}
function ue(e, t, n) {
  let r = 0, i = e.input.charCodeAt(e.position);
  for (; i !== 0; ) {
    for (; ct(i); )
      i === 9 && e.firstTabInLine === -1 && (e.firstTabInLine = e.position), i = e.input.charCodeAt(++e.position);
    if (t && i === 35)
      do
        i = e.input.charCodeAt(++e.position);
      while (i !== 10 && i !== 13 && i !== 0);
    if (it(i))
      for (cs(e), i = e.input.charCodeAt(e.position), r++, e.lineIndent = 0; i === 32; )
        e.lineIndent++, i = e.input.charCodeAt(++e.position);
    else
      break;
  }
  return n !== -1 && r !== 0 && e.lineIndent < n && Qr(e, "deficient indentation"), r;
}
function hi(e) {
  let t = e.position, n = e.input.charCodeAt(t);
  return !!((n === 45 || n === 46) && n === e.input.charCodeAt(t + 1) && n === e.input.charCodeAt(t + 2) && (t += 3, n = e.input.charCodeAt(t), n === 0 || ke(n)));
}
function us(e, t) {
  t === 1 ? e.result += " " : t > 1 && (e.result += kt.repeat(`
`, t - 1));
}
function v0(e, t, n) {
  let r, i, o, s, a, c;
  const h = e.kind, l = e.result;
  let f = e.input.charCodeAt(e.position);
  if (ke(f) || cn(f) || f === 35 || f === 38 || f === 42 || f === 33 || f === 124 || f === 62 || f === 39 || f === 34 || f === 37 || f === 64 || f === 96)
    return !1;
  if (f === 63 || f === 45) {
    const p = e.input.charCodeAt(e.position + 1);
    if (ke(p) || n && cn(p))
      return !1;
  }
  for (e.kind = "scalar", e.result = "", r = i = e.position, o = !1; f !== 0; ) {
    if (f === 58) {
      const p = e.input.charCodeAt(e.position + 1);
      if (ke(p) || n && cn(p))
        break;
    } else if (f === 35) {
      const p = e.input.charCodeAt(e.position - 1);
      if (ke(p))
        break;
    } else {
      if (e.position === e.lineStart && hi(e) || n && cn(f))
        break;
      if (it(f))
        if (s = e.line, a = e.lineStart, c = e.lineIndent, ue(e, !1, -1), e.lineIndent >= t) {
          o = !0, f = e.input.charCodeAt(e.position);
          continue;
        } else {
          e.position = i, e.line = s, e.lineStart = a, e.lineIndent = c;
          break;
        }
    }
    o && (Tt(e, r, i, !1), us(e, e.line - s), r = i = e.position, o = !1), ct(f) || (i = e.position + 1), f = e.input.charCodeAt(++e.position);
  }
  return Tt(e, r, i, !1), e.result ? !0 : (e.kind = h, e.result = l, !1);
}
function T0(e, t) {
  let n, r, i = e.input.charCodeAt(e.position);
  if (i !== 39)
    return !1;
  for (e.kind = "scalar", e.result = "", e.position++, n = r = e.position; (i = e.input.charCodeAt(e.position)) !== 0; )
    if (i === 39)
      if (Tt(e, n, e.position, !0), i = e.input.charCodeAt(++e.position), i === 39)
        n = e.position, e.position++, r = e.position;
      else
        return !0;
    else it(i) ? (Tt(e, n, r, !0), us(e, ue(e, !1, t)), n = r = e.position) : e.position === e.lineStart && hi(e) ? k(e, "unexpected end of the document within a single quoted scalar") : (e.position++, ct(i) || (r = e.position));
  k(e, "unexpected end of the stream within a single quoted scalar");
}
function A0(e, t) {
  let n, r, i, o = e.input.charCodeAt(e.position);
  if (o !== 34)
    return !1;
  for (e.kind = "scalar", e.result = "", e.position++, n = r = e.position; (o = e.input.charCodeAt(e.position)) !== 0; ) {
    if (o === 34)
      return Tt(e, n, e.position, !0), e.position++, !0;
    if (o === 92) {
      if (Tt(e, n, e.position, !0), o = e.input.charCodeAt(++e.position), it(o))
        ue(e, !1, t);
      else if (o < 256 && Fu[o])
        e.result += xu[o], e.position++;
      else if ((i = p0(o)) > 0) {
        let s = i, a = 0;
        for (; s > 0; s--)
          o = e.input.charCodeAt(++e.position), (i = h0(o)) >= 0 ? a = (a << 4) + i : k(e, "expected hexadecimal character");
        e.result += g0(a), e.position++;
      } else
        k(e, "unknown escape sequence");
      n = r = e.position;
    } else it(o) ? (Tt(e, n, r, !0), us(e, ue(e, !1, t)), n = r = e.position) : e.position === e.lineStart && hi(e) ? k(e, "unexpected end of the document within a double quoted scalar") : (e.position++, ct(o) || (r = e.position));
  }
  k(e, "unexpected end of the stream within a double quoted scalar");
}
function S0(e, t) {
  let n = !0, r, i, o;
  const s = e.tag;
  let a;
  const c = e.anchor;
  let h, l, f, p;
  const m = /* @__PURE__ */ Object.create(null);
  let w, E, T, A = e.input.charCodeAt(e.position);
  if (A === 91)
    h = 93, p = !1, a = [];
  else if (A === 123)
    h = 125, p = !0, a = {};
  else
    return !1;
  for (e.anchor !== null && Mt(e, e.anchor, a), A = e.input.charCodeAt(++e.position); A !== 0; ) {
    if (ue(e, !0, t), A = e.input.charCodeAt(e.position), A === h)
      return e.position++, e.tag = s, e.anchor = c, e.kind = p ? "mapping" : "sequence", e.result = a, !0;
    if (n ? A === 44 && k(e, "expected the node content, but found ','") : k(e, "missed comma between flow collection entries"), E = w = T = null, l = f = !1, A === 63) {
      const b = e.input.charCodeAt(e.position + 1);
      ke(b) && (l = f = !0, e.position++, ue(e, !0, t));
    }
    r = e.line, i = e.lineStart, o = e.position, _n(e, t, Kr, !1, !0), E = e.tag, w = e.result, ue(e, !0, t), A = e.input.charCodeAt(e.position), (f || e.line === r) && A === 58 && (l = !0, A = e.input.charCodeAt(++e.position), ue(e, !0, t), _n(e, t, Kr, !1, !0), T = e.result), p ? un(e, a, m, E, w, T, r, i, o) : l ? a.push(un(e, null, m, E, w, T, r, i, o)) : a.push(w), ue(e, !0, t), A = e.input.charCodeAt(e.position), A === 44 ? (n = !0, A = e.input.charCodeAt(++e.position)) : n = !1;
  }
  k(e, "unexpected end of the stream within a flow collection");
}
function b0(e, t) {
  let n, r = Ki, i = !1, o = !1, s = t, a = 0, c = !1, h, l = e.input.charCodeAt(e.position);
  if (l === 124)
    n = !1;
  else if (l === 62)
    n = !0;
  else
    return !1;
  for (e.kind = "scalar", e.result = ""; l !== 0; )
    if (l = e.input.charCodeAt(++e.position), l === 43 || l === 45)
      Ki === r ? r = l === 43 ? Oa : c0 : k(e, "repeat of a chomping mode identifier");
    else if ((h = m0(l)) >= 0)
      h === 0 ? k(e, "bad explicit indentation width of a block scalar; it cannot be less than one") : o ? k(e, "repeat of an indentation width identifier") : (s = t + h - 1, o = !0);
    else
      break;
  if (ct(l)) {
    do
      l = e.input.charCodeAt(++e.position);
    while (ct(l));
    if (l === 35)
      do
        l = e.input.charCodeAt(++e.position);
      while (!it(l) && l !== 0);
  }
  for (; l !== 0; ) {
    for (cs(e), e.lineIndent = 0, l = e.input.charCodeAt(e.position); (!o || e.lineIndent < s) && l === 32; )
      e.lineIndent++, l = e.input.charCodeAt(++e.position);
    if (!o && e.lineIndent > s && (s = e.lineIndent), it(l)) {
      a++;
      continue;
    }
    if (!o && s === 0 && k(e, "missing indentation for block scalar"), e.lineIndent < s) {
      r === Oa ? e.result += kt.repeat(`
`, i ? 1 + a : a) : r === Ki && i && (e.result += `
`);
      break;
    }
    n ? ct(l) ? (c = !0, e.result += kt.repeat(`
`, i ? 1 + a : a)) : c ? (c = !1, e.result += kt.repeat(`
`, a + 1)) : a === 0 ? i && (e.result += " ") : e.result += kt.repeat(`
`, a) : e.result += kt.repeat(`
`, i ? 1 + a : a), i = !0, o = !0, a = 0;
    const f = e.position;
    for (; !it(l) && l !== 0; )
      l = e.input.charCodeAt(++e.position);
    Tt(e, f, e.position, !1);
  }
  return !0;
}
function La(e, t) {
  const n = e.tag, r = e.anchor, i = [];
  let o = !1;
  if (e.firstTabInLine !== -1) return !1;
  e.anchor !== null && Mt(e, e.anchor, i);
  let s = e.input.charCodeAt(e.position);
  for (; s !== 0 && (e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, k(e, "tab characters must not be used in indentation")), s === 45); ) {
    const a = e.input.charCodeAt(e.position + 1);
    if (!ke(a))
      break;
    if (o = !0, e.position++, ue(e, !0, -1) && e.lineIndent <= t) {
      i.push(null), s = e.input.charCodeAt(e.position);
      continue;
    }
    const c = e.line;
    if (_n(e, t, Iu, !1, !0), i.push(e.result), ue(e, !0, -1), s = e.input.charCodeAt(e.position), (e.line === c || e.lineIndent > t) && s !== 0)
      k(e, "bad indentation of a sequence entry");
    else if (e.lineIndent < t)
      break;
  }
  return o ? (e.tag = n, e.anchor = r, e.kind = "sequence", e.result = i, !0) : !1;
}
function ku(e, t, n) {
  let r, i, o, s;
  const a = e.tag, c = e.anchor, h = {}, l = /* @__PURE__ */ Object.create(null);
  let f = null, p = null, m = null, w = !1, E = !1;
  if (e.firstTabInLine !== -1) return !1;
  e.anchor !== null && Mt(e, e.anchor, h);
  let T = e.input.charCodeAt(e.position);
  for (; T !== 0; ) {
    !w && e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, k(e, "tab characters must not be used in indentation"));
    const A = e.input.charCodeAt(e.position + 1), b = e.line;
    if ((T === 63 || T === 58) && ke(A))
      T === 63 ? (w && (un(e, h, l, f, p, null, i, o, s), f = p = m = null), E = !0, w = !0, r = !0) : w ? (w = !1, r = !0) : k(e, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line"), e.position += 1, T = A;
    else {
      if (i = e.line, o = e.lineStart, s = e.position, !_n(e, n, Ou, !1, !0))
        break;
      if (e.line === b) {
        for (T = e.input.charCodeAt(e.position); ct(T); )
          T = e.input.charCodeAt(++e.position);
        if (T === 58)
          T = e.input.charCodeAt(++e.position), ke(T) || k(e, "a whitespace character is expected after the key-value separator within a block mapping"), w && (un(e, h, l, f, p, null, i, o, s), f = p = m = null), E = !0, w = !1, r = !1, f = e.tag, p = e.result;
        else if (E)
          k(e, "can not read an implicit mapping pair; a colon is missed");
        else
          return e.tag = a, e.anchor = c, !0;
      } else if (E)
        k(e, "can not read a block mapping entry; a multiline key may not be an implicit key");
      else
        return e.tag = a, e.anchor = c, !0;
    }
    if ((e.line === b || e.lineIndent > t) && (w && (i = e.line, o = e.lineStart, s = e.position), _n(e, t, Jr, !0, r) && (w ? p = e.result : m = e.result), w || (un(e, h, l, f, p, m, i, o, s), f = p = m = null), ue(e, !0, -1), T = e.input.charCodeAt(e.position)), (e.line === b || e.lineIndent > t) && T !== 0)
      k(e, "bad indentation of a mapping entry");
    else if (e.lineIndent < t)
      break;
  }
  return w && un(e, h, l, f, p, null, i, o, s), E && (e.tag = a, e.anchor = c, e.kind = "mapping", e.result = h), E;
}
function C0(e) {
  let t = !1, n = !1, r, i, o = e.input.charCodeAt(e.position);
  if (o !== 33) return !1;
  e.tag !== null && k(e, "duplication of a tag property"), o = e.input.charCodeAt(++e.position), o === 60 ? (t = !0, o = e.input.charCodeAt(++e.position)) : o === 33 ? (n = !0, r = "!!", o = e.input.charCodeAt(++e.position)) : r = "!";
  let s = e.position;
  if (t) {
    do
      o = e.input.charCodeAt(++e.position);
    while (o !== 0 && o !== 62);
    e.position < e.length ? (i = e.input.slice(s, e.position), o = e.input.charCodeAt(++e.position)) : k(e, "unexpected end of the stream within a verbatim tag");
  } else {
    for (; o !== 0 && !ke(o); )
      o === 33 && (n ? k(e, "tag suffix cannot contain exclamation marks") : (r = e.input.slice(s - 1, e.position + 1), Du.test(r) || k(e, "named tag handle cannot contain such characters"), n = !0, s = e.position + 1)), o = e.input.charCodeAt(++e.position);
    i = e.input.slice(s, e.position), d0.test(i) && k(e, "tag suffix cannot contain flow indicator characters");
  }
  i && !Pu.test(i) && k(e, "tag name cannot contain such characters: " + i);
  try {
    i = decodeURIComponent(i);
  } catch {
    k(e, "tag name is malformed: " + i);
  }
  return t ? e.tag = i : Ke.call(e.tagMap, r) ? e.tag = e.tagMap[r] + i : r === "!" ? e.tag = "!" + i : r === "!!" ? e.tag = "tag:yaml.org,2002:" + i : k(e, 'undeclared tag handle "' + r + '"'), !0;
}
function $0(e) {
  let t = e.input.charCodeAt(e.position);
  if (t !== 38) return !1;
  e.anchor !== null && k(e, "duplication of an anchor property"), t = e.input.charCodeAt(++e.position);
  const n = e.position;
  for (; t !== 0 && !ke(t) && !cn(t); )
    t = e.input.charCodeAt(++e.position);
  return e.position === n && k(e, "name of an anchor node must contain at least one character"), e.anchor = e.input.slice(n, e.position), !0;
}
function R0(e) {
  let t = e.input.charCodeAt(e.position);
  if (t !== 42) return !1;
  t = e.input.charCodeAt(++e.position);
  const n = e.position;
  for (; t !== 0 && !ke(t) && !cn(t); )
    t = e.input.charCodeAt(++e.position);
  e.position === n && k(e, "name of an alias node must contain at least one character");
  const r = e.input.slice(n, e.position);
  return Ke.call(e.anchorMap, r) || k(e, 'unidentified alias "' + r + '"'), e.result = e.anchorMap[r], ue(e, !0, -1), !0;
}
function O0(e, t, n, r) {
  const i = Uu(e);
  return y0(e), Pa(e, t), e.tag = null, e.anchor = null, e.kind = null, e.result = null, ku(e, n, r) && e.kind === "mapping" ? (w0(e), !0) : (_0(e), Pa(e, i), !1);
}
function _n(e, t, n, r, i) {
  let o, s, a = 1, c = !1, h = !1, l = null, f, p, m;
  e.depth >= e.maxDepth && k(e, "nesting exceeded maxDepth (" + e.maxDepth + ")"), e.depth += 1, e.listener !== null && e.listener("open", e), e.tag = null, e.anchor = null, e.kind = null, e.result = null;
  const w = o = s = Jr === n || Iu === n;
  if (r && ue(e, !0, -1) && (c = !0, e.lineIndent > t ? a = 1 : e.lineIndent === t ? a = 0 : e.lineIndent < t && (a = -1)), a === 1)
    for (; ; ) {
      const E = e.input.charCodeAt(e.position), T = Uu(e);
      if (c && (E === 33 && e.tag !== null || E === 38 && e.anchor !== null) || !C0(e) && !$0(e))
        break;
      l === null && (l = T), ue(e, !0, -1) ? (c = !0, s = w, e.lineIndent > t ? a = 1 : e.lineIndent === t ? a = 0 : e.lineIndent < t && (a = -1)) : s = !1;
    }
  if (s && (s = c || i), a === 1 || Jr === n)
    if (Kr === n || Ou === n ? p = t : p = t + 1, m = e.position - e.lineStart, a === 1)
      if (s && (La(e, m) || ku(e, m, p)) || S0(e, p))
        h = !0;
      else {
        const E = e.input.charCodeAt(e.position);
        l !== null && w && !s && E !== 124 && E !== 62 && O0(
          e,
          l,
          l.position - l.lineStart,
          p
        ) || o && b0(e, p) || T0(e, p) || A0(e, p) ? h = !0 : R0(e) ? (h = !0, (e.tag !== null || e.anchor !== null) && k(e, "alias node should not have any properties")) : v0(e, p, Kr === n) && (h = !0, e.tag === null && (e.tag = "?")), e.anchor !== null && Mt(e, e.anchor, e.result);
      }
    else a === 0 && (h = s && La(e, m));
  if (e.tag === null)
    e.anchor !== null && Mt(e, e.anchor, e.result);
  else if (e.tag === "?") {
    e.result !== null && e.kind !== "scalar" && k(e, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + e.kind + '"');
    for (let E = 0, T = e.implicitTypes.length; E < T; E += 1)
      if (f = e.implicitTypes[E], f.resolve(e.result)) {
        e.result = f.construct(e.result), e.tag = f.tag, e.anchor !== null && Mt(e, e.anchor, e.result);
        break;
      }
  } else if (e.tag !== "!") {
    if (Ke.call(e.typeMap[e.kind || "fallback"], e.tag))
      f = e.typeMap[e.kind || "fallback"][e.tag];
    else {
      f = null;
      const E = e.typeMap.multi[e.kind || "fallback"];
      for (let T = 0, A = E.length; T < A; T += 1)
        if (e.tag.slice(0, E[T].tag.length) === E[T].tag) {
          f = E[T];
          break;
        }
    }
    f || k(e, "unknown tag !<" + e.tag + ">"), e.result !== null && f.kind !== e.kind && k(e, "unacceptable node kind for !<" + e.tag + '> tag; it should be "' + f.kind + '", not "' + e.kind + '"'), f.resolve(e.result, e.tag) ? (e.result = f.construct(e.result, e.tag), e.anchor !== null && Mt(e, e.anchor, e.result)) : k(e, "cannot resolve a node with !<" + e.tag + "> explicit tag");
  }
  return e.listener !== null && e.listener("close", e), e.depth -= 1, e.tag !== null || e.anchor !== null || h;
}
function I0(e) {
  const t = e.position;
  let n = !1, r;
  for (e.version = null, e.checkLineBreaks = e.legacy, e.tagMap = /* @__PURE__ */ Object.create(null), e.anchorMap = /* @__PURE__ */ Object.create(null); (r = e.input.charCodeAt(e.position)) !== 0 && (ue(e, !0, -1), r = e.input.charCodeAt(e.position), !(e.lineIndent > 0 || r !== 37)); ) {
    n = !0, r = e.input.charCodeAt(++e.position);
    let i = e.position;
    for (; r !== 0 && !ke(r); )
      r = e.input.charCodeAt(++e.position);
    const o = e.input.slice(i, e.position), s = [];
    for (o.length < 1 && k(e, "directive name must not be less than one character in length"); r !== 0; ) {
      for (; ct(r); )
        r = e.input.charCodeAt(++e.position);
      if (r === 35) {
        do
          r = e.input.charCodeAt(++e.position);
        while (r !== 0 && !it(r));
        break;
      }
      if (it(r)) break;
      for (i = e.position; r !== 0 && !ke(r); )
        r = e.input.charCodeAt(++e.position);
      s.push(e.input.slice(i, e.position));
    }
    r !== 0 && cs(e), Ke.call(Na, o) ? Na[o](e, o, s) : Qr(e, 'unknown document directive "' + o + '"');
  }
  if (ue(e, !0, -1), e.lineIndent === 0 && e.input.charCodeAt(e.position) === 45 && e.input.charCodeAt(e.position + 1) === 45 && e.input.charCodeAt(e.position + 2) === 45 ? (e.position += 3, ue(e, !0, -1)) : n && k(e, "directives end mark is expected"), _n(e, e.lineIndent - 1, Jr, !1, !0), ue(e, !0, -1), e.checkLineBreaks && f0.test(e.input.slice(t, e.position)) && Qr(e, "non-ASCII line breaks are interpreted as content"), e.documents.push(e.result), e.position === e.lineStart && hi(e)) {
    e.input.charCodeAt(e.position) === 46 && (e.position += 3, ue(e, !0, -1));
    return;
  }
  e.position < e.length - 1 && k(e, "end of the stream or a document separator is expected");
}
function Mu(e, t) {
  e = String(e), t = t || {}, e.length !== 0 && (e.charCodeAt(e.length - 1) !== 10 && e.charCodeAt(e.length - 1) !== 13 && (e += `
`), e.charCodeAt(0) === 65279 && (e = e.slice(1)));
  const n = new E0(e, t), r = e.indexOf("\0");
  for (r !== -1 && (n.position = r, k(n, "null byte is not allowed in input")), n.input += "\0"; n.input.charCodeAt(n.position) === 32; )
    n.lineIndent += 1, n.position += 1;
  for (; n.position < n.length - 1; )
    I0(n);
  return n.documents;
}
function D0(e, t, n) {
  t !== null && typeof t == "object" && typeof n > "u" && (n = t, t = null);
  const r = Mu(e, n);
  if (typeof t != "function")
    return r;
  for (let i = 0, o = r.length; i < o; i += 1)
    t(r[i]);
}
function P0(e, t) {
  const n = Mu(e, t);
  if (n.length !== 0) {
    if (n.length === 1)
      return n[0];
    throw new Ru("expected a single document in the stream, but found more");
  }
}
ss.loadAll = D0;
ss.load = P0;
var Bu = {};
const pi = Je, ur = cr, N0 = ls, ju = Object.prototype.toString, Hu = Object.prototype.hasOwnProperty, fs = 65279, F0 = 9, zn = 10, x0 = 13, L0 = 32, U0 = 33, k0 = 34, No = 35, M0 = 37, B0 = 38, j0 = 39, H0 = 42, qu = 44, q0 = 45, Zr = 58, G0 = 61, V0 = 62, W0 = 63, Y0 = 64, Gu = 91, Vu = 93, z0 = 96, Wu = 123, X0 = 124, Yu = 125, $e = {};
$e[0] = "\\0";
$e[7] = "\\a";
$e[8] = "\\b";
$e[9] = "\\t";
$e[10] = "\\n";
$e[11] = "\\v";
$e[12] = "\\f";
$e[13] = "\\r";
$e[27] = "\\e";
$e[34] = '\\"';
$e[92] = "\\\\";
$e[133] = "\\N";
$e[160] = "\\_";
$e[8232] = "\\L";
$e[8233] = "\\P";
const K0 = [
  "y",
  "Y",
  "yes",
  "Yes",
  "YES",
  "on",
  "On",
  "ON",
  "n",
  "N",
  "no",
  "No",
  "NO",
  "off",
  "Off",
  "OFF"
], J0 = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
function Q0(e, t) {
  if (t === null) return {};
  const n = {}, r = Object.keys(t);
  for (let i = 0, o = r.length; i < o; i += 1) {
    let s = r[i], a = String(t[s]);
    s.slice(0, 2) === "!!" && (s = "tag:yaml.org,2002:" + s.slice(2));
    const c = e.compiledTypeMap.fallback[s];
    c && Hu.call(c.styleAliases, a) && (a = c.styleAliases[a]), n[s] = a;
  }
  return n;
}
function Z0(e) {
  let t, n;
  const r = e.toString(16).toUpperCase();
  if (e <= 255)
    t = "x", n = 2;
  else if (e <= 65535)
    t = "u", n = 4;
  else if (e <= 4294967295)
    t = "U", n = 8;
  else
    throw new ur("code point within a string may not be greater than 0xFFFFFFFF");
  return "\\" + t + pi.repeat("0", n - r.length) + r;
}
const eE = 1, Xn = 2;
function tE(e) {
  this.schema = e.schema || N0, this.indent = Math.max(1, e.indent || 2), this.noArrayIndent = e.noArrayIndent || !1, this.skipInvalid = e.skipInvalid || !1, this.flowLevel = pi.isNothing(e.flowLevel) ? -1 : e.flowLevel, this.styleMap = Q0(this.schema, e.styles || null), this.sortKeys = e.sortKeys || !1, this.lineWidth = e.lineWidth || 80, this.noRefs = e.noRefs || !1, this.noCompatMode = e.noCompatMode || !1, this.condenseFlow = e.condenseFlow || !1, this.quotingType = e.quotingType === '"' ? Xn : eE, this.forceQuotes = e.forceQuotes || !1, this.replacer = typeof e.replacer == "function" ? e.replacer : null, this.implicitTypes = this.schema.compiledImplicit, this.explicitTypes = this.schema.compiledExplicit, this.tag = null, this.result = "", this.duplicates = [], this.usedDuplicates = null;
}
function Ua(e, t) {
  const n = pi.repeat(" ", t);
  let r = 0, i = "";
  const o = e.length;
  for (; r < o; ) {
    let s;
    const a = e.indexOf(`
`, r);
    a === -1 ? (s = e.slice(r), r = o) : (s = e.slice(r, a + 1), r = a + 1), s.length && s !== `
` && (i += n), i += s;
  }
  return i;
}
function Fo(e, t) {
  return `
` + pi.repeat(" ", e.indent * t);
}
function nE(e, t) {
  for (let n = 0, r = e.implicitTypes.length; n < r; n += 1)
    if (e.implicitTypes[n].resolve(t))
      return !0;
  return !1;
}
function ei(e) {
  return e === L0 || e === F0;
}
function Kn(e) {
  return e >= 32 && e <= 126 || e >= 161 && e <= 55295 && e !== 8232 && e !== 8233 || e >= 57344 && e <= 65533 && e !== fs || e >= 65536 && e <= 1114111;
}
function ka(e) {
  return Kn(e) && e !== fs && // - b-char
  e !== x0 && e !== zn;
}
function Ma(e, t, n) {
  const r = ka(e), i = r && !ei(e);
  return (
    // ns-plain-safe
    (n ? r : r && // - c-flow-indicator
    e !== qu && e !== Gu && e !== Vu && e !== Wu && e !== Yu) && // ns-plain-char
    e !== No && // false on '#'
    !(t === Zr && !i) || // false on ': '
    ka(t) && !ei(t) && e === No || // change to true on '[^ ]#'
    t === Zr && i
  );
}
function rE(e) {
  return Kn(e) && e !== fs && !ei(e) && // - s-white
  // - (c-indicator ::=
  // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
  e !== q0 && e !== W0 && e !== Zr && e !== qu && e !== Gu && e !== Vu && e !== Wu && e !== Yu && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
  e !== No && e !== B0 && e !== H0 && e !== U0 && e !== X0 && e !== G0 && e !== V0 && e !== j0 && e !== k0 && // | “%” | “@” | “`”)
  e !== M0 && e !== Y0 && e !== z0;
}
function iE(e) {
  return !ei(e) && e !== Zr;
}
function kn(e, t) {
  const n = e.charCodeAt(t);
  let r;
  return n >= 55296 && n <= 56319 && t + 1 < e.length && (r = e.charCodeAt(t + 1), r >= 56320 && r <= 57343) ? (n - 55296) * 1024 + r - 56320 + 65536 : n;
}
function zu(e) {
  return /^\n* /.test(e);
}
const Xu = 1, xo = 2, Ku = 3, Ju = 4, on = 5;
function oE(e, t, n, r, i, o, s, a) {
  let c, h = 0, l = null, f = !1, p = !1;
  const m = r !== -1;
  let w = -1, E = rE(kn(e, 0)) && iE(kn(e, e.length - 1));
  if (t || s)
    for (c = 0; c < e.length; h >= 65536 ? c += 2 : c++) {
      if (h = kn(e, c), !Kn(h))
        return on;
      E = E && Ma(h, l, a), l = h;
    }
  else {
    for (c = 0; c < e.length; h >= 65536 ? c += 2 : c++) {
      if (h = kn(e, c), h === zn)
        f = !0, m && (p = p || // Foldable line = too long, and not more-indented.
        c - w - 1 > r && e[w + 1] !== " ", w = c);
      else if (!Kn(h))
        return on;
      E = E && Ma(h, l, a), l = h;
    }
    p = p || m && c - w - 1 > r && e[w + 1] !== " ";
  }
  return !f && !p ? E && !s && !i(e) ? Xu : o === Xn ? on : xo : n > 9 && zu(e) ? on : s ? o === Xn ? on : xo : p ? Ju : Ku;
}
function sE(e, t, n, r, i) {
  e.dump = function() {
    if (t.length === 0)
      return e.quotingType === Xn ? '""' : "''";
    if (!e.noCompatMode && (K0.indexOf(t) !== -1 || J0.test(t)))
      return e.quotingType === Xn ? '"' + t + '"' : "'" + t + "'";
    const o = e.indent * Math.max(1, n), s = e.lineWidth === -1 ? -1 : Math.max(Math.min(e.lineWidth, 40), e.lineWidth - o), a = r || // No block styles in flow mode.
    e.flowLevel > -1 && n >= e.flowLevel;
    function c(h) {
      return nE(e, h);
    }
    switch (oE(
      t,
      a,
      e.indent,
      s,
      c,
      e.quotingType,
      e.forceQuotes && !r,
      i
    )) {
      case Xu:
        return t;
      case xo:
        return "'" + t.replace(/'/g, "''") + "'";
      case Ku:
        return "|" + Ba(t, e.indent) + ja(Ua(t, o));
      case Ju:
        return ">" + Ba(t, e.indent) + ja(Ua(aE(t, s), o));
      case on:
        return '"' + lE(t) + '"';
      default:
        throw new ur("impossible error: invalid scalar style");
    }
  }();
}
function Ba(e, t) {
  const n = zu(e) ? String(t) : "", r = e[e.length - 1] === `
`, o = r && (e[e.length - 2] === `
` || e === `
`) ? "+" : r ? "" : "-";
  return n + o + `
`;
}
function ja(e) {
  return e[e.length - 1] === `
` ? e.slice(0, -1) : e;
}
function aE(e, t) {
  const n = /(\n+)([^\n]*)/g;
  let r = function() {
    let a = e.indexOf(`
`);
    return a = a !== -1 ? a : e.length, n.lastIndex = a, Ha(e.slice(0, a), t);
  }(), i = e[0] === `
` || e[0] === " ", o, s;
  for (; s = n.exec(e); ) {
    const a = s[1], c = s[2];
    o = c[0] === " ", r += a + (!i && !o && c !== "" ? `
` : "") + Ha(c, t), i = o;
  }
  return r;
}
function Ha(e, t) {
  if (e === "" || e[0] === " ") return e;
  const n = / [^ ]/g;
  let r, i = 0, o, s = 0, a = 0, c = "";
  for (; r = n.exec(e); )
    a = r.index, a - i > t && (o = s > i ? s : a, c += `
` + e.slice(i, o), i = o + 1), s = a;
  return c += `
`, e.length - i > t && s > i ? c += e.slice(i, s) + `
` + e.slice(s + 1) : c += e.slice(i), c.slice(1);
}
function lE(e) {
  let t = "", n = 0;
  for (let r = 0; r < e.length; n >= 65536 ? r += 2 : r++) {
    n = kn(e, r);
    const i = $e[n];
    !i && Kn(n) ? (t += e[r], n >= 65536 && (t += e[r + 1])) : t += i || Z0(n);
  }
  return t;
}
function cE(e, t, n) {
  let r = "";
  const i = e.tag;
  for (let o = 0, s = n.length; o < s; o += 1) {
    let a = n[o];
    e.replacer && (a = e.replacer.call(n, String(o), a)), (ut(e, t, a, !1, !1) || typeof a > "u" && ut(e, t, null, !1, !1)) && (r !== "" && (r += "," + (e.condenseFlow ? "" : " ")), r += e.dump);
  }
  e.tag = i, e.dump = "[" + r + "]";
}
function qa(e, t, n, r) {
  let i = "";
  const o = e.tag;
  for (let s = 0, a = n.length; s < a; s += 1) {
    let c = n[s];
    e.replacer && (c = e.replacer.call(n, String(s), c)), (ut(e, t + 1, c, !0, !0, !1, !0) || typeof c > "u" && ut(e, t + 1, null, !0, !0, !1, !0)) && ((!r || i !== "") && (i += Fo(e, t)), e.dump && zn === e.dump.charCodeAt(0) ? i += "-" : i += "- ", i += e.dump);
  }
  e.tag = o, e.dump = i || "[]";
}
function uE(e, t, n) {
  let r = "";
  const i = e.tag, o = Object.keys(n);
  for (let s = 0, a = o.length; s < a; s += 1) {
    let c = "";
    r !== "" && (c += ", "), e.condenseFlow && (c += '"');
    const h = o[s];
    let l = n[h];
    e.replacer && (l = e.replacer.call(n, h, l)), ut(e, t, h, !1, !1) && (e.dump.length > 1024 && (c += "? "), c += e.dump + (e.condenseFlow ? '"' : "") + ":" + (e.condenseFlow ? "" : " "), ut(e, t, l, !1, !1) && (c += e.dump, r += c));
  }
  e.tag = i, e.dump = "{" + r + "}";
}
function fE(e, t, n, r) {
  let i = "";
  const o = e.tag, s = Object.keys(n);
  if (e.sortKeys === !0)
    s.sort();
  else if (typeof e.sortKeys == "function")
    s.sort(e.sortKeys);
  else if (e.sortKeys)
    throw new ur("sortKeys must be a boolean or a function");
  for (let a = 0, c = s.length; a < c; a += 1) {
    let h = "";
    (!r || i !== "") && (h += Fo(e, t));
    const l = s[a];
    let f = n[l];
    if (e.replacer && (f = e.replacer.call(n, l, f)), !ut(e, t + 1, l, !0, !0, !0))
      continue;
    const p = e.tag !== null && e.tag !== "?" || e.dump && e.dump.length > 1024;
    p && (e.dump && zn === e.dump.charCodeAt(0) ? h += "?" : h += "? "), h += e.dump, p && (h += Fo(e, t)), ut(e, t + 1, f, !0, p) && (e.dump && zn === e.dump.charCodeAt(0) ? h += ":" : h += ": ", h += e.dump, i += h);
  }
  e.tag = o, e.dump = i || "{}";
}
function Ga(e, t, n) {
  const r = n ? e.explicitTypes : e.implicitTypes;
  for (let i = 0, o = r.length; i < o; i += 1) {
    const s = r[i];
    if ((s.instanceOf || s.predicate) && (!s.instanceOf || typeof t == "object" && t instanceof s.instanceOf) && (!s.predicate || s.predicate(t))) {
      if (n ? s.multi && s.representName ? e.tag = s.representName(t) : e.tag = s.tag : e.tag = "?", s.represent) {
        const a = e.styleMap[s.tag] || s.defaultStyle;
        let c;
        if (ju.call(s.represent) === "[object Function]")
          c = s.represent(t, a);
        else if (Hu.call(s.represent, a))
          c = s.represent[a](t, a);
        else
          throw new ur("!<" + s.tag + '> tag resolver accepts not "' + a + '" style');
        e.dump = c;
      }
      return !0;
    }
  }
  return !1;
}
function ut(e, t, n, r, i, o, s) {
  e.tag = null, e.dump = n, Ga(e, n, !1) || Ga(e, n, !0);
  const a = ju.call(e.dump), c = r;
  r && (r = e.flowLevel < 0 || e.flowLevel > t);
  const h = a === "[object Object]" || a === "[object Array]";
  let l, f;
  if (h && (l = e.duplicates.indexOf(n), f = l !== -1), (e.tag !== null && e.tag !== "?" || f || e.indent !== 2 && t > 0) && (i = !1), f && e.usedDuplicates[l])
    e.dump = "*ref_" + l;
  else {
    if (h && f && !e.usedDuplicates[l] && (e.usedDuplicates[l] = !0), a === "[object Object]")
      r && Object.keys(e.dump).length !== 0 ? (fE(e, t, e.dump, i), f && (e.dump = "&ref_" + l + e.dump)) : (uE(e, t, e.dump), f && (e.dump = "&ref_" + l + " " + e.dump));
    else if (a === "[object Array]")
      r && e.dump.length !== 0 ? (e.noArrayIndent && !s && t > 0 ? qa(e, t - 1, e.dump, i) : qa(e, t, e.dump, i), f && (e.dump = "&ref_" + l + e.dump)) : (cE(e, t, e.dump), f && (e.dump = "&ref_" + l + " " + e.dump));
    else if (a === "[object String]")
      e.tag !== "?" && sE(e, e.dump, t, o, c);
    else {
      if (a === "[object Undefined]")
        return !1;
      if (e.skipInvalid) return !1;
      throw new ur("unacceptable kind of an object to dump " + a);
    }
    if (e.tag !== null && e.tag !== "?") {
      let p = encodeURI(
        e.tag[0] === "!" ? e.tag.slice(1) : e.tag
      ).replace(/!/g, "%21");
      e.tag[0] === "!" ? p = "!" + p : p.slice(0, 18) === "tag:yaml.org,2002:" ? p = "!!" + p.slice(18) : p = "!<" + p + ">", e.dump = p + " " + e.dump;
    }
  }
  return !0;
}
function dE(e, t) {
  const n = [], r = [];
  Lo(e, n, r);
  const i = r.length;
  for (let o = 0; o < i; o += 1)
    t.duplicates.push(n[r[o]]);
  t.usedDuplicates = new Array(i);
}
function Lo(e, t, n) {
  if (e !== null && typeof e == "object") {
    const r = t.indexOf(e);
    if (r !== -1)
      n.indexOf(r) === -1 && n.push(r);
    else if (t.push(e), Array.isArray(e))
      for (let i = 0, o = e.length; i < o; i += 1)
        Lo(e[i], t, n);
    else {
      const i = Object.keys(e);
      for (let o = 0, s = i.length; o < s; o += 1)
        Lo(e[i[o]], t, n);
    }
  }
}
function hE(e, t) {
  t = t || {};
  const n = new tE(t);
  n.noRefs || dE(e, n);
  let r = e;
  return n.replacer && (r = n.replacer.call({ "": r }, "", r)), ut(n, 0, r, !0, !0) ? n.dump + `
` : "";
}
Bu.dump = hE;
const Qu = ss, pE = Bu;
function ds(e, t) {
  return function() {
    throw new Error("Function yaml." + e + " is removed in js-yaml 4. Use yaml." + t + " instead, which is now safe by default.");
  };
}
ve.Type = Fe;
ve.Schema = lu;
ve.FAILSAFE_SCHEMA = du;
ve.JSON_SCHEMA = yu;
ve.CORE_SCHEMA = wu;
ve.DEFAULT_SCHEMA = ls;
ve.load = Qu.load;
ve.loadAll = Qu.loadAll;
ve.dump = pE.dump;
ve.YAMLException = cr;
ve.types = {
  binary: Su,
  float: Eu,
  map: fu,
  null: hu,
  pairs: Cu,
  set: $u,
  timestamp: Tu,
  bool: pu,
  int: mu,
  merge: Au,
  omap: bu,
  seq: uu,
  str: cu
};
ve.safeLoad = ds("safeLoad", "load");
ve.safeLoadAll = ds("safeLoadAll", "loadAll");
ve.safeDump = ds("safeDump", "dump");
var mi = {};
Object.defineProperty(mi, "__esModule", { value: !0 });
mi.Lazy = void 0;
class mE {
  constructor(t) {
    this._value = null, this.creator = t;
  }
  get hasValue() {
    return this.creator == null;
  }
  get value() {
    if (this.creator == null)
      return this._value;
    const t = this.creator();
    return this.value = t, t;
  }
  set value(t) {
    this._value = t, this.creator = null;
  }
}
mi.Lazy = mE;
var Uo = { exports: {} };
const gE = "2.0.0", Zu = 256, EE = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
9007199254740991, yE = 16, wE = Zu - 6, _E = [
  "major",
  "premajor",
  "minor",
  "preminor",
  "patch",
  "prepatch",
  "prerelease"
];
var gi = {
  MAX_LENGTH: Zu,
  MAX_SAFE_COMPONENT_LENGTH: yE,
  MAX_SAFE_BUILD_LENGTH: wE,
  MAX_SAFE_INTEGER: EE,
  RELEASE_TYPES: _E,
  SEMVER_SPEC_VERSION: gE,
  FLAG_INCLUDE_PRERELEASE: 1,
  FLAG_LOOSE: 2
};
const vE = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...e) => console.error("SEMVER", ...e) : () => {
};
var Ei = vE;
(function(e, t) {
  const {
    MAX_SAFE_COMPONENT_LENGTH: n,
    MAX_SAFE_BUILD_LENGTH: r,
    MAX_LENGTH: i
  } = gi, o = Ei;
  t = e.exports = {};
  const s = t.re = [], a = t.safeRe = [], c = t.src = [], h = t.safeSrc = [], l = t.t = {};
  let f = 0;
  const p = "[a-zA-Z0-9-]", m = [
    ["\\s", 1],
    ["\\d", i],
    [p, r]
  ], w = (T) => {
    for (const [A, b] of m)
      T = T.split(`${A}*`).join(`${A}{0,${b}}`).split(`${A}+`).join(`${A}{1,${b}}`);
    return T;
  }, E = (T, A, b) => {
    const I = w(A), N = f++;
    o(T, N, A), l[T] = N, c[N] = A, h[N] = I, s[N] = new RegExp(A, b ? "g" : void 0), a[N] = new RegExp(I, b ? "g" : void 0);
  };
  E("NUMERICIDENTIFIER", "0|[1-9]\\d*"), E("NUMERICIDENTIFIERLOOSE", "\\d+"), E("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${p}*`), E("MAINVERSION", `(${c[l.NUMERICIDENTIFIER]})\\.(${c[l.NUMERICIDENTIFIER]})\\.(${c[l.NUMERICIDENTIFIER]})`), E("MAINVERSIONLOOSE", `(${c[l.NUMERICIDENTIFIERLOOSE]})\\.(${c[l.NUMERICIDENTIFIERLOOSE]})\\.(${c[l.NUMERICIDENTIFIERLOOSE]})`), E("PRERELEASEIDENTIFIER", `(?:${c[l.NONNUMERICIDENTIFIER]}|${c[l.NUMERICIDENTIFIER]})`), E("PRERELEASEIDENTIFIERLOOSE", `(?:${c[l.NONNUMERICIDENTIFIER]}|${c[l.NUMERICIDENTIFIERLOOSE]})`), E("PRERELEASE", `(?:-(${c[l.PRERELEASEIDENTIFIER]}(?:\\.${c[l.PRERELEASEIDENTIFIER]})*))`), E("PRERELEASELOOSE", `(?:-?(${c[l.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[l.PRERELEASEIDENTIFIERLOOSE]})*))`), E("BUILDIDENTIFIER", `${p}+`), E("BUILD", `(?:\\+(${c[l.BUILDIDENTIFIER]}(?:\\.${c[l.BUILDIDENTIFIER]})*))`), E("FULLPLAIN", `v?${c[l.MAINVERSION]}${c[l.PRERELEASE]}?${c[l.BUILD]}?`), E("FULL", `^${c[l.FULLPLAIN]}$`), E("LOOSEPLAIN", `[v=\\s]*${c[l.MAINVERSIONLOOSE]}${c[l.PRERELEASELOOSE]}?${c[l.BUILD]}?`), E("LOOSE", `^${c[l.LOOSEPLAIN]}$`), E("GTLT", "((?:<|>)?=?)"), E("XRANGEIDENTIFIERLOOSE", `${c[l.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), E("XRANGEIDENTIFIER", `${c[l.NUMERICIDENTIFIER]}|x|X|\\*`), E("XRANGEPLAIN", `[v=\\s]*(${c[l.XRANGEIDENTIFIER]})(?:\\.(${c[l.XRANGEIDENTIFIER]})(?:\\.(${c[l.XRANGEIDENTIFIER]})(?:${c[l.PRERELEASE]})?${c[l.BUILD]}?)?)?`), E("XRANGEPLAINLOOSE", `[v=\\s]*(${c[l.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[l.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[l.XRANGEIDENTIFIERLOOSE]})(?:${c[l.PRERELEASELOOSE]})?${c[l.BUILD]}?)?)?`), E("XRANGE", `^${c[l.GTLT]}\\s*${c[l.XRANGEPLAIN]}$`), E("XRANGELOOSE", `^${c[l.GTLT]}\\s*${c[l.XRANGEPLAINLOOSE]}$`), E("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), E("COERCE", `${c[l.COERCEPLAIN]}(?:$|[^\\d])`), E("COERCEFULL", c[l.COERCEPLAIN] + `(?:${c[l.PRERELEASE]})?(?:${c[l.BUILD]})?(?:$|[^\\d])`), E("COERCERTL", c[l.COERCE], !0), E("COERCERTLFULL", c[l.COERCEFULL], !0), E("LONETILDE", "(?:~>?)"), E("TILDETRIM", `(\\s*)${c[l.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", E("TILDE", `^${c[l.LONETILDE]}${c[l.XRANGEPLAIN]}$`), E("TILDELOOSE", `^${c[l.LONETILDE]}${c[l.XRANGEPLAINLOOSE]}$`), E("LONECARET", "(?:\\^)"), E("CARETTRIM", `(\\s*)${c[l.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", E("CARET", `^${c[l.LONECARET]}${c[l.XRANGEPLAIN]}$`), E("CARETLOOSE", `^${c[l.LONECARET]}${c[l.XRANGEPLAINLOOSE]}$`), E("COMPARATORLOOSE", `^${c[l.GTLT]}\\s*(${c[l.LOOSEPLAIN]})$|^$`), E("COMPARATOR", `^${c[l.GTLT]}\\s*(${c[l.FULLPLAIN]})$|^$`), E("COMPARATORTRIM", `(\\s*)${c[l.GTLT]}\\s*(${c[l.LOOSEPLAIN]}|${c[l.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", E("HYPHENRANGE", `^\\s*(${c[l.XRANGEPLAIN]})\\s+-\\s+(${c[l.XRANGEPLAIN]})\\s*$`), E("HYPHENRANGELOOSE", `^\\s*(${c[l.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[l.XRANGEPLAINLOOSE]})\\s*$`), E("STAR", "(<|>)?=?\\s*\\*"), E("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), E("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
})(Uo, Uo.exports);
var fr = Uo.exports;
const TE = Object.freeze({ loose: !0 }), AE = Object.freeze({}), SE = (e) => e ? typeof e != "object" ? TE : e : AE;
var hs = SE;
const Va = /^[0-9]+$/, ef = (e, t) => {
  if (typeof e == "number" && typeof t == "number")
    return e === t ? 0 : e < t ? -1 : 1;
  const n = Va.test(e), r = Va.test(t);
  return n && r && (e = +e, t = +t), e === t ? 0 : n && !r ? -1 : r && !n ? 1 : e < t ? -1 : 1;
}, bE = (e, t) => ef(t, e);
var tf = {
  compareIdentifiers: ef,
  rcompareIdentifiers: bE
};
const Dr = Ei, { MAX_LENGTH: Wa, MAX_SAFE_INTEGER: Pr } = gi, { safeRe: Nr, t: Fr } = fr, CE = hs, { compareIdentifiers: Ji } = tf;
let $E = class nt {
  constructor(t, n) {
    if (n = CE(n), t instanceof nt) {
      if (t.loose === !!n.loose && t.includePrerelease === !!n.includePrerelease)
        return t;
      t = t.version;
    } else if (typeof t != "string")
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof t}".`);
    if (t.length > Wa)
      throw new TypeError(
        `version is longer than ${Wa} characters`
      );
    Dr("SemVer", t, n), this.options = n, this.loose = !!n.loose, this.includePrerelease = !!n.includePrerelease;
    const r = t.trim().match(n.loose ? Nr[Fr.LOOSE] : Nr[Fr.FULL]);
    if (!r)
      throw new TypeError(`Invalid Version: ${t}`);
    if (this.raw = t, this.major = +r[1], this.minor = +r[2], this.patch = +r[3], this.major > Pr || this.major < 0)
      throw new TypeError("Invalid major version");
    if (this.minor > Pr || this.minor < 0)
      throw new TypeError("Invalid minor version");
    if (this.patch > Pr || this.patch < 0)
      throw new TypeError("Invalid patch version");
    r[4] ? this.prerelease = r[4].split(".").map((i) => {
      if (/^[0-9]+$/.test(i)) {
        const o = +i;
        if (o >= 0 && o < Pr)
          return o;
      }
      return i;
    }) : this.prerelease = [], this.build = r[5] ? r[5].split(".") : [], this.format();
  }
  format() {
    return this.version = `${this.major}.${this.minor}.${this.patch}`, this.prerelease.length && (this.version += `-${this.prerelease.join(".")}`), this.version;
  }
  toString() {
    return this.version;
  }
  compare(t) {
    if (Dr("SemVer.compare", this.version, this.options, t), !(t instanceof nt)) {
      if (typeof t == "string" && t === this.version)
        return 0;
      t = new nt(t, this.options);
    }
    return t.version === this.version ? 0 : this.compareMain(t) || this.comparePre(t);
  }
  compareMain(t) {
    return t instanceof nt || (t = new nt(t, this.options)), this.major < t.major ? -1 : this.major > t.major ? 1 : this.minor < t.minor ? -1 : this.minor > t.minor ? 1 : this.patch < t.patch ? -1 : this.patch > t.patch ? 1 : 0;
  }
  comparePre(t) {
    if (t instanceof nt || (t = new nt(t, this.options)), this.prerelease.length && !t.prerelease.length)
      return -1;
    if (!this.prerelease.length && t.prerelease.length)
      return 1;
    if (!this.prerelease.length && !t.prerelease.length)
      return 0;
    let n = 0;
    do {
      const r = this.prerelease[n], i = t.prerelease[n];
      if (Dr("prerelease compare", n, r, i), r === void 0 && i === void 0)
        return 0;
      if (i === void 0)
        return 1;
      if (r === void 0)
        return -1;
      if (r === i)
        continue;
      return Ji(r, i);
    } while (++n);
  }
  compareBuild(t) {
    t instanceof nt || (t = new nt(t, this.options));
    let n = 0;
    do {
      const r = this.build[n], i = t.build[n];
      if (Dr("build compare", n, r, i), r === void 0 && i === void 0)
        return 0;
      if (i === void 0)
        return 1;
      if (r === void 0)
        return -1;
      if (r === i)
        continue;
      return Ji(r, i);
    } while (++n);
  }
  // preminor will bump the version up to the next minor release, and immediately
  // down to pre-release. premajor and prepatch work the same way.
  inc(t, n, r) {
    if (t.startsWith("pre")) {
      if (!n && r === !1)
        throw new Error("invalid increment argument: identifier is empty");
      if (n) {
        const i = `-${n}`.match(this.options.loose ? Nr[Fr.PRERELEASELOOSE] : Nr[Fr.PRERELEASE]);
        if (!i || i[1] !== n)
          throw new Error(`invalid identifier: ${n}`);
      }
    }
    switch (t) {
      case "premajor":
        this.prerelease.length = 0, this.patch = 0, this.minor = 0, this.major++, this.inc("pre", n, r);
        break;
      case "preminor":
        this.prerelease.length = 0, this.patch = 0, this.minor++, this.inc("pre", n, r);
        break;
      case "prepatch":
        this.prerelease.length = 0, this.inc("patch", n, r), this.inc("pre", n, r);
        break;
      case "prerelease":
        this.prerelease.length === 0 && this.inc("patch", n, r), this.inc("pre", n, r);
        break;
      case "release":
        if (this.prerelease.length === 0)
          throw new Error(`version ${this.raw} is not a prerelease`);
        this.prerelease.length = 0;
        break;
      case "major":
        (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) && this.major++, this.minor = 0, this.patch = 0, this.prerelease = [];
        break;
      case "minor":
        (this.patch !== 0 || this.prerelease.length === 0) && this.minor++, this.patch = 0, this.prerelease = [];
        break;
      case "patch":
        this.prerelease.length === 0 && this.patch++, this.prerelease = [];
        break;
      case "pre": {
        const i = Number(r) ? 1 : 0;
        if (this.prerelease.length === 0)
          this.prerelease = [i];
        else {
          let o = this.prerelease.length;
          for (; --o >= 0; )
            typeof this.prerelease[o] == "number" && (this.prerelease[o]++, o = -2);
          if (o === -1) {
            if (n === this.prerelease.join(".") && r === !1)
              throw new Error("invalid increment argument: identifier already exists");
            this.prerelease.push(i);
          }
        }
        if (n) {
          let o = [n, i];
          r === !1 && (o = [n]), Ji(this.prerelease[0], n) === 0 ? isNaN(this.prerelease[1]) && (this.prerelease = o) : this.prerelease = o;
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${t}`);
    }
    return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
  }
};
var xe = $E;
const Ya = xe, RE = (e, t, n = !1) => {
  if (e instanceof Ya)
    return e;
  try {
    return new Ya(e, t);
  } catch (r) {
    if (!n)
      return null;
    throw r;
  }
};
var An = RE;
const OE = An, IE = (e, t) => {
  const n = OE(e, t);
  return n ? n.version : null;
};
var DE = IE;
const PE = An, NE = (e, t) => {
  const n = PE(e.trim().replace(/^[=v]+/, ""), t);
  return n ? n.version : null;
};
var FE = NE;
const za = xe, xE = (e, t, n, r, i) => {
  typeof n == "string" && (i = r, r = n, n = void 0);
  try {
    return new za(
      e instanceof za ? e.version : e,
      n
    ).inc(t, r, i).version;
  } catch {
    return null;
  }
};
var LE = xE;
const Xa = An, UE = (e, t) => {
  const n = Xa(e, null, !0), r = Xa(t, null, !0), i = n.compare(r);
  if (i === 0)
    return null;
  const o = i > 0, s = o ? n : r, a = o ? r : n, c = !!s.prerelease.length;
  if (!!a.prerelease.length && !c) {
    if (!a.patch && !a.minor)
      return "major";
    if (a.compareMain(s) === 0)
      return a.minor && !a.patch ? "minor" : "patch";
  }
  const l = c ? "pre" : "";
  return n.major !== r.major ? l + "major" : n.minor !== r.minor ? l + "minor" : n.patch !== r.patch ? l + "patch" : "prerelease";
};
var kE = UE;
const ME = xe, BE = (e, t) => new ME(e, t).major;
var jE = BE;
const HE = xe, qE = (e, t) => new HE(e, t).minor;
var GE = qE;
const VE = xe, WE = (e, t) => new VE(e, t).patch;
var YE = WE;
const zE = An, XE = (e, t) => {
  const n = zE(e, t);
  return n && n.prerelease.length ? n.prerelease : null;
};
var KE = XE;
const Ka = xe, JE = (e, t, n) => new Ka(e, n).compare(new Ka(t, n));
var Qe = JE;
const QE = Qe, ZE = (e, t, n) => QE(t, e, n);
var ey = ZE;
const ty = Qe, ny = (e, t) => ty(e, t, !0);
var ry = ny;
const Ja = xe, iy = (e, t, n) => {
  const r = new Ja(e, n), i = new Ja(t, n);
  return r.compare(i) || r.compareBuild(i);
};
var ps = iy;
const oy = ps, sy = (e, t) => e.sort((n, r) => oy(n, r, t));
var ay = sy;
const ly = ps, cy = (e, t) => e.sort((n, r) => ly(r, n, t));
var uy = cy;
const fy = Qe, dy = (e, t, n) => fy(e, t, n) > 0;
var yi = dy;
const hy = Qe, py = (e, t, n) => hy(e, t, n) < 0;
var ms = py;
const my = Qe, gy = (e, t, n) => my(e, t, n) === 0;
var nf = gy;
const Ey = Qe, yy = (e, t, n) => Ey(e, t, n) !== 0;
var rf = yy;
const wy = Qe, _y = (e, t, n) => wy(e, t, n) >= 0;
var gs = _y;
const vy = Qe, Ty = (e, t, n) => vy(e, t, n) <= 0;
var Es = Ty;
const Ay = nf, Sy = rf, by = yi, Cy = gs, $y = ms, Ry = Es, Oy = (e, t, n, r) => {
  switch (t) {
    case "===":
      return typeof e == "object" && (e = e.version), typeof n == "object" && (n = n.version), e === n;
    case "!==":
      return typeof e == "object" && (e = e.version), typeof n == "object" && (n = n.version), e !== n;
    case "":
    case "=":
    case "==":
      return Ay(e, n, r);
    case "!=":
      return Sy(e, n, r);
    case ">":
      return by(e, n, r);
    case ">=":
      return Cy(e, n, r);
    case "<":
      return $y(e, n, r);
    case "<=":
      return Ry(e, n, r);
    default:
      throw new TypeError(`Invalid operator: ${t}`);
  }
};
var of = Oy;
const Iy = xe, Dy = An, { safeRe: xr, t: Lr } = fr, Py = (e, t) => {
  if (e instanceof Iy)
    return e;
  if (typeof e == "number" && (e = String(e)), typeof e != "string")
    return null;
  t = t || {};
  let n = null;
  if (!t.rtl)
    n = e.match(t.includePrerelease ? xr[Lr.COERCEFULL] : xr[Lr.COERCE]);
  else {
    const c = t.includePrerelease ? xr[Lr.COERCERTLFULL] : xr[Lr.COERCERTL];
    let h;
    for (; (h = c.exec(e)) && (!n || n.index + n[0].length !== e.length); )
      (!n || h.index + h[0].length !== n.index + n[0].length) && (n = h), c.lastIndex = h.index + h[1].length + h[2].length;
    c.lastIndex = -1;
  }
  if (n === null)
    return null;
  const r = n[2], i = n[3] || "0", o = n[4] || "0", s = t.includePrerelease && n[5] ? `-${n[5]}` : "", a = t.includePrerelease && n[6] ? `+${n[6]}` : "";
  return Dy(`${r}.${i}.${o}${s}${a}`, t);
};
var Ny = Py;
class Fy {
  constructor() {
    this.max = 1e3, this.map = /* @__PURE__ */ new Map();
  }
  get(t) {
    const n = this.map.get(t);
    if (n !== void 0)
      return this.map.delete(t), this.map.set(t, n), n;
  }
  delete(t) {
    return this.map.delete(t);
  }
  set(t, n) {
    if (!this.delete(t) && n !== void 0) {
      if (this.map.size >= this.max) {
        const i = this.map.keys().next().value;
        this.delete(i);
      }
      this.map.set(t, n);
    }
    return this;
  }
}
var xy = Fy, Qi, Qa;
function Ze() {
  if (Qa) return Qi;
  Qa = 1;
  const e = /\s+/g;
  class t {
    constructor(R, P) {
      if (P = i(P), R instanceof t)
        return R.loose === !!P.loose && R.includePrerelease === !!P.includePrerelease ? R : new t(R.raw, P);
      if (R instanceof o)
        return this.raw = R.value, this.set = [[R]], this.formatted = void 0, this;
      if (this.options = P, this.loose = !!P.loose, this.includePrerelease = !!P.includePrerelease, this.raw = R.trim().replace(e, " "), this.set = this.raw.split("||").map(($) => this.parseRange($.trim())).filter(($) => $.length), !this.set.length)
        throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
      if (this.set.length > 1) {
        const $ = this.set[0];
        if (this.set = this.set.filter((F) => !E(F[0])), this.set.length === 0)
          this.set = [$];
        else if (this.set.length > 1) {
          for (const F of this.set)
            if (F.length === 1 && T(F[0])) {
              this.set = [F];
              break;
            }
        }
      }
      this.formatted = void 0;
    }
    get range() {
      if (this.formatted === void 0) {
        this.formatted = "";
        for (let R = 0; R < this.set.length; R++) {
          R > 0 && (this.formatted += "||");
          const P = this.set[R];
          for (let $ = 0; $ < P.length; $++)
            $ > 0 && (this.formatted += " "), this.formatted += P[$].toString().trim();
        }
      }
      return this.formatted;
    }
    format() {
      return this.range;
    }
    toString() {
      return this.range;
    }
    parseRange(R) {
      const $ = ((this.options.includePrerelease && m) | (this.options.loose && w)) + ":" + R, F = r.get($);
      if (F)
        return F;
      const D = this.options.loose, M = D ? c[h.HYPHENRANGELOOSE] : c[h.HYPHENRANGE];
      R = R.replace(M, W(this.options.includePrerelease)), s("hyphen replace", R), R = R.replace(c[h.COMPARATORTRIM], l), s("comparator trim", R), R = R.replace(c[h.TILDETRIM], f), s("tilde trim", R), R = R.replace(c[h.CARETTRIM], p), s("caret trim", R);
      let Y = R.split(" ").map((B) => b(B, this.options)).join(" ").split(/\s+/).map((B) => H(B, this.options));
      D && (Y = Y.filter((B) => (s("loose invalid filter", B, this.options), !!B.match(c[h.COMPARATORLOOSE])))), s("range list", Y);
      const x = /* @__PURE__ */ new Map(), Q = Y.map((B) => new o(B, this.options));
      for (const B of Q) {
        if (E(B))
          return [B];
        x.set(B.value, B);
      }
      x.size > 1 && x.has("") && x.delete("");
      const de = [...x.values()];
      return r.set($, de), de;
    }
    intersects(R, P) {
      if (!(R instanceof t))
        throw new TypeError("a Range is required");
      return this.set.some(($) => A($, P) && R.set.some((F) => A(F, P) && $.every((D) => F.every((M) => D.intersects(M, P)))));
    }
    // if ANY of the sets match ALL of its comparators, then pass
    test(R) {
      if (!R)
        return !1;
      if (typeof R == "string")
        try {
          R = new a(R, this.options);
        } catch {
          return !1;
        }
      for (let P = 0; P < this.set.length; P++)
        if (re(this.set[P], R, this.options))
          return !0;
      return !1;
    }
  }
  Qi = t;
  const n = xy, r = new n(), i = hs, o = wi(), s = Ei, a = xe, {
    safeRe: c,
    t: h,
    comparatorTrimReplace: l,
    tildeTrimReplace: f,
    caretTrimReplace: p
  } = fr, { FLAG_INCLUDE_PRERELEASE: m, FLAG_LOOSE: w } = gi, E = (O) => O.value === "<0.0.0-0", T = (O) => O.value === "", A = (O, R) => {
    let P = !0;
    const $ = O.slice();
    let F = $.pop();
    for (; P && $.length; )
      P = $.every((D) => F.intersects(D, R)), F = $.pop();
    return P;
  }, b = (O, R) => (O = O.replace(c[h.BUILD], ""), s("comp", O, R), O = V(O, R), s("caret", O), O = N(O, R), s("tildes", O), O = K(O, R), s("xrange", O), O = y(O, R), s("stars", O), O), I = (O) => !O || O.toLowerCase() === "x" || O === "*", N = (O, R) => O.trim().split(/\s+/).map((P) => j(P, R)).join(" "), j = (O, R) => {
    const P = R.loose ? c[h.TILDELOOSE] : c[h.TILDE];
    return O.replace(P, ($, F, D, M, Y) => {
      s("tilde", O, $, F, D, M, Y);
      let x;
      return I(F) ? x = "" : I(D) ? x = `>=${F}.0.0 <${+F + 1}.0.0-0` : I(M) ? x = `>=${F}.${D}.0 <${F}.${+D + 1}.0-0` : Y ? (s("replaceTilde pr", Y), x = `>=${F}.${D}.${M}-${Y} <${F}.${+D + 1}.0-0`) : x = `>=${F}.${D}.${M} <${F}.${+D + 1}.0-0`, s("tilde return", x), x;
    });
  }, V = (O, R) => O.trim().split(/\s+/).map((P) => X(P, R)).join(" "), X = (O, R) => {
    s("caret", O, R);
    const P = R.loose ? c[h.CARETLOOSE] : c[h.CARET], $ = R.includePrerelease ? "-0" : "";
    return O.replace(P, (F, D, M, Y, x) => {
      s("caret", O, F, D, M, Y, x);
      let Q;
      return I(D) ? Q = "" : I(M) ? Q = `>=${D}.0.0${$} <${+D + 1}.0.0-0` : I(Y) ? D === "0" ? Q = `>=${D}.${M}.0${$} <${D}.${+M + 1}.0-0` : Q = `>=${D}.${M}.0${$} <${+D + 1}.0.0-0` : x ? (s("replaceCaret pr", x), D === "0" ? M === "0" ? Q = `>=${D}.${M}.${Y}-${x} <${D}.${M}.${+Y + 1}-0` : Q = `>=${D}.${M}.${Y}-${x} <${D}.${+M + 1}.0-0` : Q = `>=${D}.${M}.${Y}-${x} <${+D + 1}.0.0-0`) : (s("no pr"), D === "0" ? M === "0" ? Q = `>=${D}.${M}.${Y}${$} <${D}.${M}.${+Y + 1}-0` : Q = `>=${D}.${M}.${Y}${$} <${D}.${+M + 1}.0-0` : Q = `>=${D}.${M}.${Y} <${+D + 1}.0.0-0`), s("caret return", Q), Q;
    });
  }, K = (O, R) => (s("replaceXRanges", O, R), O.split(/\s+/).map((P) => L(P, R)).join(" ")), L = (O, R) => {
    O = O.trim();
    const P = R.loose ? c[h.XRANGELOOSE] : c[h.XRANGE];
    return O.replace(P, ($, F, D, M, Y, x) => {
      s("xRange", O, $, F, D, M, Y, x);
      const Q = I(D), de = Q || I(M), B = de || I(Y), Te = B;
      return F === "=" && Te && (F = ""), x = R.includePrerelease ? "-0" : "", Q ? F === ">" || F === "<" ? $ = "<0.0.0-0" : $ = "*" : F && Te ? (de && (M = 0), Y = 0, F === ">" ? (F = ">=", de ? (D = +D + 1, M = 0, Y = 0) : (M = +M + 1, Y = 0)) : F === "<=" && (F = "<", de ? D = +D + 1 : M = +M + 1), F === "<" && (x = "-0"), $ = `${F + D}.${M}.${Y}${x}`) : de ? $ = `>=${D}.0.0${x} <${+D + 1}.0.0-0` : B && ($ = `>=${D}.${M}.0${x} <${D}.${+M + 1}.0-0`), s("xRange return", $), $;
    });
  }, y = (O, R) => (s("replaceStars", O, R), O.trim().replace(c[h.STAR], "")), H = (O, R) => (s("replaceGTE0", O, R), O.trim().replace(c[R.includePrerelease ? h.GTE0PRE : h.GTE0], "")), W = (O) => (R, P, $, F, D, M, Y, x, Q, de, B, Te) => (I($) ? P = "" : I(F) ? P = `>=${$}.0.0${O ? "-0" : ""}` : I(D) ? P = `>=${$}.${F}.0${O ? "-0" : ""}` : M ? P = `>=${P}` : P = `>=${P}${O ? "-0" : ""}`, I(Q) ? x = "" : I(de) ? x = `<${+Q + 1}.0.0-0` : I(B) ? x = `<${Q}.${+de + 1}.0-0` : Te ? x = `<=${Q}.${de}.${B}-${Te}` : O ? x = `<${Q}.${de}.${+B + 1}-0` : x = `<=${x}`, `${P} ${x}`.trim()), re = (O, R, P) => {
    for (let $ = 0; $ < O.length; $++)
      if (!O[$].test(R))
        return !1;
    if (R.prerelease.length && !P.includePrerelease) {
      for (let $ = 0; $ < O.length; $++)
        if (s(O[$].semver), O[$].semver !== o.ANY && O[$].semver.prerelease.length > 0) {
          const F = O[$].semver;
          if (F.major === R.major && F.minor === R.minor && F.patch === R.patch)
            return !0;
        }
      return !1;
    }
    return !0;
  };
  return Qi;
}
var Zi, Za;
function wi() {
  if (Za) return Zi;
  Za = 1;
  const e = Symbol("SemVer ANY");
  class t {
    static get ANY() {
      return e;
    }
    constructor(l, f) {
      if (f = n(f), l instanceof t) {
        if (l.loose === !!f.loose)
          return l;
        l = l.value;
      }
      l = l.trim().split(/\s+/).join(" "), s("comparator", l, f), this.options = f, this.loose = !!f.loose, this.parse(l), this.semver === e ? this.value = "" : this.value = this.operator + this.semver.version, s("comp", this);
    }
    parse(l) {
      const f = this.options.loose ? r[i.COMPARATORLOOSE] : r[i.COMPARATOR], p = l.match(f);
      if (!p)
        throw new TypeError(`Invalid comparator: ${l}`);
      this.operator = p[1] !== void 0 ? p[1] : "", this.operator === "=" && (this.operator = ""), p[2] ? this.semver = new a(p[2], this.options.loose) : this.semver = e;
    }
    toString() {
      return this.value;
    }
    test(l) {
      if (s("Comparator.test", l, this.options.loose), this.semver === e || l === e)
        return !0;
      if (typeof l == "string")
        try {
          l = new a(l, this.options);
        } catch {
          return !1;
        }
      return o(l, this.operator, this.semver, this.options);
    }
    intersects(l, f) {
      if (!(l instanceof t))
        throw new TypeError("a Comparator is required");
      return this.operator === "" ? this.value === "" ? !0 : new c(l.value, f).test(this.value) : l.operator === "" ? l.value === "" ? !0 : new c(this.value, f).test(l.semver) : (f = n(f), f.includePrerelease && (this.value === "<0.0.0-0" || l.value === "<0.0.0-0") || !f.includePrerelease && (this.value.startsWith("<0.0.0") || l.value.startsWith("<0.0.0")) ? !1 : !!(this.operator.startsWith(">") && l.operator.startsWith(">") || this.operator.startsWith("<") && l.operator.startsWith("<") || this.semver.version === l.semver.version && this.operator.includes("=") && l.operator.includes("=") || o(this.semver, "<", l.semver, f) && this.operator.startsWith(">") && l.operator.startsWith("<") || o(this.semver, ">", l.semver, f) && this.operator.startsWith("<") && l.operator.startsWith(">")));
    }
  }
  Zi = t;
  const n = hs, { safeRe: r, t: i } = fr, o = of, s = Ei, a = xe, c = Ze();
  return Zi;
}
const Ly = Ze(), Uy = (e, t, n) => {
  try {
    t = new Ly(t, n);
  } catch {
    return !1;
  }
  return t.test(e);
};
var _i = Uy;
const ky = Ze(), My = (e, t) => new ky(e, t).set.map((n) => n.map((r) => r.value).join(" ").trim().split(" "));
var By = My;
const jy = xe, Hy = Ze(), qy = (e, t, n) => {
  let r = null, i = null, o = null;
  try {
    o = new Hy(t, n);
  } catch {
    return null;
  }
  return e.forEach((s) => {
    o.test(s) && (!r || i.compare(s) === -1) && (r = s, i = new jy(r, n));
  }), r;
};
var Gy = qy;
const Vy = xe, Wy = Ze(), Yy = (e, t, n) => {
  let r = null, i = null, o = null;
  try {
    o = new Wy(t, n);
  } catch {
    return null;
  }
  return e.forEach((s) => {
    o.test(s) && (!r || i.compare(s) === 1) && (r = s, i = new Vy(r, n));
  }), r;
};
var zy = Yy;
const eo = xe, Xy = Ze(), el = yi, Ky = (e, t) => {
  e = new Xy(e, t);
  let n = new eo("0.0.0");
  if (e.test(n) || (n = new eo("0.0.0-0"), e.test(n)))
    return n;
  n = null;
  for (let r = 0; r < e.set.length; ++r) {
    const i = e.set[r];
    let o = null;
    i.forEach((s) => {
      const a = new eo(s.semver.version);
      switch (s.operator) {
        case ">":
          a.prerelease.length === 0 ? a.patch++ : a.prerelease.push(0), a.raw = a.format();
        case "":
        case ">=":
          (!o || el(a, o)) && (o = a);
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${s.operator}`);
      }
    }), o && (!n || el(n, o)) && (n = o);
  }
  return n && e.test(n) ? n : null;
};
var Jy = Ky;
const Qy = Ze(), Zy = (e, t) => {
  try {
    return new Qy(e, t).range || "*";
  } catch {
    return null;
  }
};
var ew = Zy;
const tw = xe, sf = wi(), { ANY: nw } = sf, rw = Ze(), iw = _i, tl = yi, nl = ms, ow = Es, sw = gs, aw = (e, t, n, r) => {
  e = new tw(e, r), t = new rw(t, r);
  let i, o, s, a, c;
  switch (n) {
    case ">":
      i = tl, o = ow, s = nl, a = ">", c = ">=";
      break;
    case "<":
      i = nl, o = sw, s = tl, a = "<", c = "<=";
      break;
    default:
      throw new TypeError('Must provide a hilo val of "<" or ">"');
  }
  if (iw(e, t, r))
    return !1;
  for (let h = 0; h < t.set.length; ++h) {
    const l = t.set[h];
    let f = null, p = null;
    if (l.forEach((m) => {
      m.semver === nw && (m = new sf(">=0.0.0")), f = f || m, p = p || m, i(m.semver, f.semver, r) ? f = m : s(m.semver, p.semver, r) && (p = m);
    }), f.operator === a || f.operator === c || (!p.operator || p.operator === a) && o(e, p.semver))
      return !1;
    if (p.operator === c && s(e, p.semver))
      return !1;
  }
  return !0;
};
var ys = aw;
const lw = ys, cw = (e, t, n) => lw(e, t, ">", n);
var uw = cw;
const fw = ys, dw = (e, t, n) => fw(e, t, "<", n);
var hw = dw;
const rl = Ze(), pw = (e, t, n) => (e = new rl(e, n), t = new rl(t, n), e.intersects(t, n));
var mw = pw;
const gw = _i, Ew = Qe;
var yw = (e, t, n) => {
  const r = [];
  let i = null, o = null;
  const s = e.sort((l, f) => Ew(l, f, n));
  for (const l of s)
    gw(l, t, n) ? (o = l, i || (i = l)) : (o && r.push([i, o]), o = null, i = null);
  i && r.push([i, null]);
  const a = [];
  for (const [l, f] of r)
    l === f ? a.push(l) : !f && l === s[0] ? a.push("*") : f ? l === s[0] ? a.push(`<=${f}`) : a.push(`${l} - ${f}`) : a.push(`>=${l}`);
  const c = a.join(" || "), h = typeof t.raw == "string" ? t.raw : String(t);
  return c.length < h.length ? c : t;
};
const il = Ze(), ws = wi(), { ANY: to } = ws, Fn = _i, _s = Qe, ww = (e, t, n = {}) => {
  if (e === t)
    return !0;
  e = new il(e, n), t = new il(t, n);
  let r = !1;
  e: for (const i of e.set) {
    for (const o of t.set) {
      const s = vw(i, o, n);
      if (r = r || s !== null, s)
        continue e;
    }
    if (r)
      return !1;
  }
  return !0;
}, _w = [new ws(">=0.0.0-0")], ol = [new ws(">=0.0.0")], vw = (e, t, n) => {
  if (e === t)
    return !0;
  if (e.length === 1 && e[0].semver === to) {
    if (t.length === 1 && t[0].semver === to)
      return !0;
    n.includePrerelease ? e = _w : e = ol;
  }
  if (t.length === 1 && t[0].semver === to) {
    if (n.includePrerelease)
      return !0;
    t = ol;
  }
  const r = /* @__PURE__ */ new Set();
  let i, o;
  for (const m of e)
    m.operator === ">" || m.operator === ">=" ? i = sl(i, m, n) : m.operator === "<" || m.operator === "<=" ? o = al(o, m, n) : r.add(m.semver);
  if (r.size > 1)
    return null;
  let s;
  if (i && o) {
    if (s = _s(i.semver, o.semver, n), s > 0)
      return null;
    if (s === 0 && (i.operator !== ">=" || o.operator !== "<="))
      return null;
  }
  for (const m of r) {
    if (i && !Fn(m, String(i), n) || o && !Fn(m, String(o), n))
      return null;
    for (const w of t)
      if (!Fn(m, String(w), n))
        return !1;
    return !0;
  }
  let a, c, h, l, f = o && !n.includePrerelease && o.semver.prerelease.length ? o.semver : !1, p = i && !n.includePrerelease && i.semver.prerelease.length ? i.semver : !1;
  f && f.prerelease.length === 1 && o.operator === "<" && f.prerelease[0] === 0 && (f = !1);
  for (const m of t) {
    if (l = l || m.operator === ">" || m.operator === ">=", h = h || m.operator === "<" || m.operator === "<=", i) {
      if (p && m.semver.prerelease && m.semver.prerelease.length && m.semver.major === p.major && m.semver.minor === p.minor && m.semver.patch === p.patch && (p = !1), m.operator === ">" || m.operator === ">=") {
        if (a = sl(i, m, n), a === m && a !== i)
          return !1;
      } else if (i.operator === ">=" && !Fn(i.semver, String(m), n))
        return !1;
    }
    if (o) {
      if (f && m.semver.prerelease && m.semver.prerelease.length && m.semver.major === f.major && m.semver.minor === f.minor && m.semver.patch === f.patch && (f = !1), m.operator === "<" || m.operator === "<=") {
        if (c = al(o, m, n), c === m && c !== o)
          return !1;
      } else if (o.operator === "<=" && !Fn(o.semver, String(m), n))
        return !1;
    }
    if (!m.operator && (o || i) && s !== 0)
      return !1;
  }
  return !(i && h && !o && s !== 0 || o && l && !i && s !== 0 || p || f);
}, sl = (e, t, n) => {
  if (!e)
    return t;
  const r = _s(e.semver, t.semver, n);
  return r > 0 ? e : r < 0 || t.operator === ">" && e.operator === ">=" ? t : e;
}, al = (e, t, n) => {
  if (!e)
    return t;
  const r = _s(e.semver, t.semver, n);
  return r < 0 ? e : r > 0 || t.operator === "<" && e.operator === "<=" ? t : e;
};
var Tw = ww;
const no = fr, ll = gi, Aw = xe, cl = tf, Sw = An, bw = DE, Cw = FE, $w = LE, Rw = kE, Ow = jE, Iw = GE, Dw = YE, Pw = KE, Nw = Qe, Fw = ey, xw = ry, Lw = ps, Uw = ay, kw = uy, Mw = yi, Bw = ms, jw = nf, Hw = rf, qw = gs, Gw = Es, Vw = of, Ww = Ny, Yw = wi(), zw = Ze(), Xw = _i, Kw = By, Jw = Gy, Qw = zy, Zw = Jy, e_ = ew, t_ = ys, n_ = uw, r_ = hw, i_ = mw, o_ = yw, s_ = Tw;
var af = {
  parse: Sw,
  valid: bw,
  clean: Cw,
  inc: $w,
  diff: Rw,
  major: Ow,
  minor: Iw,
  patch: Dw,
  prerelease: Pw,
  compare: Nw,
  rcompare: Fw,
  compareLoose: xw,
  compareBuild: Lw,
  sort: Uw,
  rsort: kw,
  gt: Mw,
  lt: Bw,
  eq: jw,
  neq: Hw,
  gte: qw,
  lte: Gw,
  cmp: Vw,
  coerce: Ww,
  Comparator: Yw,
  Range: zw,
  satisfies: Xw,
  toComparators: Kw,
  maxSatisfying: Jw,
  minSatisfying: Qw,
  minVersion: Zw,
  validRange: e_,
  outside: t_,
  gtr: n_,
  ltr: r_,
  intersects: i_,
  simplifyRange: o_,
  subset: s_,
  SemVer: Aw,
  re: no.re,
  src: no.src,
  tokens: no.t,
  SEMVER_SPEC_VERSION: ll.SEMVER_SPEC_VERSION,
  RELEASE_TYPES: ll.RELEASE_TYPES,
  compareIdentifiers: cl.compareIdentifiers,
  rcompareIdentifiers: cl.rcompareIdentifiers
}, dr = {}, ti = { exports: {} };
ti.exports;
(function(e, t) {
  var n = 200, r = "__lodash_hash_undefined__", i = 1, o = 2, s = 9007199254740991, a = "[object Arguments]", c = "[object Array]", h = "[object AsyncFunction]", l = "[object Boolean]", f = "[object Date]", p = "[object Error]", m = "[object Function]", w = "[object GeneratorFunction]", E = "[object Map]", T = "[object Number]", A = "[object Null]", b = "[object Object]", I = "[object Promise]", N = "[object Proxy]", j = "[object RegExp]", V = "[object Set]", X = "[object String]", K = "[object Symbol]", L = "[object Undefined]", y = "[object WeakMap]", H = "[object ArrayBuffer]", W = "[object DataView]", re = "[object Float32Array]", O = "[object Float64Array]", R = "[object Int8Array]", P = "[object Int16Array]", $ = "[object Int32Array]", F = "[object Uint8Array]", D = "[object Uint8ClampedArray]", M = "[object Uint16Array]", Y = "[object Uint32Array]", x = /[\\^$.*+?()[\]{}|]/g, Q = /^\[object .+?Constructor\]$/, de = /^(?:0|[1-9]\d*)$/, B = {};
  B[re] = B[O] = B[R] = B[P] = B[$] = B[F] = B[D] = B[M] = B[Y] = !0, B[a] = B[c] = B[H] = B[l] = B[W] = B[f] = B[p] = B[m] = B[E] = B[T] = B[b] = B[j] = B[V] = B[X] = B[y] = !1;
  var Te = typeof Ie == "object" && Ie && Ie.Object === Object && Ie, Cn = typeof self == "object" && self && self.Object === Object && self, Ve = Te || Cn || Function("return this")(), gr = t && !t.nodeType && t, $n = gr && !0 && e && !e.nodeType && e, Xt = $n && $n.exports === gr, Rn = Xt && Te.process, d = function() {
    try {
      return Rn && Rn.binding && Rn.binding("util");
    } catch {
    }
  }(), u = d && d.isTypedArray;
  function S(g, v) {
    for (var C = -1, U = g == null ? 0 : g.length, ee = 0, q = []; ++C < U; ) {
      var ae = g[C];
      v(ae, C, g) && (q[ee++] = ae);
    }
    return q;
  }
  function _(g, v) {
    for (var C = -1, U = v.length, ee = g.length; ++C < U; )
      g[ee + C] = v[C];
    return g;
  }
  function J(g, v) {
    for (var C = -1, U = g == null ? 0 : g.length; ++C < U; )
      if (v(g[C], C, g))
        return !0;
    return !1;
  }
  function ie(g, v) {
    for (var C = -1, U = Array(g); ++C < g; )
      U[C] = v(C);
    return U;
  }
  function le(g) {
    return function(v) {
      return g(v);
    };
  }
  function Ae(g, v) {
    return g.has(v);
  }
  function Se(g, v) {
    return g == null ? void 0 : g[v];
  }
  function We(g) {
    var v = -1, C = Array(g.size);
    return g.forEach(function(U, ee) {
      C[++v] = [ee, U];
    }), C;
  }
  function he(g, v) {
    return function(C) {
      return g(v(C));
    };
  }
  function Ye(g) {
    var v = -1, C = Array(g.size);
    return g.forEach(function(U) {
      C[++v] = U;
    }), C;
  }
  var Pi = Array.prototype, Er = Function.prototype, ft = Object.prototype, Kt = Ve["__core-js_shared__"], Os = Er.toString, tt = ft.hasOwnProperty, Is = function() {
    var g = /[^.]+$/.exec(Kt && Kt.keys && Kt.keys.IE_PROTO || "");
    return g ? "Symbol(src)_1." + g : "";
  }(), Ds = ft.toString, Sf = RegExp(
    "^" + Os.call(tt).replace(x, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
  ), Ps = Xt ? Ve.Buffer : void 0, yr = Ve.Symbol, Ns = Ve.Uint8Array, Fs = ft.propertyIsEnumerable, bf = Pi.splice, Dt = yr ? yr.toStringTag : void 0, xs = Object.getOwnPropertySymbols, Cf = Ps ? Ps.isBuffer : void 0, $f = he(Object.keys, Object), Ni = Jt(Ve, "DataView"), On = Jt(Ve, "Map"), Fi = Jt(Ve, "Promise"), xi = Jt(Ve, "Set"), Li = Jt(Ve, "WeakMap"), In = Jt(Object, "create"), Rf = Ft(Ni), Of = Ft(On), If = Ft(Fi), Df = Ft(xi), Pf = Ft(Li), Ls = yr ? yr.prototype : void 0, Ui = Ls ? Ls.valueOf : void 0;
  function Pt(g) {
    var v = -1, C = g == null ? 0 : g.length;
    for (this.clear(); ++v < C; ) {
      var U = g[v];
      this.set(U[0], U[1]);
    }
  }
  function Nf() {
    this.__data__ = In ? In(null) : {}, this.size = 0;
  }
  function Ff(g) {
    var v = this.has(g) && delete this.__data__[g];
    return this.size -= v ? 1 : 0, v;
  }
  function xf(g) {
    var v = this.__data__;
    if (In) {
      var C = v[g];
      return C === r ? void 0 : C;
    }
    return tt.call(v, g) ? v[g] : void 0;
  }
  function Lf(g) {
    var v = this.__data__;
    return In ? v[g] !== void 0 : tt.call(v, g);
  }
  function Uf(g, v) {
    var C = this.__data__;
    return this.size += this.has(g) ? 0 : 1, C[g] = In && v === void 0 ? r : v, this;
  }
  Pt.prototype.clear = Nf, Pt.prototype.delete = Ff, Pt.prototype.get = xf, Pt.prototype.has = Lf, Pt.prototype.set = Uf;
  function st(g) {
    var v = -1, C = g == null ? 0 : g.length;
    for (this.clear(); ++v < C; ) {
      var U = g[v];
      this.set(U[0], U[1]);
    }
  }
  function kf() {
    this.__data__ = [], this.size = 0;
  }
  function Mf(g) {
    var v = this.__data__, C = _r(v, g);
    if (C < 0)
      return !1;
    var U = v.length - 1;
    return C == U ? v.pop() : bf.call(v, C, 1), --this.size, !0;
  }
  function Bf(g) {
    var v = this.__data__, C = _r(v, g);
    return C < 0 ? void 0 : v[C][1];
  }
  function jf(g) {
    return _r(this.__data__, g) > -1;
  }
  function Hf(g, v) {
    var C = this.__data__, U = _r(C, g);
    return U < 0 ? (++this.size, C.push([g, v])) : C[U][1] = v, this;
  }
  st.prototype.clear = kf, st.prototype.delete = Mf, st.prototype.get = Bf, st.prototype.has = jf, st.prototype.set = Hf;
  function Nt(g) {
    var v = -1, C = g == null ? 0 : g.length;
    for (this.clear(); ++v < C; ) {
      var U = g[v];
      this.set(U[0], U[1]);
    }
  }
  function qf() {
    this.size = 0, this.__data__ = {
      hash: new Pt(),
      map: new (On || st)(),
      string: new Pt()
    };
  }
  function Gf(g) {
    var v = vr(this, g).delete(g);
    return this.size -= v ? 1 : 0, v;
  }
  function Vf(g) {
    return vr(this, g).get(g);
  }
  function Wf(g) {
    return vr(this, g).has(g);
  }
  function Yf(g, v) {
    var C = vr(this, g), U = C.size;
    return C.set(g, v), this.size += C.size == U ? 0 : 1, this;
  }
  Nt.prototype.clear = qf, Nt.prototype.delete = Gf, Nt.prototype.get = Vf, Nt.prototype.has = Wf, Nt.prototype.set = Yf;
  function wr(g) {
    var v = -1, C = g == null ? 0 : g.length;
    for (this.__data__ = new Nt(); ++v < C; )
      this.add(g[v]);
  }
  function zf(g) {
    return this.__data__.set(g, r), this;
  }
  function Xf(g) {
    return this.__data__.has(g);
  }
  wr.prototype.add = wr.prototype.push = zf, wr.prototype.has = Xf;
  function dt(g) {
    var v = this.__data__ = new st(g);
    this.size = v.size;
  }
  function Kf() {
    this.__data__ = new st(), this.size = 0;
  }
  function Jf(g) {
    var v = this.__data__, C = v.delete(g);
    return this.size = v.size, C;
  }
  function Qf(g) {
    return this.__data__.get(g);
  }
  function Zf(g) {
    return this.__data__.has(g);
  }
  function ed(g, v) {
    var C = this.__data__;
    if (C instanceof st) {
      var U = C.__data__;
      if (!On || U.length < n - 1)
        return U.push([g, v]), this.size = ++C.size, this;
      C = this.__data__ = new Nt(U);
    }
    return C.set(g, v), this.size = C.size, this;
  }
  dt.prototype.clear = Kf, dt.prototype.delete = Jf, dt.prototype.get = Qf, dt.prototype.has = Zf, dt.prototype.set = ed;
  function td(g, v) {
    var C = Tr(g), U = !C && gd(g), ee = !C && !U && ki(g), q = !C && !U && !ee && Vs(g), ae = C || U || ee || q, ge = ae ? ie(g.length, String) : [], ye = ge.length;
    for (var oe in g)
      tt.call(g, oe) && !(ae && // Safari 9 has enumerable `arguments.length` in strict mode.
      (oe == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
      ee && (oe == "offset" || oe == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
      q && (oe == "buffer" || oe == "byteLength" || oe == "byteOffset") || // Skip index properties.
      fd(oe, ye))) && ge.push(oe);
    return ge;
  }
  function _r(g, v) {
    for (var C = g.length; C--; )
      if (js(g[C][0], v))
        return C;
    return -1;
  }
  function nd(g, v, C) {
    var U = v(g);
    return Tr(g) ? U : _(U, C(g));
  }
  function Dn(g) {
    return g == null ? g === void 0 ? L : A : Dt && Dt in Object(g) ? cd(g) : md(g);
  }
  function Us(g) {
    return Pn(g) && Dn(g) == a;
  }
  function ks(g, v, C, U, ee) {
    return g === v ? !0 : g == null || v == null || !Pn(g) && !Pn(v) ? g !== g && v !== v : rd(g, v, C, U, ks, ee);
  }
  function rd(g, v, C, U, ee, q) {
    var ae = Tr(g), ge = Tr(v), ye = ae ? c : ht(g), oe = ge ? c : ht(v);
    ye = ye == a ? b : ye, oe = oe == a ? b : oe;
    var Me = ye == b, ze = oe == b, be = ye == oe;
    if (be && ki(g)) {
      if (!ki(v))
        return !1;
      ae = !0, Me = !1;
    }
    if (be && !Me)
      return q || (q = new dt()), ae || Vs(g) ? Ms(g, v, C, U, ee, q) : ad(g, v, ye, C, U, ee, q);
    if (!(C & i)) {
      var He = Me && tt.call(g, "__wrapped__"), qe = ze && tt.call(v, "__wrapped__");
      if (He || qe) {
        var pt = He ? g.value() : g, at = qe ? v.value() : v;
        return q || (q = new dt()), ee(pt, at, C, U, q);
      }
    }
    return be ? (q || (q = new dt()), ld(g, v, C, U, ee, q)) : !1;
  }
  function id(g) {
    if (!Gs(g) || hd(g))
      return !1;
    var v = Hs(g) ? Sf : Q;
    return v.test(Ft(g));
  }
  function od(g) {
    return Pn(g) && qs(g.length) && !!B[Dn(g)];
  }
  function sd(g) {
    if (!pd(g))
      return $f(g);
    var v = [];
    for (var C in Object(g))
      tt.call(g, C) && C != "constructor" && v.push(C);
    return v;
  }
  function Ms(g, v, C, U, ee, q) {
    var ae = C & i, ge = g.length, ye = v.length;
    if (ge != ye && !(ae && ye > ge))
      return !1;
    var oe = q.get(g);
    if (oe && q.get(v))
      return oe == v;
    var Me = -1, ze = !0, be = C & o ? new wr() : void 0;
    for (q.set(g, v), q.set(v, g); ++Me < ge; ) {
      var He = g[Me], qe = v[Me];
      if (U)
        var pt = ae ? U(qe, He, Me, v, g, q) : U(He, qe, Me, g, v, q);
      if (pt !== void 0) {
        if (pt)
          continue;
        ze = !1;
        break;
      }
      if (be) {
        if (!J(v, function(at, xt) {
          if (!Ae(be, xt) && (He === at || ee(He, at, C, U, q)))
            return be.push(xt);
        })) {
          ze = !1;
          break;
        }
      } else if (!(He === qe || ee(He, qe, C, U, q))) {
        ze = !1;
        break;
      }
    }
    return q.delete(g), q.delete(v), ze;
  }
  function ad(g, v, C, U, ee, q, ae) {
    switch (C) {
      case W:
        if (g.byteLength != v.byteLength || g.byteOffset != v.byteOffset)
          return !1;
        g = g.buffer, v = v.buffer;
      case H:
        return !(g.byteLength != v.byteLength || !q(new Ns(g), new Ns(v)));
      case l:
      case f:
      case T:
        return js(+g, +v);
      case p:
        return g.name == v.name && g.message == v.message;
      case j:
      case X:
        return g == v + "";
      case E:
        var ge = We;
      case V:
        var ye = U & i;
        if (ge || (ge = Ye), g.size != v.size && !ye)
          return !1;
        var oe = ae.get(g);
        if (oe)
          return oe == v;
        U |= o, ae.set(g, v);
        var Me = Ms(ge(g), ge(v), U, ee, q, ae);
        return ae.delete(g), Me;
      case K:
        if (Ui)
          return Ui.call(g) == Ui.call(v);
    }
    return !1;
  }
  function ld(g, v, C, U, ee, q) {
    var ae = C & i, ge = Bs(g), ye = ge.length, oe = Bs(v), Me = oe.length;
    if (ye != Me && !ae)
      return !1;
    for (var ze = ye; ze--; ) {
      var be = ge[ze];
      if (!(ae ? be in v : tt.call(v, be)))
        return !1;
    }
    var He = q.get(g);
    if (He && q.get(v))
      return He == v;
    var qe = !0;
    q.set(g, v), q.set(v, g);
    for (var pt = ae; ++ze < ye; ) {
      be = ge[ze];
      var at = g[be], xt = v[be];
      if (U)
        var Ws = ae ? U(xt, at, be, v, g, q) : U(at, xt, be, g, v, q);
      if (!(Ws === void 0 ? at === xt || ee(at, xt, C, U, q) : Ws)) {
        qe = !1;
        break;
      }
      pt || (pt = be == "constructor");
    }
    if (qe && !pt) {
      var Ar = g.constructor, Sr = v.constructor;
      Ar != Sr && "constructor" in g && "constructor" in v && !(typeof Ar == "function" && Ar instanceof Ar && typeof Sr == "function" && Sr instanceof Sr) && (qe = !1);
    }
    return q.delete(g), q.delete(v), qe;
  }
  function Bs(g) {
    return nd(g, wd, ud);
  }
  function vr(g, v) {
    var C = g.__data__;
    return dd(v) ? C[typeof v == "string" ? "string" : "hash"] : C.map;
  }
  function Jt(g, v) {
    var C = Se(g, v);
    return id(C) ? C : void 0;
  }
  function cd(g) {
    var v = tt.call(g, Dt), C = g[Dt];
    try {
      g[Dt] = void 0;
      var U = !0;
    } catch {
    }
    var ee = Ds.call(g);
    return U && (v ? g[Dt] = C : delete g[Dt]), ee;
  }
  var ud = xs ? function(g) {
    return g == null ? [] : (g = Object(g), S(xs(g), function(v) {
      return Fs.call(g, v);
    }));
  } : _d, ht = Dn;
  (Ni && ht(new Ni(new ArrayBuffer(1))) != W || On && ht(new On()) != E || Fi && ht(Fi.resolve()) != I || xi && ht(new xi()) != V || Li && ht(new Li()) != y) && (ht = function(g) {
    var v = Dn(g), C = v == b ? g.constructor : void 0, U = C ? Ft(C) : "";
    if (U)
      switch (U) {
        case Rf:
          return W;
        case Of:
          return E;
        case If:
          return I;
        case Df:
          return V;
        case Pf:
          return y;
      }
    return v;
  });
  function fd(g, v) {
    return v = v ?? s, !!v && (typeof g == "number" || de.test(g)) && g > -1 && g % 1 == 0 && g < v;
  }
  function dd(g) {
    var v = typeof g;
    return v == "string" || v == "number" || v == "symbol" || v == "boolean" ? g !== "__proto__" : g === null;
  }
  function hd(g) {
    return !!Is && Is in g;
  }
  function pd(g) {
    var v = g && g.constructor, C = typeof v == "function" && v.prototype || ft;
    return g === C;
  }
  function md(g) {
    return Ds.call(g);
  }
  function Ft(g) {
    if (g != null) {
      try {
        return Os.call(g);
      } catch {
      }
      try {
        return g + "";
      } catch {
      }
    }
    return "";
  }
  function js(g, v) {
    return g === v || g !== g && v !== v;
  }
  var gd = Us(/* @__PURE__ */ function() {
    return arguments;
  }()) ? Us : function(g) {
    return Pn(g) && tt.call(g, "callee") && !Fs.call(g, "callee");
  }, Tr = Array.isArray;
  function Ed(g) {
    return g != null && qs(g.length) && !Hs(g);
  }
  var ki = Cf || vd;
  function yd(g, v) {
    return ks(g, v);
  }
  function Hs(g) {
    if (!Gs(g))
      return !1;
    var v = Dn(g);
    return v == m || v == w || v == h || v == N;
  }
  function qs(g) {
    return typeof g == "number" && g > -1 && g % 1 == 0 && g <= s;
  }
  function Gs(g) {
    var v = typeof g;
    return g != null && (v == "object" || v == "function");
  }
  function Pn(g) {
    return g != null && typeof g == "object";
  }
  var Vs = u ? le(u) : od;
  function wd(g) {
    return Ed(g) ? td(g) : sd(g);
  }
  function _d() {
    return [];
  }
  function vd() {
    return !1;
  }
  e.exports = yd;
})(ti, ti.exports);
var a_ = ti.exports;
Object.defineProperty(dr, "__esModule", { value: !0 });
dr.DownloadedUpdateHelper = void 0;
dr.createTempUpdateFile = d_;
const l_ = ir, c_ = $t, ul = a_, Lt = Ot, fn = ne;
class u_ {
  constructor(t) {
    this.cacheDir = t, this._file = null, this._packageFile = null, this.versionInfo = null, this.fileInfo = null, this._downloadedFileInfo = null;
  }
  get downloadedFileInfo() {
    return this._downloadedFileInfo;
  }
  get file() {
    return this._file;
  }
  get packageFile() {
    return this._packageFile;
  }
  get cacheDirForPendingUpdate() {
    return fn.join(this.cacheDir, "pending");
  }
  async validateDownloadedPath(t, n, r, i) {
    if (this.versionInfo != null && this.file === t && this.fileInfo != null)
      return ul(this.versionInfo, n) && ul(this.fileInfo.info, r.info) && await (0, Lt.pathExists)(t) ? t : null;
    const o = await this.getValidCachedUpdateFile(r, i);
    return o === null ? null : (i.info(`Update has already been downloaded to ${t}).`), this._file = o, o);
  }
  async setDownloadedFile(t, n, r, i, o, s) {
    this._file = t, this._packageFile = n, this.versionInfo = r, this.fileInfo = i, this._downloadedFileInfo = {
      fileName: o,
      sha512: i.info.sha512,
      isAdminRightsRequired: i.info.isAdminRightsRequired === !0
    }, s && await (0, Lt.outputJson)(this.getUpdateInfoFile(), this._downloadedFileInfo);
  }
  async clear() {
    this._file = null, this._packageFile = null, this.versionInfo = null, this.fileInfo = null, await this.cleanCacheDirForPendingUpdate();
  }
  async cleanCacheDirForPendingUpdate() {
    try {
      await (0, Lt.emptyDir)(this.cacheDirForPendingUpdate);
    } catch {
    }
  }
  /**
   * Returns "update-info.json" which is created in the update cache directory's "pending" subfolder after the first update is downloaded.  If the update file does not exist then the cache is cleared and recreated.  If the update file exists then its properties are validated.
   * @param fileInfo
   * @param logger
   */
  async getValidCachedUpdateFile(t, n) {
    const r = this.getUpdateInfoFile();
    if (!await (0, Lt.pathExists)(r))
      return null;
    let o;
    try {
      o = await (0, Lt.readJson)(r);
    } catch (l) {
      let f = "No cached update info available";
      return l.code !== "ENOENT" && (await this.cleanCacheDirForPendingUpdate(), f += ` (error on read: ${l.message})`), n.info(f), null;
    }
    const s = o == null ? void 0 : o.fileName;
    if (!(typeof s == "string" && s.length > 0 && fn.basename(s) === s))
      return n.warn("Cached update info is corrupted: invalid fileName, directory for cached update will be cleaned"), await this.cleanCacheDirForPendingUpdate(), null;
    if (t.info.sha512 !== o.sha512)
      return n.info(`Cached update sha512 checksum doesn't match the latest available update. New update must be downloaded. Cached: ${o.sha512}, expected: ${t.info.sha512}. Directory for cached update will be cleaned`), await this.cleanCacheDirForPendingUpdate(), null;
    const c = fn.join(this.cacheDirForPendingUpdate, s);
    if (!await (0, Lt.pathExists)(c))
      return n.info("Cached update file doesn't exist"), null;
    const h = await f_(c);
    return t.info.sha512 !== h ? (n.warn(`Sha512 checksum doesn't match the latest available update. New update must be downloaded. Cached: ${h}, expected: ${t.info.sha512}`), await this.cleanCacheDirForPendingUpdate(), null) : (this._downloadedFileInfo = o, c);
  }
  getUpdateInfoFile() {
    return fn.join(this.cacheDirForPendingUpdate, "update-info.json");
  }
}
dr.DownloadedUpdateHelper = u_;
function f_(e, t = "sha512", n = "base64", r) {
  return new Promise((i, o) => {
    const s = (0, l_.createHash)(t);
    s.on("error", o).setEncoding(n), (0, c_.createReadStream)(e, {
      ...r,
      highWaterMark: 1024 * 1024
      /* better to use more memory but hash faster */
    }).on("error", o).on("end", () => {
      s.end(), i(s.read());
    }).pipe(s, { end: !1 });
  });
}
async function d_(e, t, n) {
  let r = 0, i = fn.join(t, e);
  for (let o = 0; o < 3; o++)
    try {
      return await (0, Lt.unlink)(i), i;
    } catch (s) {
      if (s.code === "ENOENT")
        return i;
      n.warn(`Error on remove temp update file: ${s}`), i = fn.join(t, `${r++}-${e}`);
    }
  return i;
}
var vi = {}, vs = {};
Object.defineProperty(vs, "__esModule", { value: !0 });
vs.getAppCacheDir = p_;
const ro = ne, h_ = si;
function p_() {
  const e = (0, h_.homedir)();
  let t;
  return process.platform === "win32" ? t = process.env.LOCALAPPDATA || ro.join(e, "AppData", "Local") : process.platform === "darwin" ? t = ro.join(e, "Library", "Caches") : t = process.env.XDG_CACHE_HOME || ro.join(e, ".cache"), t;
}
Object.defineProperty(vi, "__esModule", { value: !0 });
vi.ElectronAppAdapter = void 0;
const fl = ne, m_ = vs;
class g_ {
  constructor(t = Ht.app) {
    this.app = t;
  }
  whenReady() {
    return this.app.whenReady();
  }
  get version() {
    return this.app.getVersion();
  }
  get name() {
    return this.app.getName();
  }
  get isPackaged() {
    return this.app.isPackaged === !0;
  }
  get appUpdateConfigPath() {
    return this.isPackaged ? fl.join(process.resourcesPath, "app-update.yml") : fl.join(this.app.getAppPath(), "dev-app-update.yml");
  }
  get userDataPath() {
    return this.app.getPath("userData");
  }
  get baseCachePath() {
    return (0, m_.getAppCacheDir)();
  }
  quit() {
    this.app.quit();
  }
  relaunch() {
    this.app.relaunch();
  }
  onQuit(t) {
    this.app.once("quit", (n, r) => t(r));
  }
}
vi.ElectronAppAdapter = g_;
var lf = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.ElectronHttpExecutor = e.NET_SESSION_NAME = void 0, e.getNetSession = n;
  const t = me;
  e.NET_SESSION_NAME = "electron-updater";
  function n() {
    return Ht.session.fromPartition(e.NET_SESSION_NAME, {
      cache: !1
    });
  }
  class r extends t.HttpExecutor {
    constructor(o) {
      super(), this.proxyLoginCallback = o, this.cachedSession = null;
    }
    async download(o, s, a) {
      return await a.cancellationToken.createPromise((c, h, l) => {
        const f = {
          headers: a.headers || void 0,
          redirect: "manual"
        };
        (0, t.configureRequestUrl)(o, f), (0, t.configureRequestOptions)(f), this.doDownload(f, {
          destination: s,
          options: a,
          onCancel: l,
          callback: (p) => {
            p == null ? c(s) : h(p);
          },
          responseHandler: null
        }, 0);
      });
    }
    createRequest(o, s) {
      o.headers && o.headers.Host && (o.host = o.headers.Host, delete o.headers.Host), this.cachedSession == null && (this.cachedSession = n());
      const a = Ht.net.request({
        ...o,
        session: this.cachedSession
      });
      return a.on("response", s), this.proxyLoginCallback != null && a.on("login", this.proxyLoginCallback), a;
    }
    addRedirectHandlers(o, s, a, c, h) {
      o.on("redirect", (l, f, p) => {
        o.abort(), c > this.maxRedirects ? a(this.createMaxRedirectError()) : h(t.HttpExecutor.prepareRedirectUrlOptions(p, s));
      });
    }
  }
  e.ElectronHttpExecutor = r;
})(lf);
var hr = {}, et = {};
Object.defineProperty(et, "__esModule", { value: !0 });
et.newBaseUrl = E_;
et.newUrlFromBase = y_;
et.getChannelFilename = w_;
const cf = Rt;
function E_(e) {
  const t = new cf.URL(e);
  return t.pathname.endsWith("/") || (t.pathname += "/"), t;
}
function y_(e, t, n = !1) {
  const r = new cf.URL(e, t), i = t.search;
  return i != null && i.length !== 0 ? r.search = i : n && (r.search = `noCache=${Date.now().toString(32)}`), r;
}
function w_(e) {
  return `${e}.yml`;
}
var fe = {}, __ = "[object Symbol]", uf = /[\\^$.*+?()[\]{}|]/g, v_ = RegExp(uf.source), T_ = typeof Ie == "object" && Ie && Ie.Object === Object && Ie, A_ = typeof self == "object" && self && self.Object === Object && self, S_ = T_ || A_ || Function("return this")(), b_ = Object.prototype, C_ = b_.toString, dl = S_.Symbol, hl = dl ? dl.prototype : void 0, pl = hl ? hl.toString : void 0;
function $_(e) {
  if (typeof e == "string")
    return e;
  if (O_(e))
    return pl ? pl.call(e) : "";
  var t = e + "";
  return t == "0" && 1 / e == -1 / 0 ? "-0" : t;
}
function R_(e) {
  return !!e && typeof e == "object";
}
function O_(e) {
  return typeof e == "symbol" || R_(e) && C_.call(e) == __;
}
function I_(e) {
  return e == null ? "" : $_(e);
}
function D_(e) {
  return e = I_(e), e && v_.test(e) ? e.replace(uf, "\\$&") : e;
}
var ff = D_;
Object.defineProperty(fe, "__esModule", { value: !0 });
fe.Provider = void 0;
fe.findFile = L_;
fe.parseUpdateInfo = U_;
fe.getFileList = df;
fe.resolveFiles = k_;
const bt = me, P_ = ve, N_ = Rt, ni = et, F_ = ff;
class x_ {
  constructor(t) {
    this.runtimeOptions = t, this.requestHeaders = null, this.executor = t.executor;
  }
  // By default, the blockmap file is in the same directory as the main file
  // But some providers may have a different blockmap file, so we need to override this method
  getBlockMapFiles(t, n, r, i = null) {
    const o = (0, ni.newUrlFromBase)(`${t.pathname}.blockmap`, t);
    return [(0, ni.newUrlFromBase)(`${t.pathname.replace(new RegExp(F_(r), "g"), n)}.blockmap`, i ? new N_.URL(i) : t), o];
  }
  get isUseMultipleRangeRequest() {
    return this.runtimeOptions.isUseMultipleRangeRequest !== !1;
  }
  getChannelFilePrefix() {
    if (this.runtimeOptions.platform === "linux") {
      const t = process.env.TEST_UPDATER_ARCH || process.arch;
      return "-linux" + (t === "x64" ? "" : `-${t}`);
    } else
      return this.runtimeOptions.platform === "darwin" ? "-mac" : "";
  }
  // due to historical reasons for windows we use channel name without platform specifier
  getDefaultChannelName() {
    return this.getCustomChannelName("latest");
  }
  getCustomChannelName(t) {
    return `${t}${this.getChannelFilePrefix()}`;
  }
  get fileExtraDownloadHeaders() {
    return null;
  }
  setRequestHeaders(t) {
    this.requestHeaders = t;
  }
  /**
   * Method to perform API request only to resolve update info, but not to download update.
   */
  httpRequest(t, n, r) {
    return this.executor.request(this.createRequestOptions(t, n), r);
  }
  createRequestOptions(t, n) {
    const r = {};
    return this.requestHeaders == null ? n != null && (r.headers = n) : r.headers = n == null ? this.requestHeaders : { ...this.requestHeaders, ...n }, (0, bt.configureRequestUrl)(t, r), r;
  }
}
fe.Provider = x_;
function L_(e, t, n) {
  var r;
  if (e.length === 0)
    throw (0, bt.newError)("No files provided", "ERR_UPDATER_NO_FILES_PROVIDED");
  const i = e.filter((s) => s.url.pathname.toLowerCase().endsWith(`.${t.toLowerCase()}`)), o = (r = i.find((s) => [s.url.pathname, s.info.url].some((a) => a.includes(process.arch)))) !== null && r !== void 0 ? r : i.shift();
  return o || (n == null ? e[0] : e.find((s) => !n.some((a) => s.url.pathname.toLowerCase().endsWith(`.${a.toLowerCase()}`))));
}
function U_(e, t, n) {
  if (e == null)
    throw (0, bt.newError)(`Cannot parse update info from ${t} in the latest release artifacts (${n}): rawData: null`, "ERR_UPDATER_INVALID_UPDATE_INFO");
  let r;
  try {
    r = (0, P_.load)(e);
  } catch (i) {
    throw (0, bt.newError)(`Cannot parse update info from ${t} in the latest release artifacts (${n}): ${i.stack || i.message}, rawData: ${e}`, "ERR_UPDATER_INVALID_UPDATE_INFO");
  }
  return r;
}
function df(e) {
  const t = e.files;
  if (t != null && t.length > 0)
    return t;
  if (e.path != null)
    return [
      {
        url: e.path,
        sha2: e.sha2,
        sha512: e.sha512
      }
    ];
  throw (0, bt.newError)(`No files provided: ${(0, bt.safeStringifyJson)(e)}`, "ERR_UPDATER_NO_FILES_PROVIDED");
}
function k_(e, t, n = (r) => r) {
  const i = df(e).map((a) => {
    if (a.sha2 == null && a.sha512 == null)
      throw (0, bt.newError)(`Update info doesn't contain nor sha256 neither sha512 checksum: ${(0, bt.safeStringifyJson)(a)}`, "ERR_UPDATER_NO_CHECKSUM");
    return {
      url: (0, ni.newUrlFromBase)(n(a.url), t),
      info: a
    };
  }), o = e.packages, s = o == null ? null : o[process.arch] || o.ia32;
  return s != null && (i[0].packageInfo = {
    ...s,
    path: (0, ni.newUrlFromBase)(n(s.path), t).href
  }), i;
}
Object.defineProperty(hr, "__esModule", { value: !0 });
hr.GenericProvider = void 0;
const ml = me, io = et, oo = fe;
class M_ extends oo.Provider {
  constructor(t, n, r) {
    super(r), this.configuration = t, this.updater = n, this.baseUrl = (0, io.newBaseUrl)(this.configuration.url);
  }
  get channel() {
    const t = this.updater.channel || this.configuration.channel;
    return t == null ? this.getDefaultChannelName() : this.getCustomChannelName(t);
  }
  async getLatestVersion() {
    const t = (0, io.getChannelFilename)(this.channel), n = (0, io.newUrlFromBase)(t, this.baseUrl, this.updater.isAddNoCacheQuery);
    for (let r = 0; ; r++)
      try {
        return (0, oo.parseUpdateInfo)(await this.httpRequest(n), t, n);
      } catch (i) {
        if (i instanceof ml.HttpError && i.statusCode === 404)
          throw (0, ml.newError)(`Cannot find channel "${t}" update info: ${i.stack || i.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
        if (i.code === "ECONNREFUSED" && r < 3) {
          await new Promise((o, s) => {
            try {
              setTimeout(o, 1e3 * r);
            } catch (a) {
              s(a);
            }
          });
          continue;
        }
        throw i;
      }
  }
  resolveFiles(t) {
    return (0, oo.resolveFiles)(t, this.baseUrl);
  }
}
hr.GenericProvider = M_;
var Ti = {}, Ai = {};
Object.defineProperty(Ai, "__esModule", { value: !0 });
Ai.BitbucketProvider = void 0;
const gl = me, so = et, ao = fe;
class B_ extends ao.Provider {
  constructor(t, n, r) {
    super({
      ...r,
      isUseMultipleRangeRequest: !1
    }), this.configuration = t, this.updater = n;
    const { owner: i, slug: o } = t;
    this.baseUrl = (0, so.newBaseUrl)(`https://api.bitbucket.org/2.0/repositories/${i}/${o}/downloads`);
  }
  get channel() {
    return this.updater.channel || this.configuration.channel || "latest";
  }
  async getLatestVersion() {
    const t = new gl.CancellationToken(), n = (0, so.getChannelFilename)(this.getCustomChannelName(this.channel)), r = (0, so.newUrlFromBase)(n, this.baseUrl, this.updater.isAddNoCacheQuery);
    try {
      const i = await this.httpRequest(r, void 0, t);
      return (0, ao.parseUpdateInfo)(i, n, r);
    } catch (i) {
      throw (0, gl.newError)(`Unable to find latest version on ${this.toString()}, please ensure release exists: ${i.stack || i.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  resolveFiles(t) {
    return (0, ao.resolveFiles)(t, this.baseUrl);
  }
  toString() {
    const { owner: t, slug: n } = this.configuration;
    return `Bitbucket (owner: ${t}, slug: ${n}, channel: ${this.channel})`;
  }
}
Ai.BitbucketProvider = B_;
var Ct = {};
Object.defineProperty(Ct, "__esModule", { value: !0 });
Ct.GitHubProvider = Ct.BaseGitHubProvider = void 0;
Ct.computeReleaseNotes = pf;
const lt = me, rt = af, j_ = Rt, dn = et, ko = fe, lo = /\/tag\/(v?[^/]+)$/;
class hf extends ko.Provider {
  constructor(t, n, r) {
    super({
      ...r,
      /* because GitHib uses S3 */
      isUseMultipleRangeRequest: !1
    }), this.options = t, this.baseUrl = (0, dn.newBaseUrl)((0, lt.githubUrl)(t, n));
    const i = n === "github.com" ? "api.github.com" : n;
    this.baseApiUrl = (0, dn.newBaseUrl)((0, lt.githubUrl)(t, i));
  }
  computeGithubBasePath(t) {
    const n = this.options.host;
    return n && !["github.com", "api.github.com"].includes(n) ? `/api/v3${t}` : t;
  }
}
Ct.BaseGitHubProvider = hf;
class H_ extends hf {
  constructor(t, n, r) {
    super(t, "github.com", r), this.options = t, this.updater = n;
  }
  get channel() {
    const t = this.updater.channel || this.options.channel;
    return t == null ? this.getDefaultChannelName() : this.getCustomChannelName(t);
  }
  async getLatestVersion() {
    var t, n, r, i, o;
    const s = new lt.CancellationToken(), a = await this.httpRequest((0, dn.newUrlFromBase)(`${this.basePath}.atom`, this.baseUrl), {
      accept: "application/xml, application/atom+xml, text/xml, */*"
    }, s), c = (0, lt.parseXml)(a);
    let h = c.element("entry", !1, "No published versions on GitHub"), l = null;
    try {
      if (this.updater.allowPrerelease) {
        const T = ((t = this.updater) === null || t === void 0 ? void 0 : t.channel) || ((n = rt.prerelease(this.updater.currentVersion)) === null || n === void 0 ? void 0 : n[0]) || null;
        if (T === null)
          l = lo.exec(h.element("link").attribute("href"))[1];
        else
          for (const A of c.getElements("entry")) {
            const b = lo.exec(A.element("link").attribute("href"));
            if (b === null)
              continue;
            const I = b[1];
            if (!rt.valid(I))
              continue;
            const N = ((r = rt.prerelease(I)) === null || r === void 0 ? void 0 : r[0]) || null, j = !T || ["alpha", "beta"].includes(T), V = N !== null && !["alpha", "beta"].includes(String(N));
            if (j && !V && !(T === "beta" && N === "alpha")) {
              l = I, h = A;
              break;
            }
            if (N && N === T) {
              l = I, h = A;
              break;
            }
          }
      } else {
        l = await this.getLatestTagName(s);
        for (const T of c.getElements("entry")) {
          const A = lo.exec(T.element("link").attribute("href"));
          if (A != null && A[1] === l) {
            h = T;
            break;
          }
        }
      }
    } catch (T) {
      throw (0, lt.newError)(`Cannot parse releases feed: ${T.stack || T.message},
XML:
${a}`, "ERR_UPDATER_INVALID_RELEASE_FEED");
    }
    if (l == null)
      throw (0, lt.newError)("No published versions on GitHub", "ERR_UPDATER_NO_PUBLISHED_VERSIONS");
    let f, p = "", m = "";
    const w = async (T) => {
      p = (0, dn.getChannelFilename)(T), m = (0, dn.newUrlFromBase)(this.getBaseDownloadPath(String(l), p), this.baseUrl);
      const A = this.createRequestOptions(m);
      try {
        return await this.executor.request(A, s);
      } catch (b) {
        throw b instanceof lt.HttpError && b.statusCode === 404 ? (0, lt.newError)(`Cannot find ${p} in the latest release artifacts (${m}): ${b.stack || b.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") : b;
      }
    };
    try {
      let T = this.channel;
      this.updater.allowPrerelease && (!((i = rt.prerelease(l)) === null || i === void 0) && i[0]) && (T = this.getCustomChannelName(String((o = rt.prerelease(l)) === null || o === void 0 ? void 0 : o[0]))), f = await w(T);
    } catch (T) {
      if (this.updater.allowPrerelease)
        f = await w(this.getDefaultChannelName());
      else
        throw T;
    }
    const E = (0, ko.parseUpdateInfo)(f, p, m);
    return E.releaseName == null && (E.releaseName = h.elementValueOrEmpty("title")), E.releaseNotes == null && (E.releaseNotes = pf(this.updater.currentVersion, this.updater.fullChangelog, c, h)), {
      tag: l,
      ...E
    };
  }
  async getLatestTagName(t) {
    const n = this.options, r = n.host == null || n.host === "github.com" ? (0, dn.newUrlFromBase)(`${this.basePath}/latest`, this.baseUrl) : new j_.URL(`${this.computeGithubBasePath(`/repos/${n.owner}/${n.repo}/releases`)}/latest`, this.baseApiUrl);
    try {
      const i = await this.httpRequest(r, { Accept: "application/json" }, t);
      return i == null ? null : JSON.parse(i).tag_name;
    } catch (i) {
      throw (0, lt.newError)(`Unable to find latest version on GitHub (${r}), please ensure a production release exists: ${i.stack || i.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  get basePath() {
    return `/${this.options.owner}/${this.options.repo}/releases`;
  }
  resolveFiles(t) {
    return (0, ko.resolveFiles)(t, this.baseUrl, (n) => this.getBaseDownloadPath(t.tag, n.replace(/ /g, "-")));
  }
  getBaseDownloadPath(t, n) {
    return `${this.basePath}/download/${t}/${n}`;
  }
}
Ct.GitHubProvider = H_;
function El(e) {
  const t = e.elementValueOrEmpty("content");
  return t === "No content." ? "" : t;
}
function pf(e, t, n, r) {
  if (!t)
    return El(r);
  const i = /\/tag\/v?([^/]+)$/;
  let o;
  try {
    o = i.exec(r.element("link").attribute("href"))[1], o = rt.valid(o) ? o : void 0;
  } catch {
  }
  if (o == null)
    return null;
  const s = [];
  for (const a of n.getElements("entry")) {
    let c;
    try {
      const f = i.exec(a.element("link").attribute("href"));
      if (!f)
        continue;
      c = f[1];
    } catch {
      continue;
    }
    if (!rt.valid(c))
      continue;
    const h = rt.gt(c, e.raw), l = rt.lte(c, o);
    h && l && s.push({
      version: c,
      note: El(a)
    });
  }
  return s.sort((a, c) => rt.rcompare(a.version, c.version));
}
var Si = {};
Object.defineProperty(Si, "__esModule", { value: !0 });
Si.GitLabProvider = void 0;
const we = me, co = Rt, q_ = ff, Ur = et, uo = fe;
class G_ extends uo.Provider {
  /**
   * Normalizes filenames by replacing spaces and underscores with dashes.
   *
   * This is a workaround to handle filename formatting differences between tools:
   * - electron-builder formats filenames like "test file.txt" as "test-file.txt"
   * - GitLab may provide asset URLs using underscores, such as "test_file.txt"
   *
   * Because of this mismatch, we can't reliably extract the correct filename from
   * the asset path without normalization. This function ensures consistent matching
   * across different filename formats by converting all spaces and underscores to dashes.
   *
   * @param filename The filename to normalize
   * @returns The normalized filename with spaces and underscores replaced by dashes
   */
  normalizeFilename(t) {
    return t.replace(/ |_/g, "-");
  }
  constructor(t, n, r) {
    super({
      ...r,
      // GitLab might not support multiple range requests efficiently
      isUseMultipleRangeRequest: !1
    }), this.options = t, this.updater = n, this.cachedLatestVersion = null;
    const o = t.host || "gitlab.com";
    this.baseApiUrl = (0, Ur.newBaseUrl)(`https://${o}/api/v4`);
  }
  createRequestOptions(t, n) {
    const r = super.createRequestOptions(t, n);
    return r.redirect = "manual", r;
  }
  get channel() {
    const t = this.updater.channel || this.options.channel;
    return t == null ? this.getDefaultChannelName() : this.getCustomChannelName(t);
  }
  async getLatestVersion() {
    const t = new we.CancellationToken(), n = (0, Ur.newUrlFromBase)(`projects/${this.options.projectId}/releases/permalink/latest`, this.baseApiUrl), r = { Accept: "application/json", ...this.setAuthHeaderForToken(this.options.token || null) };
    let i;
    try {
      i = await this.httpRequest(n, r, t);
    } catch (m) {
      throw (0, we.newError)(`Unable to find latest release on GitLab (${n}): ${m.stack || m.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
    if (!i)
      throw (0, we.newError)("No published releases on GitLab", "ERR_UPDATER_NO_PUBLISHED_VERSIONS");
    let o;
    try {
      o = JSON.parse(i);
    } catch (m) {
      throw (0, we.newError)(`Unable to parse latest release response from GitLab (${n}): response was not valid JSON: ${m.stack || m.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
    if (o.upcoming_release)
      throw (0, we.newError)("Latest GitLab release is scheduled but not yet published", "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    const s = o.tag_name;
    let a = null, c = "", h = null;
    const l = async (m) => {
      c = (0, Ur.getChannelFilename)(m);
      const w = o.assets.links.find((A) => A.name === c);
      if (!w)
        throw (0, we.newError)(`Cannot find ${c} in the latest release assets`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
      h = new co.URL(w.direct_asset_url);
      const E = this.setAuthHeaderForToken(this.options.token || null), T = Object.keys(E).length ? E : void 0;
      try {
        const A = await this.httpRequest(h, T, t);
        if (!A)
          throw (0, we.newError)(`Empty response from ${h}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
        return A;
      } catch (A) {
        throw A instanceof we.HttpError && A.statusCode === 404 ? (0, we.newError)(`Cannot find ${c} in the latest release artifacts (${h}): ${A.stack || A.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") : A;
      }
    };
    try {
      a = await l(this.channel);
    } catch (m) {
      if (this.channel !== this.getDefaultChannelName())
        a = await l(this.getDefaultChannelName());
      else
        throw m;
    }
    if (!a)
      throw (0, we.newError)(`Unable to parse channel data from ${c}`, "ERR_UPDATER_INVALID_UPDATE_INFO");
    const f = (0, uo.parseUpdateInfo)(a, c, h);
    f.releaseName == null && (f.releaseName = o.name), f.releaseNotes == null && (f.releaseNotes = o.description || null);
    const p = {
      tag: s,
      assets: this.convertAssetsToMap(o.assets),
      ...f
    };
    return this.cachedLatestVersion = p, p;
  }
  /**
   * Utility function to convert GitlabReleaseAsset to Map<string, string>
   * Maps asset names to their download URLs
   */
  convertAssetsToMap(t) {
    const n = /* @__PURE__ */ new Map();
    for (const r of t.links)
      n.set(this.normalizeFilename(r.name), r.direct_asset_url);
    return n;
  }
  /**
   * Find blockmap file URL in assets map for a specific filename
   */
  findBlockMapInAssets(t, n) {
    const r = [`${n}.blockmap`, `${this.normalizeFilename(n)}.blockmap`];
    for (const i of r) {
      const o = t.get(i);
      if (o)
        return new co.URL(o);
    }
    return null;
  }
  async fetchReleaseInfoByVersion(t) {
    const n = new we.CancellationToken(), r = [`v${t}`, t];
    for (const i of r) {
      const o = (0, Ur.newUrlFromBase)(`projects/${this.options.projectId}/releases/${encodeURIComponent(i)}`, this.baseApiUrl);
      try {
        const s = { Accept: "application/json", ...this.setAuthHeaderForToken(this.options.token || null) }, a = await this.httpRequest(o, s, n);
        if (a)
          return JSON.parse(a);
      } catch (s) {
        if (s instanceof we.HttpError && s.statusCode === 404)
          continue;
        throw (0, we.newError)(`Unable to find release ${i} on GitLab (${o}): ${s.stack || s.message}`, "ERR_UPDATER_RELEASE_NOT_FOUND");
      }
    }
    throw (0, we.newError)(`Unable to find release with version ${t} (tried: ${r.join(", ")}) on GitLab`, "ERR_UPDATER_RELEASE_NOT_FOUND");
  }
  setAuthHeaderForToken(t) {
    const n = {};
    return t != null && (t.startsWith("Bearer") ? n.authorization = t : n["PRIVATE-TOKEN"] = t), n;
  }
  /**
   * Get version info for blockmap files, using cache when possible
   */
  async getVersionInfoForBlockMap(t) {
    if (this.cachedLatestVersion && this.cachedLatestVersion.version === t)
      return this.cachedLatestVersion.assets;
    const n = await this.fetchReleaseInfoByVersion(t);
    return n && n.assets ? this.convertAssetsToMap(n.assets) : null;
  }
  /**
   * Find blockmap URLs from version assets
   */
  async findBlockMapUrlsFromAssets(t, n, r) {
    let i = null, o = null;
    const s = await this.getVersionInfoForBlockMap(n);
    s && (i = this.findBlockMapInAssets(s, r));
    const a = await this.getVersionInfoForBlockMap(t);
    if (a) {
      const c = r.replace(new RegExp(q_(n), "g"), t);
      o = this.findBlockMapInAssets(a, c);
    }
    return [o, i];
  }
  async getBlockMapFiles(t, n, r, i = null) {
    if (this.options.uploadTarget === "project_upload") {
      const o = t.pathname.split("/").pop() || "", [s, a] = await this.findBlockMapUrlsFromAssets(n, r, o);
      if (!a)
        throw (0, we.newError)(`Cannot find blockmap file for ${r} in GitLab assets`, "ERR_UPDATER_BLOCKMAP_FILE_NOT_FOUND");
      if (!s)
        throw (0, we.newError)(`Cannot find blockmap file for ${n} in GitLab assets`, "ERR_UPDATER_BLOCKMAP_FILE_NOT_FOUND");
      return [s, a];
    } else
      return super.getBlockMapFiles(t, n, r, i);
  }
  resolveFiles(t) {
    return (0, uo.getFileList)(t).map((n) => {
      const i = [
        n.url,
        // Original filename
        this.normalizeFilename(n.url)
        // Normalized filename (spaces/underscores → dashes)
      ].find((s) => t.assets.has(s)), o = i ? t.assets.get(i) : void 0;
      if (!o)
        throw (0, we.newError)(`Cannot find asset "${n.url}" in GitLab release assets. Available assets: ${Array.from(t.assets.keys()).join(", ")}`, "ERR_UPDATER_ASSET_NOT_FOUND");
      return {
        url: new co.URL(o),
        info: n
      };
    });
  }
  toString() {
    return `GitLab (projectId: ${this.options.projectId}, channel: ${this.channel})`;
  }
}
Si.GitLabProvider = G_;
var bi = {};
Object.defineProperty(bi, "__esModule", { value: !0 });
bi.KeygenProvider = void 0;
const yl = me, fo = et, ho = fe;
class V_ extends ho.Provider {
  constructor(t, n, r) {
    super({
      ...r,
      isUseMultipleRangeRequest: !1
    }), this.configuration = t, this.updater = n, this.defaultHostname = "api.keygen.sh";
    const i = this.configuration.host || this.defaultHostname;
    this.baseUrl = (0, fo.newBaseUrl)(`https://${i}/v1/accounts/${this.configuration.account}/artifacts?product=${this.configuration.product}`);
  }
  get channel() {
    return this.updater.channel || this.configuration.channel || "stable";
  }
  async getLatestVersion() {
    const t = new yl.CancellationToken(), n = (0, fo.getChannelFilename)(this.getCustomChannelName(this.channel)), r = (0, fo.newUrlFromBase)(n, this.baseUrl, this.updater.isAddNoCacheQuery);
    try {
      const i = await this.httpRequest(r, {
        Accept: "application/vnd.api+json",
        "Keygen-Version": "1.1"
      }, t);
      return (0, ho.parseUpdateInfo)(i, n, r);
    } catch (i) {
      throw (0, yl.newError)(`Unable to find latest version on ${this.toString()}, please ensure release exists: ${i.stack || i.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  resolveFiles(t) {
    return (0, ho.resolveFiles)(t, this.baseUrl);
  }
  toString() {
    const { account: t, product: n, platform: r } = this.configuration;
    return `Keygen (account: ${t}, product: ${n}, platform: ${r}, channel: ${this.channel})`;
  }
}
bi.KeygenProvider = V_;
var Ci = {};
Object.defineProperty(Ci, "__esModule", { value: !0 });
Ci.PrivateGitHubProvider = void 0;
const Zt = me, W_ = ve, Y_ = ne, wl = Rt, _l = et, z_ = Ct, X_ = fe;
class K_ extends z_.BaseGitHubProvider {
  constructor(t, n, r, i) {
    super(t, "api.github.com", i), this.updater = n, this.token = r;
  }
  createRequestOptions(t, n) {
    const r = super.createRequestOptions(t, n);
    return r.redirect = "manual", r;
  }
  async getLatestVersion() {
    const t = new Zt.CancellationToken(), n = (0, _l.getChannelFilename)(this.getDefaultChannelName()), r = await this.getLatestVersionInfo(t), i = r.assets.find((a) => a.name === n);
    if (i == null)
      throw (0, Zt.newError)(`Cannot find ${n} in the release ${r.html_url || r.name}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
    const o = new wl.URL(i.url);
    let s;
    try {
      s = (0, W_.load)(await this.httpRequest(o, this.configureHeaders("application/octet-stream"), t));
    } catch (a) {
      throw a instanceof Zt.HttpError && a.statusCode === 404 ? (0, Zt.newError)(`Cannot find ${n} in the latest release artifacts (${o}): ${a.stack || a.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") : a;
    }
    return s.assets = r.assets, s;
  }
  get fileExtraDownloadHeaders() {
    return this.configureHeaders("application/octet-stream");
  }
  configureHeaders(t) {
    return {
      accept: t,
      authorization: `token ${this.token}`
    };
  }
  async getLatestVersionInfo(t) {
    const n = this.updater.allowPrerelease;
    let r = this.basePath;
    n || (r = `${r}/latest`);
    const i = (0, _l.newUrlFromBase)(r, this.baseUrl);
    try {
      const o = JSON.parse(await this.httpRequest(i, this.configureHeaders("application/vnd.github.v3+json"), t));
      if (n) {
        const s = o.filter((a) => !a.draft);
        return s.find((a) => a.prerelease) || s[0];
      } else
        return o;
    } catch (o) {
      throw (0, Zt.newError)(`Unable to find latest version on GitHub (${i}), please ensure a production release exists: ${o.stack || o.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  get basePath() {
    return this.computeGithubBasePath(`/repos/${this.options.owner}/${this.options.repo}/releases`);
  }
  resolveFiles(t) {
    return (0, X_.getFileList)(t).map((n) => {
      const r = Y_.posix.basename(n.url).replace(/ /g, "-"), i = t.assets.find((o) => o != null && o.name === r);
      if (i == null)
        throw (0, Zt.newError)(`Cannot find asset "${r}" in: ${JSON.stringify(t.assets, null, 2)}`, "ERR_UPDATER_ASSET_NOT_FOUND");
      return {
        url: new wl.URL(i.url),
        info: n
      };
    });
  }
}
Ci.PrivateGitHubProvider = K_;
Object.defineProperty(Ti, "__esModule", { value: !0 });
Ti.isUrlProbablySupportMultiRangeRequests = mf;
Ti.createClient = nv;
const kr = me, J_ = Ai, vl = hr, Q_ = Ct, Z_ = Si, ev = bi, tv = Ci;
function mf(e) {
  return !e.includes("s3.amazonaws.com");
}
function nv(e, t, n) {
  if (typeof e == "string")
    throw (0, kr.newError)("Please pass PublishConfiguration object", "ERR_UPDATER_INVALID_PROVIDER_CONFIGURATION");
  const r = e.provider;
  switch (r) {
    case "github": {
      const i = e, o = (i.private ? process.env.GH_TOKEN || process.env.GITHUB_TOKEN : null) || i.token;
      return o == null ? new Q_.GitHubProvider(i, t, n) : new tv.PrivateGitHubProvider(i, t, o, n);
    }
    case "bitbucket":
      return new J_.BitbucketProvider(e, t, n);
    case "gitlab":
      return new Z_.GitLabProvider(e, t, n);
    case "keygen":
      return new ev.KeygenProvider(e, t, n);
    case "s3":
    case "spaces":
      return new vl.GenericProvider({
        provider: "generic",
        url: (0, kr.getS3LikeProviderBaseUrl)(e),
        channel: e.channel || null
      }, t, {
        ...n,
        // https://github.com/minio/minio/issues/5285#issuecomment-350428955
        isUseMultipleRangeRequest: !1
      });
    case "generic": {
      const i = e;
      return new vl.GenericProvider(i, t, {
        ...n,
        isUseMultipleRangeRequest: i.useMultipleRangeRequest !== !1 && mf(i.url)
      });
    }
    case "custom": {
      const i = e, o = i.updateProvider;
      if (!o)
        throw (0, kr.newError)("Custom provider not specified", "ERR_UPDATER_INVALID_PROVIDER_CONFIGURATION");
      return new o(i, t, n);
    }
    default:
      throw (0, kr.newError)(`Unsupported provider: ${r}`, "ERR_UPDATER_UNSUPPORTED_PROVIDER");
  }
}
var $i = {}, pr = {}, Sn = {}, zt = {};
Object.defineProperty(zt, "__esModule", { value: !0 });
zt.OperationKind = void 0;
zt.computeOperations = rv;
var Bt;
(function(e) {
  e[e.COPY = 0] = "COPY", e[e.DOWNLOAD = 1] = "DOWNLOAD";
})(Bt || (zt.OperationKind = Bt = {}));
function rv(e, t, n) {
  const r = Al(e.files), i = Al(t.files);
  let o = null;
  const s = t.files[0], a = [], c = s.name, h = r.get(c);
  if (h == null)
    throw new Error(`no file ${c} in old blockmap`);
  const l = i.get(c);
  let f = 0;
  const { checksumToOffset: p, checksumToOldSize: m } = ov(r.get(c), h.offset, n);
  let w = s.offset;
  for (let E = 0; E < l.checksums.length; w += l.sizes[E], E++) {
    const T = l.sizes[E], A = l.checksums[E];
    let b = p.get(A);
    b != null && m.get(A) !== T && (n.warn(`Checksum ("${A}") matches, but size differs (old: ${m.get(A)}, new: ${T})`), b = void 0), b === void 0 ? (f++, o != null && o.kind === Bt.DOWNLOAD && o.end === w ? o.end += T : (o = {
      kind: Bt.DOWNLOAD,
      start: w,
      end: w + T
      // oldBlocks: null,
    }, Tl(o, a, A, E))) : o != null && o.kind === Bt.COPY && o.end === b ? o.end += T : (o = {
      kind: Bt.COPY,
      start: b,
      end: b + T
      // oldBlocks: [checksum]
    }, Tl(o, a, A, E));
  }
  return f > 0 && n.info(`File${s.name === "file" ? "" : " " + s.name} has ${f} changed blocks`), a;
}
const iv = process.env.DIFFERENTIAL_DOWNLOAD_PLAN_BUILDER_VALIDATE_RANGES === "true";
function Tl(e, t, n, r) {
  if (iv && t.length !== 0) {
    const i = t[t.length - 1];
    if (i.kind === e.kind && e.start < i.end && e.start > i.start) {
      const o = [i.start, i.end, e.start, e.end].reduce((s, a) => s < a ? s : a);
      throw new Error(`operation (block index: ${r}, checksum: ${n}, kind: ${Bt[e.kind]}) overlaps previous operation (checksum: ${n}):
abs: ${i.start} until ${i.end} and ${e.start} until ${e.end}
rel: ${i.start - o} until ${i.end - o} and ${e.start - o} until ${e.end - o}`);
    }
  }
  t.push(e);
}
function ov(e, t, n) {
  const r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  let o = t;
  for (let s = 0; s < e.checksums.length; s++) {
    const a = e.checksums[s], c = e.sizes[s], h = i.get(a);
    if (h === void 0)
      r.set(a, o), i.set(a, c);
    else if (n.debug != null) {
      const l = h === c ? "(same size)" : `(size: ${h}, this size: ${c})`;
      n.debug(`${a} duplicated in blockmap ${l}, it doesn't lead to broken differential downloader, just corresponding block will be skipped)`);
    }
    o += c;
  }
  return { checksumToOffset: r, checksumToOldSize: i };
}
function Al(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    t.set(n.name, n);
  return t;
}
Object.defineProperty(Sn, "__esModule", { value: !0 });
Sn.DataSplitter = void 0;
Sn.copyData = gf;
const Mr = me, sv = $t, av = rr, lv = zt, Mo = Buffer.from(`\r
\r
`), Sl = Buffer.from(`

`), cv = Mo.length - 1, uv = 4, fv = 3;
function dv(e) {
  const t = e.indexOf(Mo), n = e.indexOf(Sl);
  return n !== -1 && (t === -1 || n < t) ? { end: n + Sl.length, lineFeedOnly: !0 } : t !== -1 ? { end: t + Mo.length, lineFeedOnly: !1 } : null;
}
var Et;
(function(e) {
  e[e.INIT = 0] = "INIT", e[e.HEADER = 1] = "HEADER", e[e.BODY = 2] = "BODY";
})(Et || (Et = {}));
function gf(e, t, n, r, i) {
  const o = (0, sv.createReadStream)("", {
    fd: n,
    autoClose: !1,
    start: e.start,
    // end is inclusive
    end: e.end - 1
  });
  o.on("error", r), o.once("end", i), o.pipe(t, {
    end: !1
  });
}
class hv extends av.Writable {
  constructor(t, n, r, i, o, s, a, c) {
    super(), this.out = t, this.options = n, this.partIndexToTaskIndex = r, this.partIndexToLength = o, this.finishHandler = s, this.grandTotalBytes = a, this.onProgress = c, this.start = Date.now(), this.nextUpdate = this.start + 1e3, this.transferred = 0, this.delta = 0, this.partIndex = -1, this.headerListTail = null, this.readState = Et.INIT, this.ignoreByteCount = 0, this.remainingPartDataCount = 0, this.actualPartLength = 0, this.boundaryTextLength = i.length, this.boundaryLength = i.length + 4, this.ignoreByteCount = this.boundaryLength - 2;
  }
  get isFinished() {
    return this.partIndex === this.partIndexToLength.length;
  }
  // noinspection JSUnusedGlobalSymbols
  _write(t, n, r) {
    if (this.isFinished) {
      console.error(`Trailing ignored data: ${t.length} bytes`);
      return;
    }
    this.handleData(t).then(() => {
      if (this.onProgress) {
        const i = Date.now();
        (i >= this.nextUpdate || this.transferred === this.grandTotalBytes) && this.grandTotalBytes && (i - this.start) / 1e3 && (this.nextUpdate = i + 1e3, this.onProgress({
          total: this.grandTotalBytes,
          delta: this.delta,
          transferred: this.transferred,
          percent: this.transferred / this.grandTotalBytes * 100,
          bytesPerSecond: Math.round(this.transferred / ((i - this.start) / 1e3))
        }), this.delta = 0);
      }
      r();
    }).catch(r);
  }
  async handleData(t) {
    let n = 0;
    if (this.ignoreByteCount !== 0 && this.remainingPartDataCount !== 0)
      throw (0, Mr.newError)("Internal error", "ERR_DATA_SPLITTER_BYTE_COUNT_MISMATCH");
    if (this.ignoreByteCount > 0) {
      const r = Math.min(this.ignoreByteCount, t.length);
      this.ignoreByteCount -= r, n = r;
    } else if (this.remainingPartDataCount > 0) {
      const r = Math.min(this.remainingPartDataCount, t.length);
      this.remainingPartDataCount -= r, await this.processPartData(t, 0, r), n = r;
    }
    if (n !== t.length) {
      if (this.readState === Et.HEADER) {
        const r = this.searchHeaderListEnd(t, n);
        if (r === -1)
          return;
        n = r, this.readState = Et.BODY;
      }
      for (; ; ) {
        if (this.readState === Et.BODY)
          this.readState = Et.INIT;
        else {
          this.partIndex++;
          let s = this.partIndexToTaskIndex.get(this.partIndex);
          if (s == null)
            if (this.isFinished)
              s = this.options.end;
            else
              throw (0, Mr.newError)("taskIndex is null", "ERR_DATA_SPLITTER_TASK_INDEX_IS_NULL");
          const a = this.partIndex === 0 ? this.options.start : this.partIndexToTaskIndex.get(this.partIndex - 1) + 1;
          if (a < s)
            await this.copyExistingData(a, s);
          else if (a > s)
            throw (0, Mr.newError)("prevTaskIndex must be < taskIndex", "ERR_DATA_SPLITTER_TASK_INDEX_ASSERT_FAILED");
          if (this.isFinished) {
            this.onPartEnd(), this.finishHandler();
            return;
          }
          if (n = this.searchHeaderListEnd(t, n), n === -1) {
            this.readState = Et.HEADER;
            return;
          }
        }
        const r = this.partIndexToLength[this.partIndex], i = n + r, o = Math.min(i, t.length);
        if (await this.processPartStarted(t, n, o), this.remainingPartDataCount = r - (o - n), this.remainingPartDataCount > 0)
          return;
        if (n = i + this.boundaryLength, n >= t.length) {
          this.ignoreByteCount = this.boundaryLength - (t.length - i);
          return;
        }
      }
    }
  }
  copyExistingData(t, n) {
    return new Promise((r, i) => {
      const o = () => {
        if (t === n) {
          r();
          return;
        }
        const s = this.options.tasks[t];
        if (s.kind !== lv.OperationKind.COPY) {
          i(new Error("Task kind must be COPY"));
          return;
        }
        gf(s, this.out, this.options.oldFileFd, i, () => {
          t++, o();
        });
      };
      o();
    });
  }
  searchHeaderListEnd(t, n) {
    const r = this.headerListTail, i = r == null ? 0 : r.length, o = r == null ? t.subarray(n) : Buffer.concat([r, t.subarray(n)]), s = dv(o);
    return s != null ? (this.headerListTail = null, this.boundaryLength = this.boundaryTextLength + (s.lineFeedOnly ? fv : uv), n + s.end - i) : (this.headerListTail = Buffer.from(o.subarray(Math.max(0, o.length - cv))), -1);
  }
  onPartEnd() {
    const t = this.partIndexToLength[this.partIndex - 1];
    if (this.actualPartLength !== t)
      throw (0, Mr.newError)(`Expected length: ${t} differs from actual: ${this.actualPartLength}`, "ERR_DATA_SPLITTER_LENGTH_MISMATCH");
    this.actualPartLength = 0;
  }
  processPartStarted(t, n, r) {
    return this.partIndex !== 0 && this.onPartEnd(), this.processPartData(t, n, r);
  }
  processPartData(t, n, r) {
    this.actualPartLength += r - n, this.transferred += r - n, this.delta += r - n;
    const i = this.out;
    return i.write(n === 0 && t.length === r ? t : t.slice(n, r)) ? Promise.resolve() : new Promise((o, s) => {
      i.on("error", s), i.once("drain", () => {
        i.removeListener("error", s), o();
      });
    });
  }
}
Sn.DataSplitter = hv;
var Ri = {};
Object.defineProperty(Ri, "__esModule", { value: !0 });
Ri.executeTasksUsingMultipleRangeRequests = pv;
Ri.checkIsRangesSupported = jo;
const Bo = me, bl = Sn, Cl = zt;
function pv(e, t, n, r, i) {
  const o = (s) => {
    if (s >= t.length) {
      e.fileMetadataBuffer != null && n.write(e.fileMetadataBuffer), n.end();
      return;
    }
    const a = s + 1e3;
    mv(e, {
      tasks: t,
      start: s,
      end: Math.min(t.length, a),
      oldFileFd: r
    }, n, () => o(a), i);
  };
  return o;
}
function mv(e, t, n, r, i) {
  let o = "bytes=", s = 0, a = 0;
  const c = /* @__PURE__ */ new Map(), h = [];
  for (let p = t.start; p < t.end; p++) {
    const m = t.tasks[p];
    m.kind === Cl.OperationKind.DOWNLOAD && (o += `${m.start}-${m.end - 1}, `, c.set(s, p), s++, h.push(m.end - m.start), a += m.end - m.start);
  }
  if (s <= 1) {
    const p = (m) => {
      if (m >= t.end) {
        r();
        return;
      }
      const w = t.tasks[m++];
      if (w.kind === Cl.OperationKind.COPY)
        (0, bl.copyData)(w, n, t.oldFileFd, i, () => p(m));
      else {
        const E = e.createRequestOptions();
        E.headers.Range = `bytes=${w.start}-${w.end - 1}`;
        const T = e.httpExecutor.createRequest(E, (A) => {
          A.on("error", i), jo(A, i) && (A.pipe(n, {
            end: !1
          }), A.once("end", () => p(m)));
        });
        e.httpExecutor.addErrorAndTimeoutHandlers(T, i), T.end();
      }
    };
    p(t.start);
    return;
  }
  const l = e.createRequestOptions();
  l.headers.Range = o.substring(0, o.length - 2);
  const f = e.httpExecutor.createRequest(l, (p) => {
    if (!jo(p, i))
      return;
    const m = (0, Bo.safeGetHeader)(p, "content-type"), w = /^multipart\/.+?\s*;\s*boundary=(?:"([^"]+)"|([^\s";]+))\s*$/i.exec(m);
    if (w == null) {
      i(new Error(`Content-Type "multipart/byteranges" is expected, but got "${m}"`));
      return;
    }
    let E = !1, T = null;
    const A = () => {
      E = !0, T != null && (clearTimeout(T), T = null), r();
    }, b = new bl.DataSplitter(n, t, c, w[1] || w[2], h, A, a, e.options.onProgress);
    b.on("error", i), p.pipe(b), p.on("end", () => {
      E || (T = setTimeout(() => {
        T = null, !E && (f.abort(), i(new Error("Response ends without calling any handlers")));
      }, 1e4));
    });
  });
  e.httpExecutor.addErrorAndTimeoutHandlers(f, i), f.end();
}
function jo(e, t) {
  if (e.statusCode >= 400)
    return t((0, Bo.createHttpError)(e)), !1;
  if (e.statusCode !== 206) {
    const n = (0, Bo.safeGetHeader)(e, "accept-ranges");
    if (n == null || n === "none")
      return t(new Error(`Server doesn't support Accept-Ranges (response code ${e.statusCode})`)), !1;
  }
  return !0;
}
var Oi = {};
Object.defineProperty(Oi, "__esModule", { value: !0 });
Oi.ProgressDifferentialDownloadCallbackTransform = void 0;
const gv = rr;
var hn;
(function(e) {
  e[e.COPY = 0] = "COPY", e[e.DOWNLOAD = 1] = "DOWNLOAD";
})(hn || (hn = {}));
class Ev extends gv.Transform {
  constructor(t, n, r) {
    super(), this.progressDifferentialDownloadInfo = t, this.cancellationToken = n, this.onProgress = r, this.start = Date.now(), this.transferred = 0, this.delta = 0, this.expectedBytes = 0, this.index = 0, this.operationType = hn.COPY, this.nextUpdate = this.start + 1e3;
  }
  _transform(t, n, r) {
    if (this.cancellationToken.cancelled) {
      r(new Error("cancelled"), null);
      return;
    }
    if (this.operationType == hn.COPY) {
      r(null, t);
      return;
    }
    this.transferred += t.length, this.delta += t.length;
    const i = Date.now();
    i >= this.nextUpdate && this.transferred !== this.expectedBytes && this.transferred !== this.progressDifferentialDownloadInfo.grandTotal && (this.nextUpdate = i + 1e3, this.onProgress({
      total: this.progressDifferentialDownloadInfo.grandTotal,
      delta: this.delta,
      transferred: this.transferred,
      percent: this.transferred / this.progressDifferentialDownloadInfo.grandTotal * 100,
      bytesPerSecond: Math.round(this.transferred / ((i - this.start) / 1e3))
    }), this.delta = 0), r(null, t);
  }
  beginFileCopy() {
    this.operationType = hn.COPY;
  }
  beginRangeDownload() {
    this.operationType = hn.DOWNLOAD, this.expectedBytes += this.progressDifferentialDownloadInfo.expectedByteCounts[this.index++];
  }
  endRangeDownload() {
    this.transferred !== this.progressDifferentialDownloadInfo.grandTotal && this.onProgress({
      total: this.progressDifferentialDownloadInfo.grandTotal,
      delta: this.delta,
      transferred: this.transferred,
      percent: this.transferred / this.progressDifferentialDownloadInfo.grandTotal * 100,
      bytesPerSecond: Math.round(this.transferred / ((Date.now() - this.start) / 1e3))
    });
  }
  // Called when we are 100% done with the connection/download
  _flush(t) {
    if (this.cancellationToken.cancelled) {
      t(new Error("cancelled"));
      return;
    }
    this.onProgress({
      total: this.progressDifferentialDownloadInfo.grandTotal,
      delta: this.delta,
      transferred: this.transferred,
      percent: 100,
      bytesPerSecond: Math.round(this.transferred / ((Date.now() - this.start) / 1e3))
    }), this.delta = 0, this.transferred = 0, t(null);
  }
}
Oi.ProgressDifferentialDownloadCallbackTransform = Ev;
Object.defineProperty(pr, "__esModule", { value: !0 });
pr.DifferentialDownloader = void 0;
const xn = me, po = Ot, yv = $t, wv = Sn, _v = Rt, Br = zt, $l = Ri, vv = Oi;
class Tv {
  // noinspection TypeScriptAbstractClassConstructorCanBeMadeProtected
  constructor(t, n, r) {
    this.blockAwareFileInfo = t, this.httpExecutor = n, this.options = r, this.fileMetadataBuffer = null, this.logger = r.logger;
  }
  createRequestOptions() {
    const t = {
      headers: {
        ...this.options.requestHeaders,
        accept: "*/*"
      }
    };
    return (0, xn.configureRequestUrl)(this.options.newUrl, t), (0, xn.configureRequestOptions)(t), t;
  }
  doDownload(t, n) {
    if (t.version !== n.version)
      throw new Error(`version is different (${t.version} - ${n.version}), full download is required`);
    const r = this.logger, i = (0, Br.computeOperations)(t, n, r);
    r.debug != null && r.debug(JSON.stringify(i, null, 2));
    let o = 0, s = 0;
    for (const c of i) {
      const h = c.end - c.start;
      c.kind === Br.OperationKind.DOWNLOAD ? o += h : s += h;
    }
    const a = this.blockAwareFileInfo.size;
    if (o + s + (this.fileMetadataBuffer == null ? 0 : this.fileMetadataBuffer.length) !== a)
      throw new Error(`Internal error, size mismatch: downloadSize: ${o}, copySize: ${s}, newSize: ${a}`);
    return r.info(`Full: ${Rl(a)}, To download: ${Rl(o)} (${Math.round(o / (a / 100))}%)`), this.downloadFile(i);
  }
  downloadFile(t) {
    const n = [], r = () => Promise.all(n.map((i) => (0, po.close)(i.descriptor).catch((o) => {
      this.logger.error(`cannot close file "${i.path}": ${o}`);
    })));
    return this.doDownloadFile(t, n).then(r).catch((i) => r().catch((o) => {
      try {
        this.logger.error(`cannot close files: ${o}`);
      } catch (s) {
        try {
          console.error(s);
        } catch {
        }
      }
      throw i;
    }).then(() => {
      throw i;
    }));
  }
  async doDownloadFile(t, n) {
    const r = await (0, po.open)(this.options.oldFile, "r");
    n.push({ descriptor: r, path: this.options.oldFile });
    const i = await (0, po.open)(this.options.newFile, "w");
    n.push({ descriptor: i, path: this.options.newFile });
    const o = (0, yv.createWriteStream)(this.options.newFile, { fd: i });
    await new Promise((s, a) => {
      const c = [];
      let h;
      if (!this.options.isUseMultipleRangeRequest && this.options.onProgress) {
        const A = [];
        let b = 0;
        for (const N of t)
          N.kind === Br.OperationKind.DOWNLOAD && (A.push(N.end - N.start), b += N.end - N.start);
        const I = {
          expectedByteCounts: A,
          grandTotal: b
        };
        h = new vv.ProgressDifferentialDownloadCallbackTransform(I, this.options.cancellationToken, this.options.onProgress), c.push(h);
      }
      const l = new xn.DigestTransform(this.blockAwareFileInfo.sha512);
      l.isValidateOnEnd = !1, c.push(l), o.on("finish", () => {
        o.close(() => {
          n.splice(1, 1);
          try {
            l.validate();
          } catch (A) {
            a(A);
            return;
          }
          s(void 0);
        });
      }), c.push(o);
      let f = null;
      for (const A of c)
        A.on("error", a), f == null ? f = A : f = f.pipe(A);
      const p = c[0];
      let m;
      if (this.options.isUseMultipleRangeRequest) {
        m = (0, $l.executeTasksUsingMultipleRangeRequests)(this, t, p, r, a), m(0);
        return;
      }
      let w = 0, E = null;
      this.logger.info(`Differential download: ${this.options.newUrl}`);
      const T = this.createRequestOptions();
      T.redirect = "manual", m = (A) => {
        var b, I;
        if (A >= t.length) {
          this.fileMetadataBuffer != null && p.write(this.fileMetadataBuffer), p.end();
          return;
        }
        const N = t[A++];
        if (N.kind === Br.OperationKind.COPY) {
          h && h.beginFileCopy(), (0, wv.copyData)(N, p, r, a, () => m(A));
          return;
        }
        const j = `bytes=${N.start}-${N.end - 1}`;
        T.headers.range = j, (I = (b = this.logger) === null || b === void 0 ? void 0 : b.debug) === null || I === void 0 || I.call(b, `download range: ${j}`), h && h.beginRangeDownload();
        const V = this.httpExecutor.createRequest(T, (X) => {
          X.on("error", a), X.on("aborted", () => {
            a(new Error("response has been aborted by the server"));
          }), X.statusCode >= 400 && a((0, xn.createHttpError)(X)), X.pipe(p, {
            end: !1
          }), X.once("end", () => {
            h && h.endRangeDownload(), ++w === 100 ? (w = 0, setTimeout(() => m(A), 1e3)) : m(A);
          });
        });
        V.on("redirect", (X, K, L) => {
          this.logger.info(`Redirect to ${Av(L)}`), E = L, (0, xn.configureRequestUrl)(new _v.URL(E), T), V.followRedirect();
        }), this.httpExecutor.addErrorAndTimeoutHandlers(V, a), V.end();
      }, m(0);
    });
  }
  async readRemoteBytes(t, n) {
    const r = Buffer.allocUnsafe(n + 1 - t), i = this.createRequestOptions();
    i.headers.range = `bytes=${t}-${n}`;
    let o = 0;
    if (await this.request(i, (s) => {
      s.copy(r, o), o += s.length;
    }), o !== r.length)
      throw new Error(`Received data length ${o} is not equal to expected ${r.length}`);
    return r;
  }
  request(t, n) {
    return new Promise((r, i) => {
      const o = this.httpExecutor.createRequest(t, (s) => {
        (0, $l.checkIsRangesSupported)(s, i) && (s.on("error", i), s.on("aborted", () => {
          i(new Error("response has been aborted by the server"));
        }), s.on("data", n), s.on("end", () => r()));
      });
      this.httpExecutor.addErrorAndTimeoutHandlers(o, i), o.end();
    });
  }
}
pr.DifferentialDownloader = Tv;
function Rl(e, t = " KB") {
  return new Intl.NumberFormat("en").format((e / 1024).toFixed(2)) + t;
}
function Av(e) {
  const t = e.indexOf("?");
  return t < 0 ? e : e.substring(0, t);
}
Object.defineProperty($i, "__esModule", { value: !0 });
$i.GenericDifferentialDownloader = void 0;
const Sv = pr;
class bv extends Sv.DifferentialDownloader {
  download(t, n) {
    return this.doDownload(t, n);
  }
}
$i.GenericDifferentialDownloader = bv;
var It = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.UpdaterSignal = e.UPDATE_DOWNLOADED = e.DOWNLOAD_PROGRESS = e.CancellationToken = void 0, e.addHandler = r;
  const t = me;
  Object.defineProperty(e, "CancellationToken", { enumerable: !0, get: function() {
    return t.CancellationToken;
  } }), e.DOWNLOAD_PROGRESS = "download-progress", e.UPDATE_DOWNLOADED = "update-downloaded";
  class n {
    constructor(o) {
      this.emitter = o;
    }
    /**
     * Emitted when an authenticating proxy is [asking for user credentials](https://github.com/electron/electron/blob/master/docs/api/client-request.md#event-login).
     */
    login(o) {
      r(this.emitter, "login", o);
    }
    progress(o) {
      r(this.emitter, e.DOWNLOAD_PROGRESS, o);
    }
    updateDownloaded(o) {
      r(this.emitter, e.UPDATE_DOWNLOADED, o);
    }
    updateCancelled(o) {
      r(this.emitter, "update-cancelled", o);
    }
  }
  e.UpdaterSignal = n;
  function r(i, o, s) {
    i.on(o, s);
  }
})(It);
Object.defineProperty(At, "__esModule", { value: !0 });
At.NoOpLogger = At.AppUpdater = void 0;
const Re = me, Cv = ir, $v = si, Rv = Jl, Be = Ot, Ov = ve, mo = mi, Ge = ne, Ut = af, Ol = dr, Iv = vi, Il = lf, Dv = hr, go = Ti, Eo = Zl, Pv = $i, en = It;
class Ts extends Rv.EventEmitter {
  /**
   * Get the update channel. Doesn't return `channel` from the update configuration, only if was previously set.
   */
  get channel() {
    return this._channel;
  }
  /**
   * Set the update channel. Overrides `channel` in the update configuration.
   *
   * `allowDowngrade` will be automatically set to `true`. If this behavior is not suitable for you, simple set `allowDowngrade` explicitly after.
   */
  set channel(t) {
    if (this._channel != null) {
      if (typeof t != "string")
        throw (0, Re.newError)(`Channel must be a string, but got: ${t}`, "ERR_UPDATER_INVALID_CHANNEL");
      if (t.length === 0)
        throw (0, Re.newError)("Channel must be not an empty string", "ERR_UPDATER_INVALID_CHANNEL");
    }
    this._channel = t, this.allowDowngrade = !0;
  }
  /**
   *  Shortcut for explicitly adding auth tokens to request headers
   */
  addAuthHeader(t) {
    this.requestHeaders = Object.assign({}, this.requestHeaders, {
      authorization: t
    });
  }
  // noinspection JSMethodCanBeStatic,JSUnusedGlobalSymbols
  get netSession() {
    return (0, Il.getNetSession)();
  }
  /**
   * The logger. You can pass [electron-log](https://github.com/megahertz/electron-log), [winston](https://github.com/winstonjs/winston) or another logger with the following interface: `{ info(), warn(), error() }`.
   * Set it to `null` if you would like to disable a logging feature.
   */
  get logger() {
    return this._logger;
  }
  set logger(t) {
    this._logger = t ?? new Ef();
  }
  // noinspection JSUnusedGlobalSymbols
  /**
   * test only
   * @private
   */
  set updateConfigPath(t) {
    this.clientPromise = null, this._appUpdateConfigPath = t, this.configOnDisk = new mo.Lazy(() => this.loadUpdateConfig());
  }
  /**
   * Allows developer to override default logic for determining if an update is supported.
   * The default logic compares the `UpdateInfo` minimum system version against the `os.release()` with `semver` package
   */
  get isUpdateSupported() {
    return this._isUpdateSupported;
  }
  set isUpdateSupported(t) {
    t && (this._isUpdateSupported = t);
  }
  /**
   * Allows developer to override default logic for determining if the user is below the rollout threshold.
   * The default logic compares the staging percentage with numerical representation of user ID.
   * An override can define custom logic, or bypass it if needed.
   */
  get isUserWithinRollout() {
    return this._isUserWithinRollout;
  }
  set isUserWithinRollout(t) {
    t && (this._isUserWithinRollout = t);
  }
  constructor(t, n) {
    super(), this.autoDownload = !0, this.autoInstallOnAppQuit = !0, this.autoRunAppAfterInstall = !0, this.allowPrerelease = !1, this.fullChangelog = !1, this.allowDowngrade = !1, this.disableWebInstaller = !1, this.disableDifferentialDownload = !1, this.forceDevUpdateConfig = !1, this.previousBlockmapBaseUrlOverride = null, this._channel = null, this.downloadedUpdateHelper = null, this.requestHeaders = null, this._logger = console, this.signals = new en.UpdaterSignal(this), this._appUpdateConfigPath = null, this._isUpdateSupported = (o) => this.checkIfUpdateSupported(o), this._isUserWithinRollout = (o) => this.isStagingMatch(o), this.clientPromise = null, this.stagingUserIdPromise = new mo.Lazy(() => this.getOrCreateStagingUserId()), this.configOnDisk = new mo.Lazy(() => this.loadUpdateConfig()), this.checkForUpdatesPromise = null, this.downloadPromise = null, this.updateInfoAndProvider = null, this._testOnlyOptions = null, this.on("error", (o) => {
      this._logger.error(`Error: ${o.stack || o.message}`);
    }), n == null ? (this.app = new Iv.ElectronAppAdapter(), this.httpExecutor = new Il.ElectronHttpExecutor((o, s) => this.emit("login", o, s))) : (this.app = n, this.httpExecutor = null);
    const r = this.app.version, i = (0, Ut.parse)(r);
    if (i == null)
      throw (0, Re.newError)(`App version is not a valid semver version: "${r}"`, "ERR_UPDATER_INVALID_VERSION");
    this.currentVersion = i, this.allowPrerelease = Nv(i), t != null && (this.setFeedURL(t), typeof t != "string" && t.requestHeaders && (this.requestHeaders = t.requestHeaders));
  }
  //noinspection JSMethodCanBeStatic,JSUnusedGlobalSymbols
  getFeedURL() {
    return "Deprecated. Do not use it.";
  }
  /**
   * Configure update provider. If value is `string`, [GenericServerOptions](https://www.electron.build/publish#genericserveroptions) will be set with value as `url`.
   * @param options If you want to override configuration in the `app-update.yml`.
   */
  setFeedURL(t) {
    const n = this.createProviderRuntimeOptions();
    let r;
    typeof t == "string" ? r = new Dv.GenericProvider({ provider: "generic", url: t }, this, {
      ...n,
      isUseMultipleRangeRequest: (0, go.isUrlProbablySupportMultiRangeRequests)(t)
    }) : r = (0, go.createClient)(t, this, n), this.clientPromise = Promise.resolve(r);
  }
  /**
   * Asks the server whether there is an update.
   * @returns null if the updater is disabled, otherwise info about the latest version
   */
  checkForUpdates() {
    if (!this.isUpdaterActive())
      return Promise.resolve(null);
    let t = this.checkForUpdatesPromise;
    if (t != null)
      return this._logger.info("Checking for update (already in progress)"), t;
    const n = () => this.checkForUpdatesPromise = null;
    return this._logger.info("Checking for update"), t = this.doCheckForUpdates().then((r) => (n(), r)).catch((r) => {
      throw n(), this.emit("error", r, `Cannot check for updates: ${(r.stack || r).toString()}`), r;
    }), this.checkForUpdatesPromise = t, t;
  }
  isUpdaterActive() {
    return this.app.isPackaged || this.forceDevUpdateConfig ? !0 : (this._logger.info("Skip checkForUpdates because application is not packed and dev update config is not forced"), !1);
  }
  // noinspection JSUnusedGlobalSymbols
  checkForUpdatesAndNotify(t) {
    return this.checkForUpdates().then((n) => n != null && n.downloadPromise ? (n.downloadPromise.then(() => {
      const r = Ts.formatDownloadNotification(n.updateInfo.version, this.app.name, t);
      new Ht.Notification(r).show();
    }), n) : (this._logger.debug != null && this._logger.debug("checkForUpdatesAndNotify called, downloadPromise is null"), n));
  }
  static formatDownloadNotification(t, n, r) {
    return r == null && (r = {
      title: "A new update is ready to install",
      body: "{appName} version {version} has been downloaded and will be automatically installed on exit"
    }), r = {
      title: r.title.replace("{appName}", n).replace("{version}", t),
      body: r.body.replace("{appName}", n).replace("{version}", t)
    }, r;
  }
  async isStagingMatch(t) {
    const n = t.stagingPercentage;
    let r = n;
    if (r == null)
      return !0;
    if (r = parseInt(r, 10), isNaN(r))
      return this._logger.warn(`Staging percentage is NaN: ${n}`), !0;
    r = r / 100;
    const i = await this.stagingUserIdPromise.value, s = Re.UUID.parse(i).readUInt32BE(12) / 4294967295;
    return this._logger.info(`Staging percentage: ${r}, percentage: ${s}, user id: ${i}`), s < r;
  }
  computeFinalHeaders(t) {
    return this.requestHeaders != null && Object.assign(t, this.requestHeaders), t;
  }
  async isUpdateAvailable(t) {
    const n = (0, Ut.parse)(t.version);
    if (n == null)
      throw (0, Re.newError)(`This file could not be downloaded, or the latest version (from update server) does not have a valid semver version: "${t.version}"`, "ERR_UPDATER_INVALID_VERSION");
    const r = this.currentVersion;
    if ((0, Ut.eq)(n, r) || !await Promise.resolve(this.isUpdateSupported(t)) || !await Promise.resolve(this.isUserWithinRollout(t)))
      return !1;
    const o = (0, Ut.gt)(n, r), s = (0, Ut.lt)(n, r);
    return o ? !0 : this.allowDowngrade && s;
  }
  checkIfUpdateSupported(t) {
    const n = t == null ? void 0 : t.minimumSystemVersion, r = (0, $v.release)();
    if (n)
      try {
        if ((0, Ut.lt)(r, n))
          return this._logger.info(`Current OS version ${r} is less than the minimum OS version required ${n} for version ${r}`), !1;
      } catch (i) {
        this._logger.warn(`Failed to compare current OS version(${r}) with minimum OS version(${n}): ${(i.message || i).toString()}`);
      }
    return !0;
  }
  async getUpdateInfoAndProvider() {
    await this.app.whenReady(), this.clientPromise == null && (this.clientPromise = this.configOnDisk.value.then((r) => (0, go.createClient)(r, this, this.createProviderRuntimeOptions())));
    const t = await this.clientPromise, n = await this.stagingUserIdPromise.value;
    return t.setRequestHeaders(this.computeFinalHeaders({ "x-user-staging-id": n })), {
      info: await t.getLatestVersion(),
      provider: t
    };
  }
  createProviderRuntimeOptions() {
    return {
      isUseMultipleRangeRequest: !0,
      platform: this._testOnlyOptions == null ? process.platform : this._testOnlyOptions.platform,
      executor: this.httpExecutor
    };
  }
  async doCheckForUpdates() {
    this.emit("checking-for-update");
    const t = await this.getUpdateInfoAndProvider(), n = t.info;
    if (!await this.isUpdateAvailable(n))
      return this._logger.info(`Update for version ${this.currentVersion.format()} is not available (latest version: ${n.version}, downgrade is ${this.allowDowngrade ? "allowed" : "disallowed"}).`), this.emit("update-not-available", n), {
        isUpdateAvailable: !1,
        versionInfo: n,
        updateInfo: n
      };
    this.updateInfoAndProvider = t, this.onUpdateAvailable(n);
    const r = new Re.CancellationToken();
    return {
      isUpdateAvailable: !0,
      versionInfo: n,
      updateInfo: n,
      cancellationToken: r,
      downloadPromise: this.autoDownload ? this.downloadUpdate(r) : null
    };
  }
  onUpdateAvailable(t) {
    this._logger.info(`Found version ${t.version} (url: ${(0, Re.asArray)(t.files).map((n) => n.url).join(", ")})`), this.emit("update-available", t);
  }
  /**
   * Start downloading update manually. You can use this method if `autoDownload` option is set to `false`.
   * @returns {Promise<Array<string>>} Paths to downloaded files.
   */
  downloadUpdate(t = new Re.CancellationToken()) {
    const n = this.updateInfoAndProvider;
    if (n == null) {
      const i = new Error("Please check update first");
      return this.dispatchError(i), Promise.reject(i);
    }
    if (this.downloadPromise != null)
      return this._logger.info("Downloading update (already in progress)"), this.downloadPromise.then(Dl);
    this._logger.info(`Downloading update from ${(0, Re.asArray)(n.info.files).map((i) => i.url).join(", ")}`);
    const r = (i) => {
      if (!(i instanceof Re.CancellationError))
        try {
          this.dispatchError(i);
        } catch (o) {
          this._logger.warn(`Cannot dispatch error event: ${o.stack || o}`);
        }
      return i;
    };
    return this.downloadPromise = this.doDownloadUpdate({
      updateInfoAndProvider: n,
      requestHeaders: this.computeRequestHeaders(n.provider),
      cancellationToken: t,
      disableWebInstaller: this.disableWebInstaller,
      disableDifferentialDownload: this.disableDifferentialDownload
    }).catch((i) => {
      throw r(i);
    }).finally(() => {
      this.downloadPromise = null;
    }), this.downloadPromise.then(Dl);
  }
  dispatchError(t) {
    this.emit("error", t, (t.stack || t).toString());
  }
  dispatchUpdateDownloaded(t) {
    this.emit(en.UPDATE_DOWNLOADED, t);
  }
  async loadUpdateConfig() {
    return this._appUpdateConfigPath == null && (this._appUpdateConfigPath = this.app.appUpdateConfigPath), (0, Ov.load)(await (0, Be.readFile)(this._appUpdateConfigPath, "utf-8"));
  }
  computeRequestHeaders(t) {
    const n = t.fileExtraDownloadHeaders;
    if (n != null) {
      const r = this.requestHeaders;
      return r == null ? n : {
        ...n,
        ...r
      };
    }
    return this.computeFinalHeaders({ accept: "*/*" });
  }
  async getOrCreateStagingUserId() {
    const t = Ge.join(this.app.userDataPath, ".updaterId");
    try {
      const r = await (0, Be.readFile)(t, "utf-8");
      if (Re.UUID.check(r))
        return r;
      this._logger.warn(`Staging user id file exists, but content was invalid: ${r}`);
    } catch (r) {
      r.code !== "ENOENT" && this._logger.warn(`Couldn't read staging user ID, creating a blank one: ${r}`);
    }
    const n = Re.UUID.v5((0, Cv.randomBytes)(4096), Re.UUID.OID);
    this._logger.info(`Generated new staging user ID: ${n}`);
    try {
      await (0, Be.outputFile)(t, n);
    } catch (r) {
      this._logger.warn(`Couldn't write out staging user ID: ${r}`);
    }
    return n;
  }
  /** @internal */
  get isAddNoCacheQuery() {
    const t = this.requestHeaders;
    if (t == null)
      return !0;
    for (const n of Object.keys(t)) {
      const r = n.toLowerCase();
      if (r === "authorization" || r === "private-token")
        return !1;
    }
    return !0;
  }
  async getOrCreateDownloadHelper() {
    let t = this.downloadedUpdateHelper;
    if (t == null) {
      const n = (await this.configOnDisk.value).updaterCacheDirName, r = this._logger;
      n == null && r.error("updaterCacheDirName is not specified in app-update.yml Was app build using at least electron-builder 20.34.0?");
      const i = Ge.join(this.app.baseCachePath, n || this.app.name);
      r.debug != null && r.debug(`updater cache dir: ${i}`), t = new Ol.DownloadedUpdateHelper(i), this.downloadedUpdateHelper = t;
    }
    return t;
  }
  async executeDownload(t) {
    const n = t.fileInfo, r = {
      headers: t.downloadUpdateOptions.requestHeaders,
      cancellationToken: t.downloadUpdateOptions.cancellationToken,
      sha2: n.info.sha2,
      sha512: n.info.sha512
    };
    this.listenerCount(en.DOWNLOAD_PROGRESS) > 0 && (r.onProgress = (N) => this.emit(en.DOWNLOAD_PROGRESS, N));
    const i = t.downloadUpdateOptions.updateInfoAndProvider.info, o = i.version, s = n.packageInfo;
    function a() {
      const N = decodeURIComponent(t.fileInfo.url.pathname);
      return N.toLowerCase().endsWith(`.${t.fileExtension.toLowerCase()}`) ? Ge.basename(N) : Ge.basename(t.fileInfo.info.url);
    }
    const c = await this.getOrCreateDownloadHelper(), h = c.cacheDirForPendingUpdate;
    await (0, Be.mkdir)(h, { recursive: !0 });
    const l = a();
    let f = Ge.join(h, l);
    const p = s == null ? null : Ge.join(h, `package-${o}${Ge.extname(s.path) || ".7z"}`), m = Ge.join(h, "current.blockmap"), w = Ge.join(c.cacheDir, "current.blockmap"), E = async (N) => (await c.setDownloadedFile(f, p, i, n, l, N), await t.done({
      ...i,
      downloadedFile: f
    }), await (0, Be.pathExists)(m) ? await (0, Be.copyFile)(m, w) : t.downloadUpdateOptions.disableDifferentialDownload || await (0, Be.remove)(w), p == null ? { updateFile: f } : { updateFile: f, packageFile: p }), T = this._logger, A = await c.validateDownloadedPath(f, i, n, T);
    if (A != null)
      return f = A, await E(!1);
    const b = async () => (await c.clear().catch(() => {
    }), await (0, Be.unlink)(f).catch(() => {
    }));
    await (0, Be.remove)(m);
    const I = await (0, Ol.createTempUpdateFile)(`temp-${l}`, h, T);
    try {
      await t.task(I, r, p, b), await (0, Re.retry)(() => (0, Be.rename)(I, f), {
        retries: 60,
        interval: 500,
        shouldRetry: (N) => N instanceof Error && /^EBUSY:/.test(N.message) ? !0 : (T.warn(`Cannot rename temp file to final file: ${N.message || N.stack}`), !1)
      });
    } catch (N) {
      throw await b(), N instanceof Re.CancellationError ? (T.info("cancelled"), this.emit("update-cancelled", i)) : N.code === "ERR_CHECKSUM_MISMATCH" && T.warn(`sha512 checksum mismatch after full download of ${l}: the downloaded file is corrupted or the published update metadata does not match the uploaded file`), N;
    }
    return T.info(`New version ${o} has been downloaded to ${f}`), await E(!0);
  }
  async differentialDownloadInstaller(t, n, r, i, o) {
    let s = !1;
    try {
      if (this._testOnlyOptions != null && !this._testOnlyOptions.isUseDifferentialDownload)
        return !0;
      const a = n.updateInfoAndProvider.provider, c = await a.getBlockMapFiles(t.url, this.app.version, n.updateInfoAndProvider.info.version, this.previousBlockmapBaseUrlOverride);
      this._logger.info(`Download block maps (old: "${c[0]}", new: ${c[1]})`);
      const h = async (E) => {
        const T = await this.httpExecutor.downloadToBuffer(E, {
          headers: n.requestHeaders,
          cancellationToken: n.cancellationToken
        });
        if (T == null || T.length === 0)
          throw new Error(`Blockmap "${E.href}" is empty`);
        try {
          return JSON.parse((0, Eo.gunzipSync)(T).toString());
        } catch (A) {
          throw new Error(`Cannot parse blockmap "${E.href}", error: ${A}`);
        }
      }, l = {
        newUrl: t.url,
        oldFile: Ge.join(this.downloadedUpdateHelper.cacheDir, o),
        logger: this._logger,
        newFile: r,
        isUseMultipleRangeRequest: a.isUseMultipleRangeRequest,
        requestHeaders: n.requestHeaders,
        cancellationToken: n.cancellationToken
      };
      this.listenerCount(en.DOWNLOAD_PROGRESS) > 0 && (l.onProgress = (E) => this.emit(en.DOWNLOAD_PROGRESS, E));
      const f = async (E, T) => {
        const A = Ge.join(T, "current.blockmap");
        await (0, Be.outputFile)(A, (0, Eo.gzipSync)(JSON.stringify(E)));
      }, p = async (E) => {
        const T = Ge.join(E, "current.blockmap");
        try {
          if (await (0, Be.pathExists)(T))
            return JSON.parse((0, Eo.gunzipSync)(await (0, Be.readFile)(T)).toString());
        } catch (A) {
          this._logger.warn(`Cannot parse blockmap "${T}", error: ${A}`);
        }
        return null;
      }, m = await h(c[1]);
      await f(m, this.downloadedUpdateHelper.cacheDirForPendingUpdate);
      let w = await p(this.downloadedUpdateHelper.cacheDir);
      return s = w != null, w == null && (this._logger.info(`No cached blockmap for the old installer, downloading it from "${c[0]}"`), w = await h(c[0])), await new Pv.GenericDifferentialDownloader(t.info, this.httpExecutor, l).download(w, m), !1;
    } catch (a) {
      if (a.code === "ERR_CHECKSUM_MISMATCH" && this._logger.warn(`sha512 checksum mismatch after differential download (old blockmap ${s ? "was read from the local cache" : "was downloaded from the server"}): cached "${o}" is likely out of sync with the old blockmap, e.g. because one of them was replaced or evicted independently of the other`), this._logger.error(`Cannot download differentially, fallback to full download: ${a.stack || a}`), this._testOnlyOptions != null)
        throw a;
      return !0;
    }
  }
}
At.AppUpdater = Ts;
function Nv(e) {
  const t = (0, Ut.prerelease)(e);
  return t != null && t.length > 0;
}
class Ef {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  info(t) {
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  warn(t) {
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  error(t) {
  }
}
At.NoOpLogger = Ef;
function Dl({ updateFile: e, packageFile: t }) {
  return t == null ? [e] : [e, t];
}
Object.defineProperty(Wt, "__esModule", { value: !0 });
Wt.BaseUpdater = void 0;
const Pl = oi, yo = ne, Fv = At;
class xv extends Fv.AppUpdater {
  constructor(t, n) {
    super(t, n), this.quitAndInstallCalled = !1, this.quitHandlerAdded = !1;
  }
  quitAndInstall(t = !1, n = !1) {
    this._logger.info("Install on explicit quitAndInstall"), this.install(t, t ? n : this.autoRunAppAfterInstall) ? setImmediate(() => {
      Ht.autoUpdater.emit("before-quit-for-update"), this.app.quit();
    }) : this.quitAndInstallCalled = !1;
  }
  executeDownload(t) {
    return super.executeDownload({
      ...t,
      done: (n) => (this.dispatchUpdateDownloaded(n), this.addQuitHandler(), Promise.resolve())
    });
  }
  get installerPath() {
    return this.downloadedUpdateHelper == null ? null : this.downloadedUpdateHelper.file;
  }
  // must be sync (because quit even handler is not async)
  install(t = !1, n = !1) {
    if (this.quitAndInstallCalled)
      return this._logger.warn("install call ignored: quitAndInstallCalled is set to true"), !1;
    const r = this.downloadedUpdateHelper, i = this.installerPath, o = r == null ? null : r.downloadedFileInfo;
    if (i == null || o == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    this.quitAndInstallCalled = !0;
    try {
      return this._logger.info(`Install: isSilent: ${t}, isForceRunAfter: ${n}`), this.doInstall({
        isSilent: t,
        isForceRunAfter: n,
        isAdminRightsRequired: o.isAdminRightsRequired
      });
    } catch (s) {
      return this.dispatchError(s), !1;
    }
  }
  addQuitHandler() {
    this.quitHandlerAdded || !this.autoInstallOnAppQuit || (this.quitHandlerAdded = !0, this.app.onQuit((t) => {
      if (this.quitAndInstallCalled) {
        this._logger.info("Update installer has already been triggered. Quitting application.");
        return;
      }
      if (!this.autoInstallOnAppQuit) {
        this._logger.info("Update will not be installed on quit because autoInstallOnAppQuit is set to false.");
        return;
      }
      if (t !== 0) {
        this._logger.info(`Update will be not installed on quit because application is quitting with exit code ${t}`);
        return;
      }
      this._logger.info("Auto install update on quit"), this.install(!0, !1);
    }));
  }
  /**
   * Strips relative-path entries from a PATH string.
   * Prevents PATH-poisoning where a writable directory earlier in PATH shadows
   * a trusted package manager binary.
   */
  sanitizeEnvPath(t) {
    return t.split(yo.delimiter).filter((n) => yo.isAbsolute(n)).join(yo.delimiter);
  }
  spawnSyncLog(t, n = [], r = {}) {
    var i;
    this._logger.info(`Executing: ${t} with args: ${n}`);
    const o = { ...process.env, ...r }, s = (0, Pl.spawnSync)(t, n, {
      env: { ...o, PATH: this.sanitizeEnvPath((i = o.PATH) !== null && i !== void 0 ? i : "") },
      encoding: "utf-8",
      shell: !0
    }), { error: a, status: c, stdout: h, stderr: l } = s;
    if (a != null)
      throw this._logger.error(l), a;
    if (c != null && c !== 0)
      throw this._logger.error(l), new Error(`Command ${t} exited with code ${c}`);
    return h.trim();
  }
  /**
   * This handles both node 8 and node 10 way of emitting error when spawning a process
   *   - node 8: Throws the error
   *   - node 10: Emit the error(Need to listen with on)
   */
  // https://github.com/electron-userland/electron-builder/issues/1129
  // Node 8 sends errors: https://nodejs.org/dist/latest-v8.x/docs/api/errors.html#errors_common_system_errors
  async spawnLog(t, n = [], r = void 0, i = "ignore") {
    return this._logger.info(`Executing: ${t} with args: ${n}`), new Promise((o, s) => {
      try {
        const a = { stdio: i, env: r, detached: !0 }, c = (0, Pl.spawn)(t, n, a);
        c.on("error", (h) => {
          s(h);
        }), c.unref(), c.pid !== void 0 && o(!0);
      } catch (a) {
        s(a);
      }
    });
  }
}
Wt.BaseUpdater = xv;
var Jn = {}, mr = {};
Object.defineProperty(mr, "__esModule", { value: !0 });
mr.FileWithEmbeddedBlockMapDifferentialDownloader = void 0;
const tn = Ot, Lv = pr, Uv = Zl;
class kv extends Lv.DifferentialDownloader {
  async download() {
    const t = this.blockAwareFileInfo, n = t.size, r = n - (t.blockMapSize + 4);
    this.fileMetadataBuffer = await this.readRemoteBytes(r, n - 1);
    const i = yf(this.fileMetadataBuffer.slice(0, this.fileMetadataBuffer.length - 4));
    await this.doDownload(await Mv(this.options.oldFile), i);
  }
}
mr.FileWithEmbeddedBlockMapDifferentialDownloader = kv;
function yf(e) {
  return JSON.parse((0, Uv.inflateRawSync)(e).toString());
}
async function Mv(e) {
  const t = await (0, tn.open)(e, "r");
  try {
    const n = (await (0, tn.fstat)(t)).size, r = Buffer.allocUnsafe(4);
    await (0, tn.read)(t, r, 0, r.length, n - r.length);
    const i = Buffer.allocUnsafe(r.readUInt32BE(0));
    return await (0, tn.read)(t, i, 0, i.length, n - r.length - i.length), await (0, tn.close)(t), yf(i);
  } catch (n) {
    throw await (0, tn.close)(t), n;
  }
}
Object.defineProperty(Jn, "__esModule", { value: !0 });
Jn.AppImageUpdater = void 0;
const wo = me, Nl = oi, Bv = Ot, jv = $t, nn = ne, Hv = Wt, qv = mr, Gv = fe, Fl = It;
class Vv extends Hv.BaseUpdater {
  constructor(t, n) {
    super(t, n);
  }
  isUpdaterActive() {
    return process.env.APPIMAGE == null && !this.forceDevUpdateConfig ? (process.env.SNAP == null ? this._logger.warn("APPIMAGE env is not defined, current application is not an AppImage") : this._logger.info("SNAP env is defined, updater is disabled"), !1) : super.isUpdaterActive();
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, Gv.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "AppImage", ["rpm", "deb", "pacman"]);
    return this.executeDownload({
      fileExtension: "AppImage",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        const s = process.env.APPIMAGE;
        if (s == null)
          throw (0, wo.newError)("APPIMAGE env is not defined", "ERR_UPDATER_OLD_FILE_NOT_FOUND");
        (t.disableDifferentialDownload || await this.downloadDifferential(r, s, i, n, t)) && await this.httpExecutor.download(r.url, i, o), await (0, Bv.chmod)(i, 493);
      }
    });
  }
  async downloadDifferential(t, n, r, i, o) {
    try {
      const s = {
        newUrl: t.url,
        oldFile: n,
        logger: this._logger,
        newFile: r,
        isUseMultipleRangeRequest: i.isUseMultipleRangeRequest,
        requestHeaders: o.requestHeaders,
        cancellationToken: o.cancellationToken
      };
      return this.listenerCount(Fl.DOWNLOAD_PROGRESS) > 0 && (s.onProgress = (a) => this.emit(Fl.DOWNLOAD_PROGRESS, a)), await new qv.FileWithEmbeddedBlockMapDifferentialDownloader(t.info, this.httpExecutor, s).download(), !1;
    } catch (s) {
      return this._logger.error(`Cannot download differentially, fallback to full download: ${s.stack || s}`), process.platform === "linux";
    }
  }
  doInstall(t) {
    const n = process.env.APPIMAGE;
    if (n == null)
      throw (0, wo.newError)("APPIMAGE env is not defined", "ERR_UPDATER_OLD_FILE_NOT_FOUND");
    if (!nn.isAbsolute(n) || n.includes("\0"))
      throw (0, wo.newError)(`APPIMAGE env is not a valid absolute path: "${n}"`, "ERR_UPDATER_OLD_FILE_NOT_FOUND");
    (0, jv.unlinkSync)(n);
    let r;
    const i = nn.basename(n), o = this.installerPath;
    if (o == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    nn.basename(o) === i || !/\d+\.\d+\.\d+/.test(i) ? r = n : r = nn.join(nn.dirname(n), nn.basename(o)), (0, Nl.execFileSync)("mv", ["-f", o, r]), r !== n && this.emit("appimage-filename-updated", r);
    const s = {
      ...process.env,
      APPIMAGE_SILENT_INSTALL: "true"
    };
    return t.isForceRunAfter ? this.spawnLog(r, [], s) : (s.APPIMAGE_EXIT_AFTER_INSTALL = "true", (0, Nl.execFileSync)(r, [], { env: s })), !0;
  }
}
Jn.AppImageUpdater = Vv;
var Qn = {}, bn = {};
Object.defineProperty(bn, "__esModule", { value: !0 });
bn.LinuxUpdater = void 0;
const Wv = Wt, Yv = /^[a-zA-Z0-9_-]+$/;
class zv extends Wv.BaseUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /**
   * Returns true if the current process is running as root.
   */
  isRunningAsRoot() {
    var t;
    return ((t = process.getuid) === null || t === void 0 ? void 0 : t.call(process)) === 0;
  }
  /**
   * Sanitizes the installer path for use with shell:true spawn calls.
   * Backslash-escapes metacharacters that have special meaning in POSIX shell.
   * Note: paths containing single-quotes (') are not supported.
   */
  get installerPath() {
    const t = super.installerPath;
    return t == null ? null : t.replace(/\\/g, "\\\\").replace(/([`$!" ;|&()<>])/g, "\\$1").replace(/[\n\r]/g, "");
  }
  runCommandWithSudoIfNeeded(t) {
    if (this.isRunningAsRoot())
      return this._logger.info("Running as root, no need to use sudo"), this.spawnSyncLog(t[0], t.slice(1));
    const { name: n } = this.app, i = `"${n.replace(/["`$\\!\n\r;|&<>(){}*?[\]#~]/g, "")} would like to update"`, o = this.sudoWithArgs(i);
    this._logger.info(`Running as non-root user, using sudo to install: ${o}`);
    let s = '"';
    return (/pkexec/i.test(o[0]) || o[0] === "sudo") && (s = ""), this.spawnSyncLog(o[0], [...o.length > 1 ? o.slice(1) : [], `${s}/bin/bash`, "-c", `'${t.join(" ")}'${s}`]);
  }
  sudoWithArgs(t) {
    const n = this.determineSudoCommand(), r = [n];
    return /kdesudo/i.test(n) ? (r.push("--comment", t), r.push("-c")) : /gksudo/i.test(n) ? r.push("--message", t) : /pkexec/i.test(n) && r.push("--disable-internal-agent"), r;
  }
  hasCommand(t) {
    try {
      return this.spawnSyncLog("command", ["-v", t]), !0;
    } catch {
      return !1;
    }
  }
  determineSudoCommand() {
    const t = ["gksudo", "kdesudo", "pkexec", "beesu"];
    for (const n of t)
      if (this.hasCommand(n))
        return n;
    return "sudo";
  }
  /**
   * Detects the package manager to use based on the available commands.
   * Allows overriding the default behavior by setting the ELECTRON_BUILDER_LINUX_PACKAGE_MANAGER environment variable.
   * If the environment variable is set, it will be used directly. (This is useful for testing each package manager logic path.)
   * Otherwise, it checks for the presence of the specified package manager commands in the order provided.
   * @param pms - An array of package manager commands to check for, in priority order.
   * @returns The detected package manager command or "unknown" if none are found.
   */
  detectPackageManager(t) {
    var n;
    let r = t;
    const i = (n = process.env.ELECTRON_BUILDER_LINUX_PACKAGE_MANAGER) === null || n === void 0 ? void 0 : n.trim();
    i && (Yv.test(i) ? r = [i] : this._logger.warn(`ELECTRON_BUILDER_LINUX_PACKAGE_MANAGER "${i}" contains unsafe characters. Ignoring override.`));
    for (const a of r)
      if (this.hasCommand(a))
        return a;
    const o = i ? `ELECTRON_BUILDER_LINUX_PACKAGE_MANAGER override "${i}", ` : "", s = t[0];
    return this._logger.warn(`No package manager found in the list: ${o}${t.join(", ")}. Utilizing default: ${s}`), s;
  }
}
bn.LinuxUpdater = zv;
Object.defineProperty(Qn, "__esModule", { value: !0 });
Qn.DebUpdater = void 0;
const Xv = fe, xl = It, Kv = bn;
class As extends Kv.LinuxUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, Xv.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "deb", ["AppImage", "rpm", "pacman"]);
    return this.executeDownload({
      fileExtension: "deb",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        this.listenerCount(xl.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(xl.DOWNLOAD_PROGRESS, s)), await this.httpExecutor.download(r.url, i, o);
      }
    });
  }
  doInstall(t) {
    const n = this.installerPath;
    if (n == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    if (!this.hasCommand("dpkg") && !this.hasCommand("apt"))
      return this.dispatchError(new Error("Neither dpkg nor apt command found. Cannot install .deb package.")), !1;
    const r = ["dpkg", "apt"], i = this.detectPackageManager(r);
    try {
      As.installWithCommandRunner(i, n, this.runCommandWithSudoIfNeeded.bind(this), this._logger);
    } catch (o) {
      return this.dispatchError(o), !1;
    }
    return t.isForceRunAfter && this.app.relaunch(), !0;
  }
  static installWithCommandRunner(t, n, r, i) {
    var o;
    if (t === "dpkg")
      try {
        r(["dpkg", "-i", n]);
      } catch (s) {
        i.warn((o = s.message) !== null && o !== void 0 ? o : s), i.warn("dpkg installation failed, trying to fix broken dependencies with apt-get"), r(["apt-get", "install", "-f", "-y"]);
      }
    else if (t === "apt")
      i.warn("Using apt to install a local .deb. This may fail for unsigned packages unless properly configured."), r([
        "apt",
        "install",
        "-y",
        "--allow-unauthenticated",
        // needed for unsigned .debs
        "--allow-downgrades",
        // allow lower version installs
        "--allow-change-held-packages",
        n
      ]);
    else
      throw new Error(`Package manager ${t} not supported`);
  }
}
Qn.DebUpdater = As;
var Zn = {};
Object.defineProperty(Zn, "__esModule", { value: !0 });
Zn.PacmanUpdater = void 0;
const Ll = It, Jv = fe, Qv = bn;
class Ss extends Qv.LinuxUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, Jv.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "pacman", ["AppImage", "deb", "rpm"]);
    return this.executeDownload({
      fileExtension: "pacman",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        this.listenerCount(Ll.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(Ll.DOWNLOAD_PROGRESS, s)), await this.httpExecutor.download(r.url, i, o);
      }
    });
  }
  doInstall(t) {
    const n = this.installerPath;
    if (n == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    try {
      Ss.installWithCommandRunner(n, this.runCommandWithSudoIfNeeded.bind(this), this._logger);
    } catch (r) {
      return this.dispatchError(r), !1;
    }
    return t.isForceRunAfter && this.app.relaunch(), !0;
  }
  static installWithCommandRunner(t, n, r) {
    var i;
    try {
      n(["pacman", "-U", "--noconfirm", t]);
    } catch (o) {
      r.warn((i = o.message) !== null && i !== void 0 ? i : o), r.warn("pacman installation failed, attempting to update package database and retry");
      try {
        n(["pacman", "-Sy", "--noconfirm"]), n(["pacman", "-U", "--noconfirm", t]);
      } catch (s) {
        throw r.error("Retry after pacman -Sy failed"), s;
      }
    }
  }
}
Zn.PacmanUpdater = Ss;
var er = {};
Object.defineProperty(er, "__esModule", { value: !0 });
er.RpmUpdater = void 0;
const Ul = It, Zv = fe, eT = bn;
class bs extends eT.LinuxUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, Zv.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "rpm", ["AppImage", "deb", "pacman"]);
    return this.executeDownload({
      fileExtension: "rpm",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        this.listenerCount(Ul.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(Ul.DOWNLOAD_PROGRESS, s)), await this.httpExecutor.download(r.url, i, o);
      }
    });
  }
  doInstall(t) {
    const n = this.installerPath;
    if (n == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    const r = ["zypper", "dnf", "yum", "rpm"], i = this.detectPackageManager(r);
    try {
      bs.installWithCommandRunner(i, n, this.runCommandWithSudoIfNeeded.bind(this), this._logger);
    } catch (o) {
      return this.dispatchError(o), !1;
    }
    return t.isForceRunAfter && this.app.relaunch(), !0;
  }
  static installWithCommandRunner(t, n, r, i) {
    if (t === "zypper")
      return r(["zypper", "--non-interactive", "--no-refresh", "install", "--allow-unsigned-rpm", "-f", n]);
    if (t === "dnf")
      return r(["dnf", "install", "--nogpgcheck", "-y", n]);
    if (t === "yum")
      return r(["yum", "install", "--nogpgcheck", "-y", n]);
    if (t === "rpm")
      return i.warn("Installing with rpm only (no dependency resolution)."), r(["rpm", "-Uvh", "--replacepkgs", "--replacefiles", "--nodeps", n]);
    throw new Error(`Package manager ${t} not supported`);
  }
}
er.RpmUpdater = bs;
var tr = {};
Object.defineProperty(tr, "__esModule", { value: !0 });
tr.MacUpdater = void 0;
const kl = me, _o = Ot, tT = $t, Ml = ne, nT = Id, rT = At, iT = fe, Bl = oi, jl = ir;
class Cs extends rT.AppUpdater {
  constructor(t, n) {
    super(t, n), this.nativeUpdater = Ht.autoUpdater, this.squirrelDownloadedUpdate = !1, this.nativeUpdater.on("error", (r) => {
      this._logger.warn(r), this.emit("error", r);
    }), this.nativeUpdater.on("update-downloaded", () => {
      this.squirrelDownloadedUpdate = !0, this.debug("nativeUpdater.update-downloaded");
    });
  }
  /** Filters update files to the appropriate architecture.
   * On arm64 Macs (including Rosetta), arm64 files are preferred when available.
   * On x64 Macs, arm64 files are excluded. */
  static filterFilesForArch(t, n) {
    const r = (i) => {
      var o;
      return i.url.pathname.includes("arm64") || ((o = i.info.url) === null || o === void 0 ? void 0 : o.includes("arm64"));
    };
    return n && t.some(r) ? t.filter((i) => n === r(i)) : t.filter((i) => !r(i));
  }
  debug(t) {
    this._logger.debug != null && this._logger.debug(t);
  }
  closeServerIfExists() {
    this.server && (this.debug("Closing proxy server"), this.server.close((t) => {
      t && this.debug("proxy server wasn't already open, probably attempted closing again as a safety check before quit");
    }));
  }
  async doDownloadUpdate(t) {
    let n = t.updateInfoAndProvider.provider.resolveFiles(t.updateInfoAndProvider.info);
    const r = this._logger, i = "sysctl.proc_translated";
    let o = !1;
    try {
      this.debug("Checking for macOS Rosetta environment"), o = (0, Bl.execFileSync)("sysctl", [i], { encoding: "utf8" }).includes(`${i}: 1`), r.info(`Checked for macOS Rosetta environment (isRosetta=${o})`);
    } catch (l) {
      r.warn(`sysctl shell command to check for macOS Rosetta environment failed: ${l}`);
    }
    let s = !1;
    try {
      this.debug("Checking for arm64 in uname");
      const f = (0, Bl.execFileSync)("uname", ["-a"], { encoding: "utf8" }).includes("ARM");
      r.info(`Checked 'uname -a': arm64=${f}`), s = s || f;
    } catch (l) {
      r.warn(`uname shell command to check for arm64 failed: ${l}`);
    }
    s = s || process.arch === "arm64" || o, n = Cs.filterFilesForArch(n, s);
    const a = (0, iT.findFile)(n, "zip", ["pkg", "dmg"]);
    if (a == null)
      throw (0, kl.newError)(`ZIP file not provided: ${(0, kl.safeStringifyJson)(n)}`, "ERR_UPDATER_ZIP_FILE_NOT_FOUND");
    const c = t.updateInfoAndProvider.provider, h = "update.zip";
    return this.executeDownload({
      fileExtension: "zip",
      fileInfo: a,
      downloadUpdateOptions: t,
      task: async (l, f) => {
        const p = Ml.join(this.downloadedUpdateHelper.cacheDir, h), m = () => (0, _o.pathExistsSync)(p) ? !t.disableDifferentialDownload : (r.info("Unable to locate previous update.zip for differential download (is this first install?), falling back to full download"), !1);
        let w = !0;
        m() && (w = await this.differentialDownloadInstaller(a, t, l, c, h)), w && await this.httpExecutor.download(a.url, l, f);
      },
      done: async (l) => {
        if (!t.disableDifferentialDownload)
          try {
            const f = Ml.join(this.downloadedUpdateHelper.cacheDir, h);
            await (0, _o.copyFile)(l.downloadedFile, f);
          } catch (f) {
            this._logger.warn(`Unable to copy file for caching for future differential downloads: ${f.message}`);
          }
        return this.updateDownloaded(a, l);
      }
    });
  }
  async updateDownloaded(t, n) {
    var r;
    const i = n.downloadedFile, o = (r = t.info.size) !== null && r !== void 0 ? r : (await (0, _o.stat)(i)).size, s = this._logger, a = `fileToProxy=${t.url.href}`;
    this.closeServerIfExists(), this.debug(`Creating proxy server for native Squirrel.Mac (${a})`), this.server = (0, nT.createServer)(), this.debug(`Proxy server for native Squirrel.Mac is created (${a})`), this.server.on("close", () => {
      s.info(`Proxy server for native Squirrel.Mac is closed (${a})`);
    });
    const c = (h) => {
      const l = h.address();
      return typeof l == "string" ? l : `http://127.0.0.1:${l == null ? void 0 : l.port}`;
    };
    return await new Promise((h, l) => {
      const f = (0, jl.randomBytes)(64).toString("base64").replace(/\//g, "_").replace(/\+/g, "-"), p = Buffer.from(`autoupdater:${f}`, "ascii"), m = `/${(0, jl.randomBytes)(64).toString("hex")}.zip`;
      this.server.on("request", (w, E) => {
        const T = w.url;
        if (s.info(`${T} requested`), T === "/") {
          if (!w.headers.authorization || w.headers.authorization.indexOf("Basic ") === -1) {
            E.statusCode = 401, E.statusMessage = "Invalid Authentication Credentials", E.end(), s.warn("No authenthication info");
            return;
          }
          const I = w.headers.authorization.split(" ")[1], N = Buffer.from(I, "base64").toString("ascii"), [j, V] = N.split(":");
          if (j !== "autoupdater" || V !== f) {
            E.statusCode = 401, E.statusMessage = "Invalid Authentication Credentials", E.end(), s.warn("Invalid authenthication credentials");
            return;
          }
          const X = Buffer.from(`{ "url": "${c(this.server)}${m}" }`);
          E.writeHead(200, { "Content-Type": "application/json", "Content-Length": X.length }), E.end(X);
          return;
        }
        if (!T.startsWith(m)) {
          s.warn(`${T} requested, but not supported`), E.writeHead(404), E.end();
          return;
        }
        s.info(`${m} requested by Squirrel.Mac, pipe ${i}`);
        let A = !1;
        E.on("finish", () => {
          A || (this.nativeUpdater.removeListener("error", l), h([]));
        });
        const b = (0, tT.createReadStream)(i);
        b.on("error", (I) => {
          try {
            E.end();
          } catch (N) {
            s.warn(`cannot end response: ${N}`);
          }
          A = !0, this.nativeUpdater.removeListener("error", l), l(new Error(`Cannot pipe "${i}": ${I}`));
        }), E.writeHead(200, {
          "Content-Type": "application/zip",
          "Content-Length": o
        }), b.pipe(E);
      }), this.debug(`Proxy server for native Squirrel.Mac is starting to listen (${a})`), this.server.listen(0, "127.0.0.1", () => {
        this.debug(`Proxy server for native Squirrel.Mac is listening (address=${c(this.server)}, ${a})`), this.nativeUpdater.setFeedURL({
          url: c(this.server),
          headers: {
            "Cache-Control": "no-cache",
            Authorization: `Basic ${p.toString("base64")}`
          }
        }), this.dispatchUpdateDownloaded(n), this.autoInstallOnAppQuit ? (this.nativeUpdater.once("error", l), this.nativeUpdater.checkForUpdates()) : h([]);
      });
    });
  }
  handleUpdateDownloaded() {
    this.autoRunAppAfterInstall ? this.nativeUpdater.quitAndInstall() : this.app.quit(), this.closeServerIfExists();
  }
  quitAndInstall() {
    this.squirrelDownloadedUpdate ? this.handleUpdateDownloaded() : (this.nativeUpdater.on("update-downloaded", () => this.handleUpdateDownloaded()), this.autoInstallOnAppQuit || this.nativeUpdater.checkForUpdates());
  }
}
tr.MacUpdater = Cs;
var nr = {}, $s = {};
Object.defineProperty($s, "__esModule", { value: !0 });
$s.verifySignature = sT;
const Hl = me, wf = oi, oT = si, ql = ne;
function _f(e, t) {
  return ['set "PSModulePath=" & chcp 65001 >NUL & powershell.exe', ["-NoProfile", "-NonInteractive", "-InputFormat", "None", "-Command", e], {
    shell: !0,
    timeout: t
  }];
}
function sT(e, t, n) {
  return new Promise((r, i) => {
    const o = t.replace(/'/g, "''");
    n.info(`Verifying signature ${o}`), (0, wf.execFile)(..._f(`"Get-AuthenticodeSignature -LiteralPath '${o}' | ConvertTo-Json -Compress"`, 20 * 1e3), (s, a, c) => {
      var h;
      try {
        if (s != null || c) {
          vo(n, s, c, i), r(null);
          return;
        }
        const l = aT(a);
        if (l.Status === 0) {
          try {
            const w = ql.normalize(l.Path), E = ql.normalize(t);
            if (n.info(`LiteralPath: ${w}. Update Path: ${E}`), w !== E) {
              vo(n, new Error(`LiteralPath of ${w} is different than ${E}`), c, i), r(null);
              return;
            }
          } catch (w) {
            n.warn(`Unable to verify LiteralPath of update asset due to missing data.Path. Skipping this step of validation. Message: ${(h = w.message) !== null && h !== void 0 ? h : w.stack}`);
          }
          const p = (0, Hl.parseDn)(l.SignerCertificate.Subject);
          let m = !1;
          for (const w of e) {
            const E = (0, Hl.parseDn)(w);
            if (E.size ? m = Array.from(E.keys()).every((A) => E.get(A) === p.get(A)) : w === p.get("CN") && (n.warn(`Signature validated using only CN ${w}. Please add your full Distinguished Name (DN) to publisherNames configuration`), m = !0), m) {
              r(null);
              return;
            }
          }
        }
        const f = `publisherNames: ${e.join(" | ")}, raw info: ` + JSON.stringify(l, (p, m) => p === "RawData" ? void 0 : m, 2);
        n.warn(`Sign verification failed, installer signed with incorrect certificate: ${f}`), r(f);
      } catch (l) {
        vo(n, l, null, i), r(null);
        return;
      }
    });
  });
}
function aT(e) {
  const t = JSON.parse(e);
  delete t.PrivateKey, delete t.IsOSBinary, delete t.SignatureType;
  const n = t.SignerCertificate;
  return n != null && (delete n.Archived, delete n.Extensions, delete n.Handle, delete n.HasPrivateKey, delete n.SubjectName), t;
}
function vo(e, t, n, r) {
  if (lT()) {
    e.warn(`Cannot execute Get-AuthenticodeSignature: ${t || n}. Ignoring signature validation due to unsupported powershell version. Please upgrade to powershell 3 or higher.`);
    return;
  }
  try {
    (0, wf.execFileSync)(..._f("ConvertTo-Json test", 10 * 1e3));
  } catch (i) {
    e.warn(`Cannot execute ConvertTo-Json: ${i.message}. Ignoring signature validation due to unsupported powershell version. Please upgrade to powershell 3 or higher.`);
    return;
  }
  t != null && r(t), n && r(new Error(`Cannot execute Get-AuthenticodeSignature, stderr: ${n}. Failing signature validation due to unknown stderr.`));
}
function lT() {
  const e = oT.release();
  return e.startsWith("6.") && !e.startsWith("6.3");
}
Object.defineProperty(nr, "__esModule", { value: !0 });
nr.NsisUpdater = void 0;
const jr = me, Gl = ne, cT = Wt, uT = mr, Vl = It, fT = fe, dT = Ot, hT = $s, Wl = Rt;
class pT extends cT.BaseUpdater {
  constructor(t, n) {
    super(t, n), this._verifyUpdateCodeSignature = (r, i) => (0, hT.verifySignature)(r, i, this._logger);
  }
  /**
   * The verifyUpdateCodeSignature. You can pass [win-verify-signature](https://github.com/beyondkmp/win-verify-trust) or another custom verify function: ` (publisherName: string[], path: string) => Promise<string | null>`.
   * The default verify function uses [windowsExecutableCodeSignatureVerifier](https://github.com/electron-userland/electron-builder/blob/master/packages/electron-updater/src/windowsExecutableCodeSignatureVerifier.ts)
   */
  get verifyUpdateCodeSignature() {
    return this._verifyUpdateCodeSignature;
  }
  set verifyUpdateCodeSignature(t) {
    t && (this._verifyUpdateCodeSignature = t);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, fT.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "exe");
    return this.executeDownload({
      fileExtension: "exe",
      downloadUpdateOptions: t,
      fileInfo: r,
      task: async (i, o, s, a) => {
        const c = r.packageInfo, h = c != null && s != null;
        if (h && t.disableWebInstaller)
          throw (0, jr.newError)(`Unable to download new version ${t.updateInfoAndProvider.info.version}. Web Installers are disabled`, "ERR_UPDATER_WEB_INSTALLER_DISABLED");
        !h && !t.disableWebInstaller && this._logger.warn("disableWebInstaller is set to false, you should set it to true if you do not plan on using a web installer. This will default to true in a future version."), (h || t.disableDifferentialDownload || await this.differentialDownloadInstaller(r, t, i, n, jr.CURRENT_APP_INSTALLER_FILE_NAME)) && await this.httpExecutor.download(r.url, i, o);
        const l = await this.verifySignature(i);
        if (l != null)
          throw await a(), (0, jr.newError)(`New version ${t.updateInfoAndProvider.info.version} is not signed by the application owner: ${l}`, "ERR_UPDATER_INVALID_SIGNATURE");
        if (h && await this.differentialDownloadWebPackage(t, c, s, n))
          try {
            await this.httpExecutor.download(new Wl.URL(c.path), s, {
              headers: t.requestHeaders,
              cancellationToken: t.cancellationToken,
              sha512: c.sha512
            });
          } catch (f) {
            try {
              await (0, dT.unlink)(s);
            } catch {
            }
            throw f;
          }
      }
    });
  }
  // $certificateInfo = (Get-AuthenticodeSignature 'xxx\yyy.exe'
  // | where {$_.Status.Equals([System.Management.Automation.SignatureStatus]::Valid) -and $_.SignerCertificate.Subject.Contains("CN=siemens.com")})
  // | Out-String ; if ($certificateInfo) { exit 0 } else { exit 1 }
  async verifySignature(t) {
    let n;
    try {
      if (n = (await this.configOnDisk.value).publisherName, n == null)
        return null;
    } catch (r) {
      if (r.code === "ENOENT")
        return null;
      throw r;
    }
    return await this._verifyUpdateCodeSignature(Array.isArray(n) ? n : [n], t);
  }
  doInstall(t) {
    const n = this.installerPath;
    if (n == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    const r = ["--updated"];
    t.isSilent && r.push("/S"), t.isForceRunAfter && r.push("--force-run"), this.installDirectory && r.push(`/D=${this.installDirectory}`);
    const i = this.downloadedUpdateHelper == null ? null : this.downloadedUpdateHelper.packageFile;
    i != null && r.push(`--package-file=${i}`);
    const o = () => {
      this.spawnLog(Gl.join(process.resourcesPath, "elevate.exe"), [n].concat(r)).catch((s) => this.dispatchError(s));
    };
    return t.isAdminRightsRequired ? (this._logger.info("isAdminRightsRequired is set to true, run installer using elevate.exe"), o(), !0) : (this.spawnLog(n, r).catch((s) => {
      const a = s.code;
      this._logger.info(`Cannot run installer: error code: ${a}, error message: "${s.message}", will be executed again using elevate if EACCES, and will try to use electron.shell.openItem if ENOENT`), a === "UNKNOWN" || a === "EACCES" ? o() : a === "ENOENT" ? Ht.shell.openPath(n).catch((c) => this.dispatchError(c)) : this.dispatchError(s);
    }), !0);
  }
  async differentialDownloadWebPackage(t, n, r, i) {
    if (n.blockMapSize == null)
      return !0;
    try {
      const o = {
        newUrl: new Wl.URL(n.path),
        oldFile: Gl.join(this.downloadedUpdateHelper.cacheDir, jr.CURRENT_APP_PACKAGE_FILE_NAME),
        logger: this._logger,
        newFile: r,
        requestHeaders: this.requestHeaders,
        isUseMultipleRangeRequest: i.isUseMultipleRangeRequest,
        cancellationToken: t.cancellationToken
      };
      this.listenerCount(Vl.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(Vl.DOWNLOAD_PROGRESS, s)), await new uT.FileWithEmbeddedBlockMapDifferentialDownloader(n, this.httpExecutor, o).download();
    } catch (o) {
      return this._logger.error(`Cannot download differentially, fallback to full download: ${o.stack || o}`), process.platform === "win32";
    }
    return !1;
  }
}
nr.NsisUpdater = pT;
(function(e) {
  var t = Ie && Ie.__createBinding || (Object.create ? function(T, A, b, I) {
    I === void 0 && (I = b);
    var N = Object.getOwnPropertyDescriptor(A, b);
    (!N || ("get" in N ? !A.__esModule : N.writable || N.configurable)) && (N = { enumerable: !0, get: function() {
      return A[b];
    } }), Object.defineProperty(T, I, N);
  } : function(T, A, b, I) {
    I === void 0 && (I = b), T[I] = A[b];
  }), n = Ie && Ie.__exportStar || function(T, A) {
    for (var b in T) b !== "default" && !Object.prototype.hasOwnProperty.call(A, b) && t(A, T, b);
  };
  Object.defineProperty(e, "__esModule", { value: !0 }), e.NsisUpdater = e.MacUpdater = e.RpmUpdater = e.PacmanUpdater = e.DebUpdater = e.AppImageUpdater = e.Provider = e.NoOpLogger = e.AppUpdater = e.BaseUpdater = void 0;
  const r = Ot, i = ne;
  var o = Wt;
  Object.defineProperty(e, "BaseUpdater", { enumerable: !0, get: function() {
    return o.BaseUpdater;
  } });
  var s = At;
  Object.defineProperty(e, "AppUpdater", { enumerable: !0, get: function() {
    return s.AppUpdater;
  } }), Object.defineProperty(e, "NoOpLogger", { enumerable: !0, get: function() {
    return s.NoOpLogger;
  } });
  var a = fe;
  Object.defineProperty(e, "Provider", { enumerable: !0, get: function() {
    return a.Provider;
  } });
  var c = Jn;
  Object.defineProperty(e, "AppImageUpdater", { enumerable: !0, get: function() {
    return c.AppImageUpdater;
  } });
  var h = Qn;
  Object.defineProperty(e, "DebUpdater", { enumerable: !0, get: function() {
    return h.DebUpdater;
  } });
  var l = Zn;
  Object.defineProperty(e, "PacmanUpdater", { enumerable: !0, get: function() {
    return l.PacmanUpdater;
  } });
  var f = er;
  Object.defineProperty(e, "RpmUpdater", { enumerable: !0, get: function() {
    return f.RpmUpdater;
  } });
  var p = tr;
  Object.defineProperty(e, "MacUpdater", { enumerable: !0, get: function() {
    return p.MacUpdater;
  } });
  var m = nr;
  Object.defineProperty(e, "NsisUpdater", { enumerable: !0, get: function() {
    return m.NsisUpdater;
  } }), n(It, e);
  let w;
  function E() {
    if (process.platform === "win32")
      w = new nr.NsisUpdater();
    else if (process.platform === "darwin")
      w = new tr.MacUpdater();
    else {
      w = new Jn.AppImageUpdater();
      try {
        const T = i.join(process.resourcesPath, "package-type");
        if (!(0, r.existsSync)(T))
          return w;
        switch ((0, r.readFileSync)(T).toString().trim()) {
          case "deb":
            w = new Qn.DebUpdater();
            break;
          case "rpm":
            w = new er.RpmUpdater();
            break;
          case "pacman":
            w = new Zn.PacmanUpdater();
            break;
          default:
            break;
        }
      } catch (T) {
        console.warn("Unable to detect 'package-type' for autoUpdater (rpm/deb/pacman support). If you'd like to expand support, please consider contributing to electron-builder", T.message);
      }
    }
    return w;
  }
  Object.defineProperty(e, "autoUpdater", {
    enumerable: !0,
    get: () => w || E()
  });
})(ec);
const mT = /* @__PURE__ */ Dd(ec), { autoUpdater: rn } = mT, vf = te.dirname(Rd(import.meta.url)), gT = $d(bd);
process.env.APP_ROOT = te.join(vf, "..");
const Ho = process.env.VITE_DEV_SERVER_URL, BT = te.join(process.env.APP_ROOT, "dist-electron"), Tf = te.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = Ho ? te.join(process.env.APP_ROOT, "public") : Tf;
let G, Oe = null, Ii = !1, wt = null;
function To() {
  if (!G || G.isDestroyed()) {
    Di();
    return;
  }
  G.isMinimized() && G.restore(), G.show(), G.focus();
}
let gn = null;
function ET(e) {
  const t = Math.max(0, Math.floor(e)), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
  return n > 0 ? `${n}h ${r}m` : r > 0 ? `${r}m ${i}s` : `${i}s`;
}
async function qo() {
  if (!(!wt || wt.isDestroyed()))
    try {
      const e = /* @__PURE__ */ new Date();
      e.setHours(0, 0, 0, 0);
      const t = Math.floor(e.getTime() / 1e3), n = t + 86400, r = await Go(t, n), i = Oe && !Oe.killed ? "Tracking" : "Paused";
      wt.setToolTip(
        `TraceTime (${i})
Today Uptime: ${ET(r.totalOpenSeconds)}`
      );
    } catch {
    }
}
function yT() {
  const e = te.join(process.env.VITE_PUBLIC, "icon.ico"), t = te.join(process.env.VITE_PUBLIC, "icon.png"), n = Le.existsSync(e) ? e : t, r = Le.existsSync(n) ? Ys.createFromPath(n) : Ys.createEmpty();
  wt = new Ad(r), wt.setToolTip("TraceTime — Today Uptime: 0s");
  const i = Sd.buildFromTemplate([
    {
      label: "Open TraceTime",
      click: To
    },
    { type: "separator" },
    {
      label: "Quit TraceTime",
      click: () => {
        Ii = !0, ce.quit();
      }
    }
  ]);
  wt.setContextMenu(i), wt.on("click", To), wt.on("double-click", To), qo(), gn && clearInterval(gn), gn = setInterval(() => {
    qo();
  }, 1e4);
}
function ri() {
  if (ce.isPackaged) {
    const t = ce.getPath("userData"), n = te.join(process.resourcesPath, "ignored_processes.txt"), r = te.join(t, "ignored_processes.txt");
    return !Le.existsSync(r) && Le.existsSync(n) && Le.copyFileSync(n, r), {
      trackerExe: te.join(process.resourcesPath, "tracker.exe"),
      sqliteExe: te.join(process.resourcesPath, "sqlite3.exe"),
      dbPath: te.join(t, "tracetime.db"),
      ignorePath: r,
      logPath: te.join(t, "tracker.log")
    };
  }
  const e = te.join(process.env.APP_ROOT, "track");
  return {
    trackerExe: te.join(e, "tracker.exe"),
    dbPath: te.join(e, "tracetime.db"),
    ignorePath: te.join(e, "ignored_processes.txt"),
    logPath: te.join(e, "tracker.log"),
    sqliteExe: te.join(e, "sqlite3.exe")
  };
}
function Yl() {
  if (Oe && !Oe.killed)
    return { running: !0, pid: Oe.pid ?? null };
  const { trackerExe: e, dbPath: t, ignorePath: n, logPath: r } = ri();
  if (!Le.existsSync(e))
    throw new Error(`tracker.exe not found at ${e}`);
  const i = Cd(
    e,
    ["--db", t, "--ignore", n, "--log", r, "--stdin-control"],
    { windowsHide: !0, stdio: ["pipe", "pipe", "pipe"] }
  );
  Oe = i;
  let o = "";
  return i.stdout.setEncoding("utf8"), i.stdout.on("data", (s) => {
    o += s;
    const a = o.split(/\r?\n/);
    o = a.pop() ?? "";
    for (const c of a) {
      const h = c.trim();
      if (h.startsWith("{"))
        try {
          const l = JSON.parse(h);
          G == null || G.webContents.send("tracker:event", l);
        } catch {
        }
    }
  }), i.stderr.setEncoding("utf8"), i.stderr.on("data", (s) => {
    console.error("[tracker stderr]", s.trim());
  }), i.on("exit", (s) => {
    Oe === i && (Oe = null), G == null || G.webContents.send("tracker:status-changed", { running: !1, code: s });
  }), { running: !0, pid: i.pid ?? null };
}
function Rs() {
  return new Promise((e) => {
    const t = Oe;
    if (!t) return e();
    const n = setTimeout(() => {
      t.killed || t.kill(), e();
    }, 2500);
    t.once("exit", () => {
      clearTimeout(n), e();
    });
    try {
      t.stdin.write(`stop
`), t.stdin.end();
    } catch {
      t.kill();
    }
  });
}
async function sn(e) {
  const { sqliteExe: t, dbPath: n } = ri();
  if (!Le.existsSync(n) || !Le.existsSync(t)) return [];
  const r = [
    "-cmd",
    ".timeout 3000",
    "-cmd",
    "PRAGMA query_only = ON;",
    "-json",
    n,
    e
  ];
  for (let i = 0; i < 2; i++)
    try {
      const { stdout: o } = await gT(t, r, {
        windowsHide: !0,
        timeout: 5e3
      }), s = o.trim();
      return s ? JSON.parse(s) : [];
    } catch (o) {
      if ((o instanceof Error ? o.message : String(o)).includes("no such table")) return [];
      if (i === 0) {
        await new Promise((a) => setTimeout(a, 120));
        continue;
      }
      throw o;
    }
  return [];
}
function Di() {
  const e = te.join(process.env.VITE_PUBLIC, "icon.ico"), t = te.join(process.env.VITE_PUBLIC, "icon.png"), n = Le.existsSync(e) ? e : t;
  let r = null;
  const i = te.join(process.env.VITE_PUBLIC, "splash.html");
  Le.existsSync(i) && (r = new So({
    width: 340,
    height: 340,
    frame: !1,
    resizable: !1,
    alwaysOnTop: !0,
    backgroundColor: "#f4f4f5",
    icon: n
  }), r.loadFile(i)), G = new So({
    show: !1,
    backgroundColor: "#f4f4f5",
    icon: n,
    webPreferences: {
      preload: te.join(vf, "preload.mjs")
    }
  }), G.setMenu(null);
  const o = Date.now();
  G.once("ready-to-show", () => {
    const s = Date.now() - o, a = r ? Math.max(0, 1200 - s) : 0;
    setTimeout(() => {
      r && !r.isDestroyed() && (r.close(), r = null), G && !G.isDestroyed() && G.show();
    }, a);
  }), G.on("minimize", () => {
    G == null || G.hide();
  }), G.on("closed", () => {
    G = null;
  }), G.webContents.on("did-finish-load", () => {
    G == null || G.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  }), Ho ? G.loadURL(Ho) : G.loadFile(te.join(Tf, "index.html"));
}
ce.on("window-all-closed", () => {
  Ii && ce.quit();
});
ce.on("activate", () => {
  So.getAllWindows().length === 0 && Di();
});
let zl = !1;
ce.on("before-quit", async (e) => {
  Ii = !0, gn && (clearInterval(gn), gn = null), Oe && !zl && (e.preventDefault(), zl = !0, await Rs(), ce.quit());
});
function ii(e) {
  if (e.length === 0) return 0;
  e.sort((i, o) => i[0] - o[0]);
  let t = 0, n = e[0][0], r = e[0][1];
  for (let i = 1; i < e.length; i++) {
    const [o, s] = e[i];
    o <= r ? r = Math.max(r, s) : (t += r - n, n = o, r = s);
  }
  return t += r - n, t;
}
async function Go(e, t) {
  const n = Math.floor(Date.now() / 1e3), r = await sn(`
    SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
    FROM app_sessions
    WHERE start_time < ${t}
      AND (is_active = 1 OR end_time > ${e})
    ORDER BY start_time DESC;
  `), i = [], o = /* @__PURE__ */ new Map(), s = r.map((h) => {
    const l = h.is_active ? n : h.end_time ?? h.start_time, f = Math.max(e, h.start_time), p = Math.min(t, n, l), m = Math.max(0, p - f);
    m > 0 && i.push([f, p]);
    const w = o.get(h.app_key);
    return w ? (w.session_count += 1, h.is_active && (w.is_active = 1), m > 0 && w.intervals.push([f, p])) : o.set(h.app_key, {
      app_key: h.app_key,
      app_name: h.app_name,
      session_count: 1,
      is_active: h.is_active ? 1 : 0,
      intervals: m > 0 ? [[f, p]] : []
    }), {
      ...h,
      duration: m
    };
  }), a = ii(i), c = Array.from(o.values()).map((h) => ({
    app_key: h.app_key,
    app_name: h.app_name,
    session_count: h.session_count,
    total_duration: ii(h.intervals),
    is_active: h.is_active
  })).sort((h, l) => l.total_duration - h.total_duration);
  return { totalOpenSeconds: a, appTotals: c, sessions: s };
}
const Af = ce.requestSingleInstanceLock();
Af ? ce.on("second-instance", () => {
  !G || G.isDestroyed() ? Di() : (G.isMinimized() && G.restore(), G.show(), G.focus());
}) : ce.quit();
function Ao() {
  const e = ce.isPackaged ? ["--hidden"] : [te.resolve(ce.getAppPath()), "--hidden"];
  return { path: process.execPath, args: e };
}
let Xl = null;
function wT() {
  ce.isPackaged && (rn.autoDownload = !0, rn.autoInstallOnAppQuit = !0, rn.on("update-downloaded", (e) => {
    Xl = e.version, G == null || G.webContents.send("app:update-ready", e.version);
  }), je.handle("app:get-update-ready", () => Xl), je.handle("app:restart-and-update", async () => {
    Ii = !0, await Rs(), rn.quitAndInstall(!0, !0);
  }), rn.checkForUpdates(), setInterval(() => {
    rn.checkForUpdates();
  }, 4 * 60 * 60 * 1e3));
}
ce.whenReady().then(() => {
  if (!Af) return;
  const e = Ao();
  ce.isPackaged && (ce.getLoginItemSettings(e).openAtLogin || ce.setLoginItemSettings({
    openAtLogin: !0,
    ...e
  })), yT(), wT(), Td.on("resume", () => {
    qo();
  }), je.handle(
    "app:get-autostart",
    () => ce.getLoginItemSettings(Ao()).openAtLogin
  ), je.handle("app:set-autostart", (r, i) => {
    const o = Ao();
    return ce.setLoginItemSettings({
      openAtLogin: i,
      ...o
    }), ce.getLoginItemSettings(o).openAtLogin;
  }), je.handle("tracker:start", () => Yl()), je.handle("tracker:stop", () => Rs()), je.handle("tracker:status", () => ({
    running: !!(Oe && !Oe.killed),
    pid: (Oe == null ? void 0 : Oe.pid) ?? null
  }));
  let t = null;
  je.handle("db:get-dashboard", async () => {
    const r = /* @__PURE__ */ new Date();
    r.setHours(0, 0, 0, 0);
    const i = Math.floor(r.getTime() / 1e3), o = i + 86400;
    try {
      const s = await sn(`
        SELECT id, app_name, app_key, start_time, process_count
        FROM app_sessions
        WHERE is_active = 1
        ORDER BY start_time DESC;
      `), a = await Go(i, o), c = await sn(`
        SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
        FROM app_sessions
        ORDER BY start_time DESC
        LIMIT 50;
      `), h = await sn(`
        SELECT start_time, end_time, is_active
        FROM app_sessions
        WHERE start_time < ${o}
          AND (is_active = 1 OR end_time > ${i});
      `), l = {
        activeApps: s,
        appTotals: a.appTotals.slice(0, 25),
        recentSessions: c,
        todayStartSec: i,
        todayIntervals: h
      };
      return t = l, l;
    } catch (s) {
      return console.error("[db:get-dashboard]", s), t || {
        activeApps: [],
        appTotals: [],
        recentSessions: [],
        todayStartSec: i,
        todayIntervals: []
      };
    }
  }), je.handle("db:get-day-data", async (r, i) => {
    const o = /^(\d{4})-(\d{2})-(\d{2})$/.exec(i);
    if (!o)
      return { date: i, totalOpenSeconds: 0, appTotals: [], sessions: [] };
    const s = Number(o[1]), a = Number(o[2]) - 1, c = Number(o[3]), h = new Date(s, a, c, 0, 0, 0, 0), l = Math.floor(h.getTime() / 1e3), f = l + 86400, p = await Go(l, f);
    return { date: i, ...p };
  }), je.handle("db:get-history-trends", async () => {
    const r = /* @__PURE__ */ new Date(), i = Math.floor(r.getTime() / 1e3), o = new Date(r.getFullYear(), r.getMonth(), r.getDate()), s = new Date(r.getFullYear(), r.getMonth() - 11, 1), a = Math.floor(s.getTime() / 1e3), c = await sn(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${i + 86400}
        AND (is_active = 1 OR end_time > ${a});
    `), h = /* @__PURE__ */ new Map(), l = (b) => `${b.getFullYear()}-${String(b.getMonth() + 1).padStart(2, "0")}-${String(b.getDate()).padStart(2, "0")}`;
    for (const b of c) {
      const I = Math.max(a, b.start_time), N = Math.min(
        i,
        b.is_active ? i : b.end_time ?? b.start_time
      );
      if (N <= I) continue;
      const j = new Date(I * 1e3);
      for (j.setHours(0, 0, 0, 0); Math.floor(j.getTime() / 1e3) < N; ) {
        const V = Math.floor(j.getTime() / 1e3), X = V + 86400, K = Math.max(I, V), L = Math.min(N, X);
        if (L > K) {
          const y = l(j), H = h.get(y);
          H ? H.push([K, L]) : h.set(y, [[K, L]]);
        }
        j.setDate(j.getDate() + 1);
      }
    }
    const f = /* @__PURE__ */ new Map();
    for (const [b, I] of h.entries())
      f.set(b, ii(I));
    const p = (o.getDay() + 6) % 7, m = new Date(o);
    m.setDate(o.getDate() - p);
    const w = (s.getDay() + 6) % 7, E = new Date(s);
    E.setDate(s.getDate() - w);
    const T = [];
    for (const b = new Date(E); b.getTime() <= m.getTime(); b.setDate(b.getDate() + 7)) {
      const I = [];
      let N = 0, j = 0;
      for (let K = 0; K < 7; K++) {
        const L = new Date(b);
        L.setDate(b.getDate() + K);
        const y = l(L), H = f.get(y) ?? 0;
        H > 0 && (j += 1), N += H, I.push({
          date: y,
          totalMinutes: Math.round(H / 60)
        });
      }
      const V = new Date(b);
      V.setDate(b.getDate() + 6);
      const X = j > 0 ? Math.round(N / j) : 0;
      T.push({
        startDate: l(b),
        endDate: l(V),
        totalMinutes: Math.round(N / 60),
        avgDailyMinutes: Math.round(X / 60),
        days: I
      });
    }
    const A = [];
    for (let b = 11; b >= 0; b--) {
      const I = new Date(r.getFullYear(), r.getMonth() - b, 1), N = new Date(
        I.getFullYear(),
        I.getMonth() + 1,
        0
      ).getDate(), j = [];
      let V = 0, X = 0;
      for (let L = 1; L <= N; L++) {
        const y = new Date(I.getFullYear(), I.getMonth(), L), H = l(y), W = f.get(H) ?? 0;
        W > 0 && (X += 1), V += W, j.push({
          date: H,
          totalMinutes: Math.round(W / 60)
        });
      }
      const K = X > 0 ? Math.round(V / X) : 0;
      A.push({
        monthStart: l(I),
        totalMinutes: Math.round(V / 60),
        avgDailyMinutes: Math.round(K / 60),
        days: j
      });
    }
    return { weekly: T, monthly: A };
  });
  let n = null;
  je.handle("db:get-chrome-tabs", async () => {
    const r = /* @__PURE__ */ new Date();
    r.setHours(0, 0, 0, 0);
    const i = Math.floor(r.getTime() / 1e3), o = i + 86400, s = Math.floor(Date.now() / 1e3);
    let a = [];
    try {
      a = await sn(`
        SELECT id, hwnd, title, is_focused, start_time, end_time, is_active
        FROM chrome_tabs
        WHERE start_time < ${o}
          AND (is_active = 1 OR end_time > ${i})
        ORDER BY start_time DESC;
      `);
    } catch (m) {
      return console.error("[db:get-chrome-tabs]", m), n || { activeTabs: [], tabTotals: [], recentTabs: [], todayStartSec: i };
    }
    const c = [], h = /* @__PURE__ */ new Map(), l = a.slice(0, 60).map((m) => {
      const w = m.is_active ? s : m.end_time ?? m.start_time, E = Math.max(i, m.start_time), T = Math.min(o, s, w), A = Math.max(0, T - E);
      return { ...m, duration: A };
    });
    for (const m of a) {
      m.is_active && c.push({
        id: m.id,
        hwnd: m.hwnd,
        title: m.title,
        is_focused: m.is_focused,
        start_time: m.start_time
      });
      const w = m.is_active ? s : m.end_time ?? m.start_time, E = Math.max(i, m.start_time), T = Math.min(o, s, w), A = Math.max(0, T - E), b = h.get(m.title);
      b ? (b.visits += 1, m.is_active && (b.is_active = 1), A > 0 && b.intervals.push([E, T])) : h.set(m.title, {
        title: m.title,
        visits: 1,
        is_active: m.is_active ? 1 : 0,
        intervals: A > 0 ? [[E, T]] : []
      });
    }
    const f = Array.from(h.values()).map((m) => ({
      title: m.title,
      visits: m.visits,
      is_active: m.is_active,
      total_duration: ii(m.intervals)
    })).sort((m, w) => w.total_duration - m.total_duration), p = { activeTabs: c, tabTotals: f, recentTabs: l, todayStartSec: i };
    return n = p, p;
  }), je.handle("ignore:get", () => {
    const { ignorePath: r } = ri();
    return Le.existsSync(r) ? Le.readFileSync(r, "utf8").split(/\r?\n/).map((i) => i.trim()).filter((i) => i.length > 0 && !i.startsWith("#")) : [];
  }), je.handle("ignore:save", (r, i) => {
    const { ignorePath: o } = ri(), s = Array.from(
      new Set(
        i.map((c) => c.trim()).filter((c) => c.length > 0 && !c.startsWith("#"))
      )
    ), a = `${o}.tmp`;
    return Le.writeFileSync(a, s.join(`\r
`) + `\r
`, "utf8"), Le.renameSync(a, o), s;
  }), process.argv.includes("--hidden") || Di(), Yl();
});
export {
  BT as MAIN_DIST,
  Tf as RENDERER_DIST,
  Ho as VITE_DEV_SERVER_URL
};
