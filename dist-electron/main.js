import Vt, { app as re, BrowserWindow as Oo, powerMonitor as Qs, ipcMain as Ue, shell as tc, nativeImage as Zs, Tray as Id, Menu as Dd } from "electron";
import { spawn as Pd, execFile as nc } from "node:child_process";
import Ie from "node:fs";
import { fileURLToPath as Nd } from "node:url";
import ne from "node:path";
import It from "fs";
import Fd from "constants";
import sr from "stream";
import Ko from "util";
import rc from "assert";
import ie from "path";
import ui from "child_process";
import ic from "events";
import ar from "crypto";
import oc from "tty";
import fi from "os";
import Dt from "url";
import sc from "zlib";
import xd from "http";
var De = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function Ld(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var ac = {}, Yt = {}, Ne = {};
Ne.fromCallback = function(e) {
  return Object.defineProperty(function(...t) {
    if (typeof t[t.length - 1] == "function") e.apply(this, t);
    else
      return new Promise((n, r) => {
        t.push((i, o) => i != null ? r(i) : n(o)), e.apply(this, t);
      });
  }, "name", { value: e.name });
};
Ne.fromPromise = function(e) {
  return Object.defineProperty(function(...t) {
    const n = t[t.length - 1];
    if (typeof n != "function") return e.apply(this, t);
    t.pop(), e.apply(this, t).then((r) => n(null, r), n);
  }, "name", { value: e.name });
};
var yt = Fd, Ud = process.cwd, Vr = null, kd = process.env.GRACEFUL_FS_PLATFORM || process.platform;
process.cwd = function() {
  return Vr || (Vr = Ud.call(process)), Vr;
};
try {
  process.cwd();
} catch {
}
if (typeof process.chdir == "function") {
  var ea = process.chdir;
  process.chdir = function(e) {
    Vr = null, ea.call(process, e);
  }, Object.setPrototypeOf && Object.setPrototypeOf(process.chdir, ea);
}
var Md = Bd;
function Bd(e) {
  yt.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./) && t(e), e.lutimes || n(e), e.chown = o(e.chown), e.fchown = o(e.fchown), e.lchown = o(e.lchown), e.chmod = r(e.chmod), e.fchmod = r(e.fchmod), e.lchmod = r(e.lchmod), e.chownSync = s(e.chownSync), e.fchownSync = s(e.fchownSync), e.lchownSync = s(e.lchownSync), e.chmodSync = i(e.chmodSync), e.fchmodSync = i(e.fchmodSync), e.lchmodSync = i(e.lchmodSync), e.stat = a(e.stat), e.fstat = a(e.fstat), e.lstat = a(e.lstat), e.statSync = c(e.statSync), e.fstatSync = c(e.fstatSync), e.lstatSync = c(e.lstatSync), e.chmod && !e.lchmod && (e.lchmod = function(l, f, h) {
    h && process.nextTick(h);
  }, e.lchmodSync = function() {
  }), e.chown && !e.lchown && (e.lchown = function(l, f, h, g) {
    g && process.nextTick(g);
  }, e.lchownSync = function() {
  }), kd === "win32" && (e.rename = typeof e.rename != "function" ? e.rename : function(l) {
    function f(h, g, y) {
      var E = Date.now(), w = 0;
      l(h, g, function v(b) {
        if (b && (b.code === "EACCES" || b.code === "EPERM" || b.code === "EBUSY") && Date.now() - E < 6e4) {
          setTimeout(function() {
            e.stat(g, function(O, D) {
              O && O.code === "ENOENT" ? l(h, g, v) : y(b);
            });
          }, w), w < 100 && (w += 10);
          return;
        }
        y && y(b);
      });
    }
    return Object.setPrototypeOf && Object.setPrototypeOf(f, l), f;
  }(e.rename)), e.read = typeof e.read != "function" ? e.read : function(l) {
    function f(h, g, y, E, w, v) {
      var b;
      if (v && typeof v == "function") {
        var O = 0;
        b = function(D, H, W) {
          if (D && D.code === "EAGAIN" && O < 10)
            return O++, l.call(e, h, g, y, E, w, b);
          v.apply(this, arguments);
        };
      }
      return l.call(e, h, g, y, E, w, b);
    }
    return Object.setPrototypeOf && Object.setPrototypeOf(f, l), f;
  }(e.read), e.readSync = typeof e.readSync != "function" ? e.readSync : /* @__PURE__ */ function(l) {
    return function(f, h, g, y, E) {
      for (var w = 0; ; )
        try {
          return l.call(e, f, h, g, y, E);
        } catch (v) {
          if (v.code === "EAGAIN" && w < 10) {
            w++;
            continue;
          }
          throw v;
        }
    };
  }(e.readSync);
  function t(l) {
    l.lchmod = function(f, h, g) {
      l.open(
        f,
        yt.O_WRONLY | yt.O_SYMLINK,
        h,
        function(y, E) {
          if (y) {
            g && g(y);
            return;
          }
          l.fchmod(E, h, function(w) {
            l.close(E, function(v) {
              g && g(w || v);
            });
          });
        }
      );
    }, l.lchmodSync = function(f, h) {
      var g = l.openSync(f, yt.O_WRONLY | yt.O_SYMLINK, h), y = !0, E;
      try {
        E = l.fchmodSync(g, h), y = !1;
      } finally {
        if (y)
          try {
            l.closeSync(g);
          } catch {
          }
        else
          l.closeSync(g);
      }
      return E;
    };
  }
  function n(l) {
    yt.hasOwnProperty("O_SYMLINK") && l.futimes ? (l.lutimes = function(f, h, g, y) {
      l.open(f, yt.O_SYMLINK, function(E, w) {
        if (E) {
          y && y(E);
          return;
        }
        l.futimes(w, h, g, function(v) {
          l.close(w, function(b) {
            y && y(v || b);
          });
        });
      });
    }, l.lutimesSync = function(f, h, g) {
      var y = l.openSync(f, yt.O_SYMLINK), E, w = !0;
      try {
        E = l.futimesSync(y, h, g), w = !1;
      } finally {
        if (w)
          try {
            l.closeSync(y);
          } catch {
          }
        else
          l.closeSync(y);
      }
      return E;
    }) : l.futimes && (l.lutimes = function(f, h, g, y) {
      y && process.nextTick(y);
    }, l.lutimesSync = function() {
    });
  }
  function r(l) {
    return l && function(f, h, g) {
      return l.call(e, f, h, function(y) {
        p(y) && (y = null), g && g.apply(this, arguments);
      });
    };
  }
  function i(l) {
    return l && function(f, h) {
      try {
        return l.call(e, f, h);
      } catch (g) {
        if (!p(g)) throw g;
      }
    };
  }
  function o(l) {
    return l && function(f, h, g, y) {
      return l.call(e, f, h, g, function(E) {
        p(E) && (E = null), y && y.apply(this, arguments);
      });
    };
  }
  function s(l) {
    return l && function(f, h, g) {
      try {
        return l.call(e, f, h, g);
      } catch (y) {
        if (!p(y)) throw y;
      }
    };
  }
  function a(l) {
    return l && function(f, h, g) {
      typeof h == "function" && (g = h, h = null);
      function y(E, w) {
        w && (w.uid < 0 && (w.uid += 4294967296), w.gid < 0 && (w.gid += 4294967296)), g && g.apply(this, arguments);
      }
      return h ? l.call(e, f, h, y) : l.call(e, f, y);
    };
  }
  function c(l) {
    return l && function(f, h) {
      var g = h ? l.call(e, f, h) : l.call(e, f);
      return g && (g.uid < 0 && (g.uid += 4294967296), g.gid < 0 && (g.gid += 4294967296)), g;
    };
  }
  function p(l) {
    if (!l || l.code === "ENOSYS")
      return !0;
    var f = !process.getuid || process.getuid() !== 0;
    return !!(f && (l.code === "EINVAL" || l.code === "EPERM"));
  }
}
var ta = sr.Stream, jd = Hd;
function Hd(e) {
  return {
    ReadStream: t,
    WriteStream: n
  };
  function t(r, i) {
    if (!(this instanceof t)) return new t(r, i);
    ta.call(this);
    var o = this;
    this.path = r, this.fd = null, this.readable = !0, this.paused = !1, this.flags = "r", this.mode = 438, this.bufferSize = 64 * 1024, i = i || {};
    for (var s = Object.keys(i), a = 0, c = s.length; a < c; a++) {
      var p = s[a];
      this[p] = i[p];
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
    ta.call(this), this.path = r, this.fd = null, this.writable = !0, this.flags = "w", this.encoding = "binary", this.mode = 438, this.bytesWritten = 0, i = i || {};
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
var qd = Vd, Gd = Object.getPrototypeOf || function(e) {
  return e.__proto__;
};
function Vd(e) {
  if (e === null || typeof e != "object")
    return e;
  if (e instanceof Object)
    var t = { __proto__: Gd(e) };
  else
    var t = /* @__PURE__ */ Object.create(null);
  return Object.getOwnPropertyNames(e).forEach(function(n) {
    Object.defineProperty(t, n, Object.getOwnPropertyDescriptor(e, n));
  }), t;
}
var ae = It, Wd = Md, Yd = jd, zd = qd, Rr = Ko, ve, Kr;
typeof Symbol == "function" && typeof Symbol.for == "function" ? (ve = Symbol.for("graceful-fs.queue"), Kr = Symbol.for("graceful-fs.previous")) : (ve = "___graceful-fs.queue", Kr = "___graceful-fs.previous");
function Xd() {
}
function lc(e, t) {
  Object.defineProperty(e, ve, {
    get: function() {
      return t;
    }
  });
}
var Gt = Xd;
Rr.debuglog ? Gt = Rr.debuglog("gfs4") : /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && (Gt = function() {
  var e = Rr.format.apply(Rr, arguments);
  e = "GFS4: " + e.split(/\n/).join(`
GFS4: `), console.error(e);
});
if (!ae[ve]) {
  var Kd = De[ve] || [];
  lc(ae, Kd), ae.close = function(e) {
    function t(n, r) {
      return e.call(ae, n, function(i) {
        i || na(), typeof r == "function" && r.apply(this, arguments);
      });
    }
    return Object.defineProperty(t, Kr, {
      value: e
    }), t;
  }(ae.close), ae.closeSync = function(e) {
    function t(n) {
      e.apply(ae, arguments), na();
    }
    return Object.defineProperty(t, Kr, {
      value: e
    }), t;
  }(ae.closeSync), /\bgfs4\b/i.test(process.env.NODE_DEBUG || "") && process.on("exit", function() {
    Gt(ae[ve]), rc.equal(ae[ve].length, 0);
  });
}
De[ve] || lc(De, ae[ve]);
var Fe = Jo(zd(ae));
process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !ae.__patched && (Fe = Jo(ae), ae.__patched = !0);
function Jo(e) {
  Wd(e), e.gracefulify = Jo, e.createReadStream = H, e.createWriteStream = W;
  var t = e.readFile;
  e.readFile = n;
  function n(U, _, j) {
    return typeof _ == "function" && (j = _, _ = null), G(U, _, j);
    function G(Q, I, R, N) {
      return t(Q, I, function($) {
        $ && ($.code === "EMFILE" || $.code === "ENFILE") ? tn([G, [Q, I, R], $, N || Date.now(), Date.now()]) : typeof R == "function" && R.apply(this, arguments);
      });
    }
  }
  var r = e.writeFile;
  e.writeFile = i;
  function i(U, _, j, G) {
    return typeof j == "function" && (G = j, j = null), Q(U, _, j, G);
    function Q(I, R, N, $, F) {
      return r(I, R, N, function(P) {
        P && (P.code === "EMFILE" || P.code === "ENFILE") ? tn([Q, [I, R, N, $], P, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  var o = e.appendFile;
  o && (e.appendFile = s);
  function s(U, _, j, G) {
    return typeof j == "function" && (G = j, j = null), Q(U, _, j, G);
    function Q(I, R, N, $, F) {
      return o(I, R, N, function(P) {
        P && (P.code === "EMFILE" || P.code === "ENFILE") ? tn([Q, [I, R, N, $], P, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  var a = e.copyFile;
  a && (e.copyFile = c);
  function c(U, _, j, G) {
    return typeof j == "function" && (G = j, j = 0), Q(U, _, j, G);
    function Q(I, R, N, $, F) {
      return a(I, R, N, function(P) {
        P && (P.code === "EMFILE" || P.code === "ENFILE") ? tn([Q, [I, R, N, $], P, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  var p = e.readdir;
  e.readdir = f;
  var l = /^v[0-5]\./;
  function f(U, _, j) {
    typeof _ == "function" && (j = _, _ = null);
    var G = l.test(process.version) ? function(R, N, $, F) {
      return p(R, Q(
        R,
        N,
        $,
        F
      ));
    } : function(R, N, $, F) {
      return p(R, N, Q(
        R,
        N,
        $,
        F
      ));
    };
    return G(U, _, j);
    function Q(I, R, N, $) {
      return function(F, P) {
        F && (F.code === "EMFILE" || F.code === "ENFILE") ? tn([
          G,
          [I, R, N],
          F,
          $ || Date.now(),
          Date.now()
        ]) : (P && P.sort && P.sort(), typeof N == "function" && N.call(this, F, P));
      };
    }
  }
  if (process.version.substr(0, 4) === "v0.8") {
    var h = Yd(e);
    v = h.ReadStream, O = h.WriteStream;
  }
  var g = e.ReadStream;
  g && (v.prototype = Object.create(g.prototype), v.prototype.open = b);
  var y = e.WriteStream;
  y && (O.prototype = Object.create(y.prototype), O.prototype.open = D), Object.defineProperty(e, "ReadStream", {
    get: function() {
      return v;
    },
    set: function(U) {
      v = U;
    },
    enumerable: !0,
    configurable: !0
  }), Object.defineProperty(e, "WriteStream", {
    get: function() {
      return O;
    },
    set: function(U) {
      O = U;
    },
    enumerable: !0,
    configurable: !0
  });
  var E = v;
  Object.defineProperty(e, "FileReadStream", {
    get: function() {
      return E;
    },
    set: function(U) {
      E = U;
    },
    enumerable: !0,
    configurable: !0
  });
  var w = O;
  Object.defineProperty(e, "FileWriteStream", {
    get: function() {
      return w;
    },
    set: function(U) {
      w = U;
    },
    enumerable: !0,
    configurable: !0
  });
  function v(U, _) {
    return this instanceof v ? (g.apply(this, arguments), this) : v.apply(Object.create(v.prototype), arguments);
  }
  function b() {
    var U = this;
    J(U.path, U.flags, U.mode, function(_, j) {
      _ ? (U.autoClose && U.destroy(), U.emit("error", _)) : (U.fd = j, U.emit("open", j), U.read());
    });
  }
  function O(U, _) {
    return this instanceof O ? (y.apply(this, arguments), this) : O.apply(Object.create(O.prototype), arguments);
  }
  function D() {
    var U = this;
    J(U.path, U.flags, U.mode, function(_, j) {
      _ ? (U.destroy(), U.emit("error", _)) : (U.fd = j, U.emit("open", j));
    });
  }
  function H(U, _) {
    return new e.ReadStream(U, _);
  }
  function W(U, _) {
    return new e.WriteStream(U, _);
  }
  var Y = e.open;
  e.open = J;
  function J(U, _, j, G) {
    return typeof j == "function" && (G = j, j = null), Q(U, _, j, G);
    function Q(I, R, N, $, F) {
      return Y(I, R, N, function(P, M) {
        P && (P.code === "EMFILE" || P.code === "ENFILE") ? tn([Q, [I, R, N, $], P, F || Date.now(), Date.now()]) : typeof $ == "function" && $.apply(this, arguments);
      });
    }
  }
  return e;
}
function tn(e) {
  Gt("ENQUEUE", e[0].name, e[1]), ae[ve].push(e), Qo();
}
var Or;
function na() {
  for (var e = Date.now(), t = 0; t < ae[ve].length; ++t)
    ae[ve][t].length > 2 && (ae[ve][t][3] = e, ae[ve][t][4] = e);
  Qo();
}
function Qo() {
  if (clearTimeout(Or), Or = void 0, ae[ve].length !== 0) {
    var e = ae[ve].shift(), t = e[0], n = e[1], r = e[2], i = e[3], o = e[4];
    if (i === void 0)
      Gt("RETRY", t.name, n), t.apply(null, n);
    else if (Date.now() - i >= 6e4) {
      Gt("TIMEOUT", t.name, n);
      var s = n.pop();
      typeof s == "function" && s.call(null, r);
    } else {
      var a = Date.now() - o, c = Math.max(o - i, 1), p = Math.min(c * 1.2, 100);
      a >= p ? (Gt("RETRY", t.name, n), t.apply(null, n.concat([i]))) : ae[ve].push(e);
    }
    Or === void 0 && (Or = setTimeout(Qo, 0));
  }
}
(function(e) {
  const t = Ne.fromCallback, n = Fe, r = [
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
  }, e.read = function(i, o, s, a, c, p) {
    return typeof p == "function" ? n.read(i, o, s, a, c, p) : new Promise((l, f) => {
      n.read(i, o, s, a, c, (h, g, y) => {
        if (h) return f(h);
        l({ bytesRead: g, buffer: y });
      });
    });
  }, e.write = function(i, o, ...s) {
    return typeof s[s.length - 1] == "function" ? n.write(i, o, ...s) : new Promise((a, c) => {
      n.write(i, o, ...s, (p, l, f) => {
        if (p) return c(p);
        a({ bytesWritten: l, buffer: f });
      });
    });
  }, typeof n.writev == "function" && (e.writev = function(i, o, ...s) {
    return typeof s[s.length - 1] == "function" ? n.writev(i, o, ...s) : new Promise((a, c) => {
      n.writev(i, o, ...s, (p, l, f) => {
        if (p) return c(p);
        a({ bytesWritten: l, buffers: f });
      });
    });
  }), typeof n.realpath.native == "function" ? e.realpath.native = t(n.realpath.native) : process.emitWarning(
    "fs.realpath.native is not a function. Is fs being monkey-patched?",
    "Warning",
    "fs-extra-WARN0003"
  );
})(Yt);
var Zo = {}, cc = {};
const Jd = ie;
cc.checkPath = function(t) {
  if (process.platform === "win32" && /[<>:"|?*]/.test(t.replace(Jd.parse(t).root, ""))) {
    const r = new Error(`Path contains invalid characters: ${t}`);
    throw r.code = "EINVAL", r;
  }
};
const uc = Yt, { checkPath: fc } = cc, dc = (e) => {
  const t = { mode: 511 };
  return typeof e == "number" ? e : { ...t, ...e }.mode;
};
Zo.makeDir = async (e, t) => (fc(e), uc.mkdir(e, {
  mode: dc(t),
  recursive: !0
}));
Zo.makeDirSync = (e, t) => (fc(e), uc.mkdirSync(e, {
  mode: dc(t),
  recursive: !0
}));
const Qd = Ne.fromPromise, { makeDir: Zd, makeDirSync: qi } = Zo, Gi = Qd(Zd);
var lt = {
  mkdirs: Gi,
  mkdirsSync: qi,
  // alias
  mkdirp: Gi,
  mkdirpSync: qi,
  ensureDir: Gi,
  ensureDirSync: qi
};
const eh = Ne.fromPromise, hc = Yt;
function th(e) {
  return hc.access(e).then(() => !0).catch(() => !1);
}
var zt = {
  pathExists: eh(th),
  pathExistsSync: hc.existsSync
};
const gn = Fe;
function nh(e, t, n, r) {
  gn.open(e, "r+", (i, o) => {
    if (i) return r(i);
    gn.futimes(o, t, n, (s) => {
      gn.close(o, (a) => {
        r && r(s || a);
      });
    });
  });
}
function rh(e, t, n) {
  const r = gn.openSync(e, "r+");
  return gn.futimesSync(r, t, n), gn.closeSync(r);
}
var pc = {
  utimesMillis: nh,
  utimesMillisSync: rh
};
const yn = Yt, ye = ie, ih = Ko;
function oh(e, t, n) {
  const r = n.dereference ? (i) => yn.stat(i, { bigint: !0 }) : (i) => yn.lstat(i, { bigint: !0 });
  return Promise.all([
    r(e),
    r(t).catch((i) => {
      if (i.code === "ENOENT") return null;
      throw i;
    })
  ]).then(([i, o]) => ({ srcStat: i, destStat: o }));
}
function sh(e, t, n) {
  let r;
  const i = n.dereference ? (s) => yn.statSync(s, { bigint: !0 }) : (s) => yn.lstatSync(s, { bigint: !0 }), o = i(e);
  try {
    r = i(t);
  } catch (s) {
    if (s.code === "ENOENT") return { srcStat: o, destStat: null };
    throw s;
  }
  return { srcStat: o, destStat: r };
}
function ah(e, t, n, r, i) {
  ih.callbackify(oh)(e, t, r, (o, s) => {
    if (o) return i(o);
    const { srcStat: a, destStat: c } = s;
    if (c) {
      if (lr(a, c)) {
        const p = ye.basename(e), l = ye.basename(t);
        return n === "move" && p !== l && p.toLowerCase() === l.toLowerCase() ? i(null, { srcStat: a, destStat: c, isChangingCase: !0 }) : i(new Error("Source and destination must not be the same."));
      }
      if (a.isDirectory() && !c.isDirectory())
        return i(new Error(`Cannot overwrite non-directory '${t}' with directory '${e}'.`));
      if (!a.isDirectory() && c.isDirectory())
        return i(new Error(`Cannot overwrite directory '${t}' with non-directory '${e}'.`));
    }
    return a.isDirectory() && es(e, t) ? i(new Error(di(e, t, n))) : i(null, { srcStat: a, destStat: c });
  });
}
function lh(e, t, n, r) {
  const { srcStat: i, destStat: o } = sh(e, t, r);
  if (o) {
    if (lr(i, o)) {
      const s = ye.basename(e), a = ye.basename(t);
      if (n === "move" && s !== a && s.toLowerCase() === a.toLowerCase())
        return { srcStat: i, destStat: o, isChangingCase: !0 };
      throw new Error("Source and destination must not be the same.");
    }
    if (i.isDirectory() && !o.isDirectory())
      throw new Error(`Cannot overwrite non-directory '${t}' with directory '${e}'.`);
    if (!i.isDirectory() && o.isDirectory())
      throw new Error(`Cannot overwrite directory '${t}' with non-directory '${e}'.`);
  }
  if (i.isDirectory() && es(e, t))
    throw new Error(di(e, t, n));
  return { srcStat: i, destStat: o };
}
function mc(e, t, n, r, i) {
  const o = ye.resolve(ye.dirname(e)), s = ye.resolve(ye.dirname(n));
  if (s === o || s === ye.parse(s).root) return i();
  yn.stat(s, { bigint: !0 }, (a, c) => a ? a.code === "ENOENT" ? i() : i(a) : lr(t, c) ? i(new Error(di(e, n, r))) : mc(e, t, s, r, i));
}
function gc(e, t, n, r) {
  const i = ye.resolve(ye.dirname(e)), o = ye.resolve(ye.dirname(n));
  if (o === i || o === ye.parse(o).root) return;
  let s;
  try {
    s = yn.statSync(o, { bigint: !0 });
  } catch (a) {
    if (a.code === "ENOENT") return;
    throw a;
  }
  if (lr(t, s))
    throw new Error(di(e, n, r));
  return gc(e, t, o, r);
}
function lr(e, t) {
  return t.ino && t.dev && t.ino === e.ino && t.dev === e.dev;
}
function es(e, t) {
  const n = ye.resolve(e).split(ye.sep).filter((i) => i), r = ye.resolve(t).split(ye.sep).filter((i) => i);
  return n.reduce((i, o, s) => i && r[s] === o, !0);
}
function di(e, t, n) {
  return `Cannot ${n} '${e}' to a subdirectory of itself, '${t}'.`;
}
var An = {
  checkPaths: ah,
  checkPathsSync: lh,
  checkParentPaths: mc,
  checkParentPathsSync: gc,
  isSrcSubdir: es,
  areIdentical: lr
};
const ke = Fe, Vn = ie, ch = lt.mkdirs, uh = zt.pathExists, fh = pc.utimesMillis, Wn = An;
function dh(e, t, n, r) {
  typeof n == "function" && !r ? (r = n, n = {}) : typeof n == "function" && (n = { filter: n }), r = r || function() {
  }, n = n || {}, n.clobber = "clobber" in n ? !!n.clobber : !0, n.overwrite = "overwrite" in n ? !!n.overwrite : n.clobber, n.preserveTimestamps && process.arch === "ia32" && process.emitWarning(
    `Using the preserveTimestamps option in 32-bit node is not recommended;

	see https://github.com/jprichardson/node-fs-extra/issues/269`,
    "Warning",
    "fs-extra-WARN0001"
  ), Wn.checkPaths(e, t, "copy", n, (i, o) => {
    if (i) return r(i);
    const { srcStat: s, destStat: a } = o;
    Wn.checkParentPaths(e, s, t, "copy", (c) => c ? r(c) : n.filter ? Ec(ra, a, e, t, n, r) : ra(a, e, t, n, r));
  });
}
function ra(e, t, n, r, i) {
  const o = Vn.dirname(n);
  uh(o, (s, a) => {
    if (s) return i(s);
    if (a) return Jr(e, t, n, r, i);
    ch(o, (c) => c ? i(c) : Jr(e, t, n, r, i));
  });
}
function Ec(e, t, n, r, i, o) {
  Promise.resolve(i.filter(n, r)).then((s) => s ? e(t, n, r, i, o) : o(), (s) => o(s));
}
function hh(e, t, n, r, i) {
  return r.filter ? Ec(Jr, e, t, n, r, i) : Jr(e, t, n, r, i);
}
function Jr(e, t, n, r, i) {
  (r.dereference ? ke.stat : ke.lstat)(t, (s, a) => s ? i(s) : a.isDirectory() ? wh(a, e, t, n, r, i) : a.isFile() || a.isCharacterDevice() || a.isBlockDevice() ? ph(a, e, t, n, r, i) : a.isSymbolicLink() ? Ah(e, t, n, r, i) : a.isSocket() ? i(new Error(`Cannot copy a socket file: ${t}`)) : a.isFIFO() ? i(new Error(`Cannot copy a FIFO pipe: ${t}`)) : i(new Error(`Unknown file: ${t}`)));
}
function ph(e, t, n, r, i, o) {
  return t ? mh(e, n, r, i, o) : yc(e, n, r, i, o);
}
function mh(e, t, n, r, i) {
  if (r.overwrite)
    ke.unlink(n, (o) => o ? i(o) : yc(e, t, n, r, i));
  else return r.errorOnExist ? i(new Error(`'${n}' already exists`)) : i();
}
function yc(e, t, n, r, i) {
  ke.copyFile(t, n, (o) => o ? i(o) : r.preserveTimestamps ? gh(e.mode, t, n, i) : hi(n, e.mode, i));
}
function gh(e, t, n, r) {
  return Eh(e) ? yh(n, e, (i) => i ? r(i) : ia(e, t, n, r)) : ia(e, t, n, r);
}
function Eh(e) {
  return (e & 128) === 0;
}
function yh(e, t, n) {
  return hi(e, t | 128, n);
}
function ia(e, t, n, r) {
  _h(t, n, (i) => i ? r(i) : hi(n, e, r));
}
function hi(e, t, n) {
  return ke.chmod(e, t, n);
}
function _h(e, t, n) {
  ke.stat(e, (r, i) => r ? n(r) : fh(t, i.atime, i.mtime, n));
}
function wh(e, t, n, r, i, o) {
  return t ? _c(n, r, i, o) : vh(e.mode, n, r, i, o);
}
function vh(e, t, n, r, i) {
  ke.mkdir(n, (o) => {
    if (o) return i(o);
    _c(t, n, r, (s) => s ? i(s) : hi(n, e, i));
  });
}
function _c(e, t, n, r) {
  ke.readdir(e, (i, o) => i ? r(i) : wc(o, e, t, n, r));
}
function wc(e, t, n, r, i) {
  const o = e.pop();
  return o ? Th(e, o, t, n, r, i) : i();
}
function Th(e, t, n, r, i, o) {
  const s = Vn.join(n, t), a = Vn.join(r, t);
  Wn.checkPaths(s, a, "copy", i, (c, p) => {
    if (c) return o(c);
    const { destStat: l } = p;
    hh(l, s, a, i, (f) => f ? o(f) : wc(e, n, r, i, o));
  });
}
function Ah(e, t, n, r, i) {
  ke.readlink(t, (o, s) => {
    if (o) return i(o);
    if (r.dereference && (s = Vn.resolve(process.cwd(), s)), e)
      ke.readlink(n, (a, c) => a ? a.code === "EINVAL" || a.code === "UNKNOWN" ? ke.symlink(s, n, i) : i(a) : (r.dereference && (c = Vn.resolve(process.cwd(), c)), Wn.isSrcSubdir(s, c) ? i(new Error(`Cannot copy '${s}' to a subdirectory of itself, '${c}'.`)) : e.isDirectory() && Wn.isSrcSubdir(c, s) ? i(new Error(`Cannot overwrite '${c}' with '${s}'.`)) : Sh(s, n, i)));
    else
      return ke.symlink(s, n, i);
  });
}
function Sh(e, t, n) {
  ke.unlink(t, (r) => r ? n(r) : ke.symlink(e, t, n));
}
var bh = dh;
const $e = Fe, Yn = ie, Ch = lt.mkdirsSync, $h = pc.utimesMillisSync, zn = An;
function Rh(e, t, n) {
  typeof n == "function" && (n = { filter: n }), n = n || {}, n.clobber = "clobber" in n ? !!n.clobber : !0, n.overwrite = "overwrite" in n ? !!n.overwrite : n.clobber, n.preserveTimestamps && process.arch === "ia32" && process.emitWarning(
    `Using the preserveTimestamps option in 32-bit node is not recommended;

	see https://github.com/jprichardson/node-fs-extra/issues/269`,
    "Warning",
    "fs-extra-WARN0002"
  );
  const { srcStat: r, destStat: i } = zn.checkPathsSync(e, t, "copy", n);
  return zn.checkParentPathsSync(e, r, t, "copy"), Oh(i, e, t, n);
}
function Oh(e, t, n, r) {
  if (r.filter && !r.filter(t, n)) return;
  const i = Yn.dirname(n);
  return $e.existsSync(i) || Ch(i), vc(e, t, n, r);
}
function Ih(e, t, n, r) {
  if (!(r.filter && !r.filter(t, n)))
    return vc(e, t, n, r);
}
function vc(e, t, n, r) {
  const o = (r.dereference ? $e.statSync : $e.lstatSync)(t);
  if (o.isDirectory()) return Uh(o, e, t, n, r);
  if (o.isFile() || o.isCharacterDevice() || o.isBlockDevice()) return Dh(o, e, t, n, r);
  if (o.isSymbolicLink()) return Bh(e, t, n, r);
  throw o.isSocket() ? new Error(`Cannot copy a socket file: ${t}`) : o.isFIFO() ? new Error(`Cannot copy a FIFO pipe: ${t}`) : new Error(`Unknown file: ${t}`);
}
function Dh(e, t, n, r, i) {
  return t ? Ph(e, n, r, i) : Tc(e, n, r, i);
}
function Ph(e, t, n, r) {
  if (r.overwrite)
    return $e.unlinkSync(n), Tc(e, t, n, r);
  if (r.errorOnExist)
    throw new Error(`'${n}' already exists`);
}
function Tc(e, t, n, r) {
  return $e.copyFileSync(t, n), r.preserveTimestamps && Nh(e.mode, t, n), ts(n, e.mode);
}
function Nh(e, t, n) {
  return Fh(e) && xh(n, e), Lh(t, n);
}
function Fh(e) {
  return (e & 128) === 0;
}
function xh(e, t) {
  return ts(e, t | 128);
}
function ts(e, t) {
  return $e.chmodSync(e, t);
}
function Lh(e, t) {
  const n = $e.statSync(e);
  return $h(t, n.atime, n.mtime);
}
function Uh(e, t, n, r, i) {
  return t ? Ac(n, r, i) : kh(e.mode, n, r, i);
}
function kh(e, t, n, r) {
  return $e.mkdirSync(n), Ac(t, n, r), ts(n, e);
}
function Ac(e, t, n) {
  $e.readdirSync(e).forEach((r) => Mh(r, e, t, n));
}
function Mh(e, t, n, r) {
  const i = Yn.join(t, e), o = Yn.join(n, e), { destStat: s } = zn.checkPathsSync(i, o, "copy", r);
  return Ih(s, i, o, r);
}
function Bh(e, t, n, r) {
  let i = $e.readlinkSync(t);
  if (r.dereference && (i = Yn.resolve(process.cwd(), i)), e) {
    let o;
    try {
      o = $e.readlinkSync(n);
    } catch (s) {
      if (s.code === "EINVAL" || s.code === "UNKNOWN") return $e.symlinkSync(i, n);
      throw s;
    }
    if (r.dereference && (o = Yn.resolve(process.cwd(), o)), zn.isSrcSubdir(i, o))
      throw new Error(`Cannot copy '${i}' to a subdirectory of itself, '${o}'.`);
    if ($e.statSync(n).isDirectory() && zn.isSrcSubdir(o, i))
      throw new Error(`Cannot overwrite '${o}' with '${i}'.`);
    return jh(i, n);
  } else
    return $e.symlinkSync(i, n);
}
function jh(e, t) {
  return $e.unlinkSync(t), $e.symlinkSync(e, t);
}
var Hh = Rh;
const qh = Ne.fromCallback;
var ns = {
  copy: qh(bh),
  copySync: Hh
};
const oa = Fe, Sc = ie, ee = rc, Xn = process.platform === "win32";
function bc(e) {
  [
    "unlink",
    "chmod",
    "stat",
    "lstat",
    "rmdir",
    "readdir"
  ].forEach((n) => {
    e[n] = e[n] || oa[n], n = n + "Sync", e[n] = e[n] || oa[n];
  }), e.maxBusyTries = e.maxBusyTries || 3;
}
function rs(e, t, n) {
  let r = 0;
  typeof t == "function" && (n = t, t = {}), ee(e, "rimraf: missing path"), ee.strictEqual(typeof e, "string", "rimraf: path should be a string"), ee.strictEqual(typeof n, "function", "rimraf: callback function required"), ee(t, "rimraf: invalid options argument provided"), ee.strictEqual(typeof t, "object", "rimraf: options should be object"), bc(t), sa(e, t, function i(o) {
    if (o) {
      if ((o.code === "EBUSY" || o.code === "ENOTEMPTY" || o.code === "EPERM") && r < t.maxBusyTries) {
        r++;
        const s = r * 100;
        return setTimeout(() => sa(e, t, i), s);
      }
      o.code === "ENOENT" && (o = null);
    }
    n(o);
  });
}
function sa(e, t, n) {
  ee(e), ee(t), ee(typeof n == "function"), t.lstat(e, (r, i) => {
    if (r && r.code === "ENOENT")
      return n(null);
    if (r && r.code === "EPERM" && Xn)
      return aa(e, t, r, n);
    if (i && i.isDirectory())
      return Wr(e, t, r, n);
    t.unlink(e, (o) => {
      if (o) {
        if (o.code === "ENOENT")
          return n(null);
        if (o.code === "EPERM")
          return Xn ? aa(e, t, o, n) : Wr(e, t, o, n);
        if (o.code === "EISDIR")
          return Wr(e, t, o, n);
      }
      return n(o);
    });
  });
}
function aa(e, t, n, r) {
  ee(e), ee(t), ee(typeof r == "function"), t.chmod(e, 438, (i) => {
    i ? r(i.code === "ENOENT" ? null : n) : t.stat(e, (o, s) => {
      o ? r(o.code === "ENOENT" ? null : n) : s.isDirectory() ? Wr(e, t, n, r) : t.unlink(e, r);
    });
  });
}
function la(e, t, n) {
  let r;
  ee(e), ee(t);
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
  r.isDirectory() ? Yr(e, t, n) : t.unlinkSync(e);
}
function Wr(e, t, n, r) {
  ee(e), ee(t), ee(typeof r == "function"), t.rmdir(e, (i) => {
    i && (i.code === "ENOTEMPTY" || i.code === "EEXIST" || i.code === "EPERM") ? Gh(e, t, r) : i && i.code === "ENOTDIR" ? r(n) : r(i);
  });
}
function Gh(e, t, n) {
  ee(e), ee(t), ee(typeof n == "function"), t.readdir(e, (r, i) => {
    if (r) return n(r);
    let o = i.length, s;
    if (o === 0) return t.rmdir(e, n);
    i.forEach((a) => {
      rs(Sc.join(e, a), t, (c) => {
        if (!s) {
          if (c) return n(s = c);
          --o === 0 && t.rmdir(e, n);
        }
      });
    });
  });
}
function Cc(e, t) {
  let n;
  t = t || {}, bc(t), ee(e, "rimraf: missing path"), ee.strictEqual(typeof e, "string", "rimraf: path should be a string"), ee(t, "rimraf: missing options"), ee.strictEqual(typeof t, "object", "rimraf: options should be object");
  try {
    n = t.lstatSync(e);
  } catch (r) {
    if (r.code === "ENOENT")
      return;
    r.code === "EPERM" && Xn && la(e, t, r);
  }
  try {
    n && n.isDirectory() ? Yr(e, t, null) : t.unlinkSync(e);
  } catch (r) {
    if (r.code === "ENOENT")
      return;
    if (r.code === "EPERM")
      return Xn ? la(e, t, r) : Yr(e, t, r);
    if (r.code !== "EISDIR")
      throw r;
    Yr(e, t, r);
  }
}
function Yr(e, t, n) {
  ee(e), ee(t);
  try {
    t.rmdirSync(e);
  } catch (r) {
    if (r.code === "ENOTDIR")
      throw n;
    if (r.code === "ENOTEMPTY" || r.code === "EEXIST" || r.code === "EPERM")
      Vh(e, t);
    else if (r.code !== "ENOENT")
      throw r;
  }
}
function Vh(e, t) {
  if (ee(e), ee(t), t.readdirSync(e).forEach((n) => Cc(Sc.join(e, n), t)), Xn) {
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
var Wh = rs;
rs.sync = Cc;
const Qr = Fe, Yh = Ne.fromCallback, $c = Wh;
function zh(e, t) {
  if (Qr.rm) return Qr.rm(e, { recursive: !0, force: !0 }, t);
  $c(e, t);
}
function Xh(e) {
  if (Qr.rmSync) return Qr.rmSync(e, { recursive: !0, force: !0 });
  $c.sync(e);
}
var pi = {
  remove: Yh(zh),
  removeSync: Xh
};
const Kh = Ne.fromPromise, Rc = Yt, Oc = ie, Ic = lt, Dc = pi, ca = Kh(async function(t) {
  let n;
  try {
    n = await Rc.readdir(t);
  } catch {
    return Ic.mkdirs(t);
  }
  return Promise.all(n.map((r) => Dc.remove(Oc.join(t, r))));
});
function ua(e) {
  let t;
  try {
    t = Rc.readdirSync(e);
  } catch {
    return Ic.mkdirsSync(e);
  }
  t.forEach((n) => {
    n = Oc.join(e, n), Dc.removeSync(n);
  });
}
var Jh = {
  emptyDirSync: ua,
  emptydirSync: ua,
  emptyDir: ca,
  emptydir: ca
};
const Qh = Ne.fromCallback, Pc = ie, At = Fe, Nc = lt;
function Zh(e, t) {
  function n() {
    At.writeFile(e, "", (r) => {
      if (r) return t(r);
      t();
    });
  }
  At.stat(e, (r, i) => {
    if (!r && i.isFile()) return t();
    const o = Pc.dirname(e);
    At.stat(o, (s, a) => {
      if (s)
        return s.code === "ENOENT" ? Nc.mkdirs(o, (c) => {
          if (c) return t(c);
          n();
        }) : t(s);
      a.isDirectory() ? n() : At.readdir(o, (c) => {
        if (c) return t(c);
      });
    });
  });
}
function ep(e) {
  let t;
  try {
    t = At.statSync(e);
  } catch {
  }
  if (t && t.isFile()) return;
  const n = Pc.dirname(e);
  try {
    At.statSync(n).isDirectory() || At.readdirSync(n);
  } catch (r) {
    if (r && r.code === "ENOENT") Nc.mkdirsSync(n);
    else throw r;
  }
  At.writeFileSync(e, "");
}
var tp = {
  createFile: Qh(Zh),
  createFileSync: ep
};
const np = Ne.fromCallback, Fc = ie, Tt = Fe, xc = lt, rp = zt.pathExists, { areIdentical: Lc } = An;
function ip(e, t, n) {
  function r(i, o) {
    Tt.link(i, o, (s) => {
      if (s) return n(s);
      n(null);
    });
  }
  Tt.lstat(t, (i, o) => {
    Tt.lstat(e, (s, a) => {
      if (s)
        return s.message = s.message.replace("lstat", "ensureLink"), n(s);
      if (o && Lc(a, o)) return n(null);
      const c = Fc.dirname(t);
      rp(c, (p, l) => {
        if (p) return n(p);
        if (l) return r(e, t);
        xc.mkdirs(c, (f) => {
          if (f) return n(f);
          r(e, t);
        });
      });
    });
  });
}
function op(e, t) {
  let n;
  try {
    n = Tt.lstatSync(t);
  } catch {
  }
  try {
    const o = Tt.lstatSync(e);
    if (n && Lc(o, n)) return;
  } catch (o) {
    throw o.message = o.message.replace("lstat", "ensureLink"), o;
  }
  const r = Fc.dirname(t);
  return Tt.existsSync(r) || xc.mkdirsSync(r), Tt.linkSync(e, t);
}
var sp = {
  createLink: np(ip),
  createLinkSync: op
};
const St = ie, Hn = Fe, ap = zt.pathExists;
function lp(e, t, n) {
  if (St.isAbsolute(e))
    return Hn.lstat(e, (r) => r ? (r.message = r.message.replace("lstat", "ensureSymlink"), n(r)) : n(null, {
      toCwd: e,
      toDst: e
    }));
  {
    const r = St.dirname(t), i = St.join(r, e);
    return ap(i, (o, s) => o ? n(o) : s ? n(null, {
      toCwd: i,
      toDst: e
    }) : Hn.lstat(e, (a) => a ? (a.message = a.message.replace("lstat", "ensureSymlink"), n(a)) : n(null, {
      toCwd: e,
      toDst: St.relative(r, e)
    })));
  }
}
function cp(e, t) {
  let n;
  if (St.isAbsolute(e)) {
    if (n = Hn.existsSync(e), !n) throw new Error("absolute srcpath does not exist");
    return {
      toCwd: e,
      toDst: e
    };
  } else {
    const r = St.dirname(t), i = St.join(r, e);
    if (n = Hn.existsSync(i), n)
      return {
        toCwd: i,
        toDst: e
      };
    if (n = Hn.existsSync(e), !n) throw new Error("relative srcpath does not exist");
    return {
      toCwd: e,
      toDst: St.relative(r, e)
    };
  }
}
var up = {
  symlinkPaths: lp,
  symlinkPathsSync: cp
};
const Uc = Fe;
function fp(e, t, n) {
  if (n = typeof t == "function" ? t : n, t = typeof t == "function" ? !1 : t, t) return n(null, t);
  Uc.lstat(e, (r, i) => {
    if (r) return n(null, "file");
    t = i && i.isDirectory() ? "dir" : "file", n(null, t);
  });
}
function dp(e, t) {
  let n;
  if (t) return t;
  try {
    n = Uc.lstatSync(e);
  } catch {
    return "file";
  }
  return n && n.isDirectory() ? "dir" : "file";
}
var hp = {
  symlinkType: fp,
  symlinkTypeSync: dp
};
const pp = Ne.fromCallback, kc = ie, Ke = Yt, Mc = lt, mp = Mc.mkdirs, gp = Mc.mkdirsSync, Bc = up, Ep = Bc.symlinkPaths, yp = Bc.symlinkPathsSync, jc = hp, _p = jc.symlinkType, wp = jc.symlinkTypeSync, vp = zt.pathExists, { areIdentical: Hc } = An;
function Tp(e, t, n, r) {
  r = typeof n == "function" ? n : r, n = typeof n == "function" ? !1 : n, Ke.lstat(t, (i, o) => {
    !i && o.isSymbolicLink() ? Promise.all([
      Ke.stat(e),
      Ke.stat(t)
    ]).then(([s, a]) => {
      if (Hc(s, a)) return r(null);
      fa(e, t, n, r);
    }) : fa(e, t, n, r);
  });
}
function fa(e, t, n, r) {
  Ep(e, t, (i, o) => {
    if (i) return r(i);
    e = o.toDst, _p(o.toCwd, n, (s, a) => {
      if (s) return r(s);
      const c = kc.dirname(t);
      vp(c, (p, l) => {
        if (p) return r(p);
        if (l) return Ke.symlink(e, t, a, r);
        mp(c, (f) => {
          if (f) return r(f);
          Ke.symlink(e, t, a, r);
        });
      });
    });
  });
}
function Ap(e, t, n) {
  let r;
  try {
    r = Ke.lstatSync(t);
  } catch {
  }
  if (r && r.isSymbolicLink()) {
    const a = Ke.statSync(e), c = Ke.statSync(t);
    if (Hc(a, c)) return;
  }
  const i = yp(e, t);
  e = i.toDst, n = wp(i.toCwd, n);
  const o = kc.dirname(t);
  return Ke.existsSync(o) || gp(o), Ke.symlinkSync(e, t, n);
}
var Sp = {
  createSymlink: pp(Tp),
  createSymlinkSync: Ap
};
const { createFile: da, createFileSync: ha } = tp, { createLink: pa, createLinkSync: ma } = sp, { createSymlink: ga, createSymlinkSync: Ea } = Sp;
var bp = {
  // file
  createFile: da,
  createFileSync: ha,
  ensureFile: da,
  ensureFileSync: ha,
  // link
  createLink: pa,
  createLinkSync: ma,
  ensureLink: pa,
  ensureLinkSync: ma,
  // symlink
  createSymlink: ga,
  createSymlinkSync: Ea,
  ensureSymlink: ga,
  ensureSymlinkSync: Ea
};
function Cp(e, { EOL: t = `
`, finalEOL: n = !0, replacer: r = null, spaces: i } = {}) {
  const o = n ? t : "", s = JSON.stringify(e, r, i);
  if (s === void 0)
    throw new TypeError(`Converting ${typeof e} value to JSON is not supported`);
  return s.replace(/\n/g, t) + o;
}
function $p(e) {
  return Buffer.isBuffer(e) && (e = e.toString("utf8")), e.replace(/^\uFEFF/, "");
}
var is = { stringify: Cp, stripBom: $p };
let _n;
try {
  _n = Fe;
} catch {
  _n = It;
}
const mi = Ne, { stringify: qc, stripBom: Gc } = is;
async function Rp(e, t = {}) {
  typeof t == "string" && (t = { encoding: t });
  const n = t.fs || _n, r = "throws" in t ? t.throws : !0;
  let i = await mi.fromCallback(n.readFile)(e, t);
  i = Gc(i);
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
const Op = mi.fromPromise(Rp);
function Ip(e, t = {}) {
  typeof t == "string" && (t = { encoding: t });
  const n = t.fs || _n, r = "throws" in t ? t.throws : !0;
  try {
    let i = n.readFileSync(e, t);
    return i = Gc(i), JSON.parse(i, t.reviver);
  } catch (i) {
    if (r)
      throw i.message = `${e}: ${i.message}`, i;
    return null;
  }
}
async function Dp(e, t, n = {}) {
  const r = n.fs || _n, i = qc(t, n);
  await mi.fromCallback(r.writeFile)(e, i, n);
}
const Pp = mi.fromPromise(Dp);
function Np(e, t, n = {}) {
  const r = n.fs || _n, i = qc(t, n);
  return r.writeFileSync(e, i, n);
}
var Fp = {
  readFile: Op,
  readFileSync: Ip,
  writeFile: Pp,
  writeFileSync: Np
};
const Ir = Fp;
var xp = {
  // jsonfile exports
  readJson: Ir.readFile,
  readJsonSync: Ir.readFileSync,
  writeJson: Ir.writeFile,
  writeJsonSync: Ir.writeFileSync
};
const Lp = Ne.fromCallback, qn = Fe, Vc = ie, Wc = lt, Up = zt.pathExists;
function kp(e, t, n, r) {
  typeof n == "function" && (r = n, n = "utf8");
  const i = Vc.dirname(e);
  Up(i, (o, s) => {
    if (o) return r(o);
    if (s) return qn.writeFile(e, t, n, r);
    Wc.mkdirs(i, (a) => {
      if (a) return r(a);
      qn.writeFile(e, t, n, r);
    });
  });
}
function Mp(e, ...t) {
  const n = Vc.dirname(e);
  if (qn.existsSync(n))
    return qn.writeFileSync(e, ...t);
  Wc.mkdirsSync(n), qn.writeFileSync(e, ...t);
}
var os = {
  outputFile: Lp(kp),
  outputFileSync: Mp
};
const { stringify: Bp } = is, { outputFile: jp } = os;
async function Hp(e, t, n = {}) {
  const r = Bp(t, n);
  await jp(e, r, n);
}
var qp = Hp;
const { stringify: Gp } = is, { outputFileSync: Vp } = os;
function Wp(e, t, n) {
  const r = Gp(t, n);
  Vp(e, r, n);
}
var Yp = Wp;
const zp = Ne.fromPromise, Pe = xp;
Pe.outputJson = zp(qp);
Pe.outputJsonSync = Yp;
Pe.outputJSON = Pe.outputJson;
Pe.outputJSONSync = Pe.outputJsonSync;
Pe.writeJSON = Pe.writeJson;
Pe.writeJSONSync = Pe.writeJsonSync;
Pe.readJSON = Pe.readJson;
Pe.readJSONSync = Pe.readJsonSync;
var Xp = Pe;
const Kp = Fe, Io = ie, Jp = ns.copy, Yc = pi.remove, Qp = lt.mkdirp, Zp = zt.pathExists, ya = An;
function em(e, t, n, r) {
  typeof n == "function" && (r = n, n = {}), n = n || {};
  const i = n.overwrite || n.clobber || !1;
  ya.checkPaths(e, t, "move", n, (o, s) => {
    if (o) return r(o);
    const { srcStat: a, isChangingCase: c = !1 } = s;
    ya.checkParentPaths(e, a, t, "move", (p) => {
      if (p) return r(p);
      if (tm(t)) return _a(e, t, i, c, r);
      Qp(Io.dirname(t), (l) => l ? r(l) : _a(e, t, i, c, r));
    });
  });
}
function tm(e) {
  const t = Io.dirname(e);
  return Io.parse(t).root === t;
}
function _a(e, t, n, r, i) {
  if (r) return Vi(e, t, n, i);
  if (n)
    return Yc(t, (o) => o ? i(o) : Vi(e, t, n, i));
  Zp(t, (o, s) => o ? i(o) : s ? i(new Error("dest already exists.")) : Vi(e, t, n, i));
}
function Vi(e, t, n, r) {
  Kp.rename(e, t, (i) => i ? i.code !== "EXDEV" ? r(i) : nm(e, t, n, r) : r());
}
function nm(e, t, n, r) {
  Jp(e, t, {
    overwrite: n,
    errorOnExist: !0
  }, (o) => o ? r(o) : Yc(e, r));
}
var rm = em;
const zc = Fe, Do = ie, im = ns.copySync, Xc = pi.removeSync, om = lt.mkdirpSync, wa = An;
function sm(e, t, n) {
  n = n || {};
  const r = n.overwrite || n.clobber || !1, { srcStat: i, isChangingCase: o = !1 } = wa.checkPathsSync(e, t, "move", n);
  return wa.checkParentPathsSync(e, i, t, "move"), am(t) || om(Do.dirname(t)), lm(e, t, r, o);
}
function am(e) {
  const t = Do.dirname(e);
  return Do.parse(t).root === t;
}
function lm(e, t, n, r) {
  if (r) return Wi(e, t, n);
  if (n)
    return Xc(t), Wi(e, t, n);
  if (zc.existsSync(t)) throw new Error("dest already exists.");
  return Wi(e, t, n);
}
function Wi(e, t, n) {
  try {
    zc.renameSync(e, t);
  } catch (r) {
    if (r.code !== "EXDEV") throw r;
    return cm(e, t, n);
  }
}
function cm(e, t, n) {
  return im(e, t, {
    overwrite: n,
    errorOnExist: !0
  }), Xc(e);
}
var um = sm;
const fm = Ne.fromCallback;
var dm = {
  move: fm(rm),
  moveSync: um
}, Pt = {
  // Export promiseified graceful-fs:
  ...Yt,
  // Export extra methods:
  ...ns,
  ...Jh,
  ...bp,
  ...Xp,
  ...lt,
  ...dm,
  ...os,
  ...zt,
  ...pi
}, Xt = {}, Ct = {}, me = {}, $t = {};
Object.defineProperty($t, "__esModule", { value: !0 });
$t.CancellationError = $t.CancellationToken = void 0;
const hm = ic;
class pm extends hm.EventEmitter {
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
      return Promise.reject(new Po());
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
          o(new Po());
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
$t.CancellationToken = pm;
class Po extends Error {
  constructor() {
    super("cancelled");
  }
}
$t.CancellationError = Po;
var Sn = {};
Object.defineProperty(Sn, "__esModule", { value: !0 });
Sn.newError = mm;
function mm(e, t) {
  const n = new Error(e);
  return n.code = t, n;
}
var pe = {}, No = { exports: {} }, Dr = { exports: {} }, Yi, va;
function gm() {
  if (va) return Yi;
  va = 1;
  var e = 1e3, t = e * 60, n = t * 60, r = n * 24, i = r * 7, o = r * 365.25;
  Yi = function(l, f) {
    f = f || {};
    var h = typeof l;
    if (h === "string" && l.length > 0)
      return s(l);
    if (h === "number" && isFinite(l))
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
        var h = parseFloat(f[1]), g = (f[2] || "ms").toLowerCase();
        switch (g) {
          case "years":
          case "year":
          case "yrs":
          case "yr":
          case "y":
            return h * o;
          case "weeks":
          case "week":
          case "w":
            return h * i;
          case "days":
          case "day":
          case "d":
            return h * r;
          case "hours":
          case "hour":
          case "hrs":
          case "hr":
          case "h":
            return h * n;
          case "minutes":
          case "minute":
          case "mins":
          case "min":
          case "m":
            return h * t;
          case "seconds":
          case "second":
          case "secs":
          case "sec":
          case "s":
            return h * e;
          case "milliseconds":
          case "millisecond":
          case "msecs":
          case "msec":
          case "ms":
            return h;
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
    return f >= r ? p(l, f, r, "day") : f >= n ? p(l, f, n, "hour") : f >= t ? p(l, f, t, "minute") : f >= e ? p(l, f, e, "second") : l + " ms";
  }
  function p(l, f, h, g) {
    var y = f >= h * 1.5;
    return Math.round(l / h) + " " + g + (y ? "s" : "");
  }
  return Yi;
}
var zi, Ta;
function Kc() {
  if (Ta) return zi;
  Ta = 1;
  function e(t) {
    r.debug = r, r.default = r, r.coerce = p, r.disable = a, r.enable = o, r.enabled = c, r.humanize = gm(), r.destroy = l, Object.keys(t).forEach((f) => {
      r[f] = t[f];
    }), r.names = [], r.skips = [], r.formatters = {};
    function n(f) {
      let h = 0;
      for (let g = 0; g < f.length; g++)
        h = (h << 5) - h + f.charCodeAt(g), h |= 0;
      return r.colors[Math.abs(h) % r.colors.length];
    }
    r.selectColor = n;
    function r(f) {
      let h, g = null, y, E;
      function w(...v) {
        if (!w.enabled)
          return;
        const b = w, O = Number(/* @__PURE__ */ new Date()), D = O - (h || O);
        b.diff = D, b.prev = h, b.curr = O, h = O, v[0] = r.coerce(v[0]), typeof v[0] != "string" && v.unshift("%O");
        let H = 0;
        v[0] = v[0].replace(/%([a-zA-Z%])/g, (Y, J) => {
          if (Y === "%%")
            return "%";
          H++;
          const U = r.formatters[J];
          if (typeof U == "function") {
            const _ = v[H];
            Y = U.call(b, _), v.splice(H, 1), H--;
          }
          return Y;
        }), r.formatArgs.call(b, v), (b.log || r.log).apply(b, v);
      }
      return w.namespace = f, w.useColors = r.useColors(), w.color = r.selectColor(f), w.extend = i, w.destroy = r.destroy, Object.defineProperty(w, "enabled", {
        enumerable: !0,
        configurable: !1,
        get: () => g !== null ? g : (y !== r.namespaces && (y = r.namespaces, E = r.enabled(f)), E),
        set: (v) => {
          g = v;
        }
      }), typeof r.init == "function" && r.init(w), w;
    }
    function i(f, h) {
      const g = r(this.namespace + (typeof h > "u" ? ":" : h) + f);
      return g.log = this.log, g;
    }
    function o(f) {
      r.save(f), r.namespaces = f, r.names = [], r.skips = [];
      const h = (typeof f == "string" ? f : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
      for (const g of h)
        g[0] === "-" ? r.skips.push(g.slice(1)) : r.names.push(g);
    }
    function s(f, h) {
      let g = 0, y = 0, E = -1, w = 0;
      for (; g < f.length; )
        if (y < h.length && (h[y] === f[g] || h[y] === "*"))
          h[y] === "*" ? (E = y, w = g, y++) : (g++, y++);
        else if (E !== -1)
          y = E + 1, w++, g = w;
        else
          return !1;
      for (; y < h.length && h[y] === "*"; )
        y++;
      return y === h.length;
    }
    function a() {
      const f = [
        ...r.names,
        ...r.skips.map((h) => "-" + h)
      ].join(",");
      return r.enable(""), f;
    }
    function c(f) {
      for (const h of r.skips)
        if (s(f, h))
          return !1;
      for (const h of r.names)
        if (s(f, h))
          return !0;
      return !1;
    }
    function p(f) {
      return f instanceof Error ? f.stack || f.message : f;
    }
    function l() {
      console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
    }
    return r.enable(r.load()), r;
  }
  return zi = e, zi;
}
var Aa;
function Em() {
  return Aa || (Aa = 1, function(e, t) {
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
      const p = "color: " + this.color;
      c.splice(1, 0, p, "color: inherit");
      let l = 0, f = 0;
      c[0].replace(/%[a-zA-Z%]/g, (h) => {
        h !== "%%" && (l++, h === "%c" && (f = l));
      }), c.splice(f, 0, p);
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
    e.exports = Kc()(t);
    const { formatters: a } = e.exports;
    a.j = function(c) {
      try {
        return JSON.stringify(c);
      } catch (p) {
        return "[UnexpectedJSONParseError]: " + p.message;
      }
    };
  }(Dr, Dr.exports)), Dr.exports;
}
var Pr = { exports: {} }, Xi, Sa;
function ym() {
  return Sa || (Sa = 1, Xi = (e, t = process.argv) => {
    const n = e.startsWith("-") ? "" : e.length === 1 ? "-" : "--", r = t.indexOf(n + e), i = t.indexOf("--");
    return r !== -1 && (i === -1 || r < i);
  }), Xi;
}
var Ki, ba;
function _m() {
  if (ba) return Ki;
  ba = 1;
  const e = fi, t = oc, n = ym(), { env: r } = process;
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
  function s(c, p) {
    if (i === 0)
      return 0;
    if (n("color=16m") || n("color=full") || n("color=truecolor"))
      return 3;
    if (n("color=256"))
      return 2;
    if (c && !p && i === void 0)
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
    const p = s(c, c && c.isTTY);
    return o(p);
  }
  return Ki = {
    supportsColor: a,
    stdout: o(s(!0, t.isatty(1))),
    stderr: o(s(!0, t.isatty(2)))
  }, Ki;
}
var Ca;
function wm() {
  return Ca || (Ca = 1, function(e, t) {
    const n = oc, r = Ko;
    t.init = l, t.log = a, t.formatArgs = o, t.save = c, t.load = p, t.useColors = i, t.destroy = r.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    ), t.colors = [6, 2, 3, 4, 5, 1];
    try {
      const h = _m();
      h && (h.stderr || h).level >= 2 && (t.colors = [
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
    t.inspectOpts = Object.keys(process.env).filter((h) => /^debug_/i.test(h)).reduce((h, g) => {
      const y = g.substring(6).toLowerCase().replace(/_([a-z])/g, (w, v) => v.toUpperCase());
      let E = process.env[g];
      return /^(yes|on|true|enabled)$/i.test(E) ? E = !0 : /^(no|off|false|disabled)$/i.test(E) ? E = !1 : E === "null" ? E = null : E = Number(E), h[y] = E, h;
    }, {});
    function i() {
      return "colors" in t.inspectOpts ? !!t.inspectOpts.colors : n.isatty(process.stderr.fd);
    }
    function o(h) {
      const { namespace: g, useColors: y } = this;
      if (y) {
        const E = this.color, w = "\x1B[3" + (E < 8 ? E : "8;5;" + E), v = `  ${w};1m${g} \x1B[0m`;
        h[0] = v + h[0].split(`
`).join(`
` + v), h.push(w + "m+" + e.exports.humanize(this.diff) + "\x1B[0m");
      } else
        h[0] = s() + g + " " + h[0];
    }
    function s() {
      return t.inspectOpts.hideDate ? "" : (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function a(...h) {
      return process.stderr.write(r.formatWithOptions(t.inspectOpts, ...h) + `
`);
    }
    function c(h) {
      h ? process.env.DEBUG = h : delete process.env.DEBUG;
    }
    function p() {
      return process.env.DEBUG;
    }
    function l(h) {
      h.inspectOpts = {};
      const g = Object.keys(t.inspectOpts);
      for (let y = 0; y < g.length; y++)
        h.inspectOpts[g[y]] = t.inspectOpts[g[y]];
    }
    e.exports = Kc()(t);
    const { formatters: f } = e.exports;
    f.o = function(h) {
      return this.inspectOpts.colors = this.useColors, r.inspect(h, this.inspectOpts).split(`
`).map((g) => g.trim()).join(" ");
    }, f.O = function(h) {
      return this.inspectOpts.colors = this.useColors, r.inspect(h, this.inspectOpts);
    };
  }(Pr, Pr.exports)), Pr.exports;
}
typeof process > "u" || process.type === "renderer" || process.browser === !0 || process.__nwjs ? No.exports = Em() : No.exports = wm();
var vm = No.exports, cr = {};
Object.defineProperty(cr, "__esModule", { value: !0 });
cr.ProgressCallbackTransform = void 0;
const Tm = sr;
class Am extends Tm.Transform {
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
cr.ProgressCallbackTransform = Am;
Object.defineProperty(pe, "__esModule", { value: !0 });
pe.DigestTransform = pe.HttpExecutor = pe.HttpError = void 0;
pe.addSensitiveRedirectHeader = Im;
pe.addSensitiveFieldPattern = Dm;
pe.createHttpError = xo;
pe.parseJson = Nm;
pe.configureRequestOptionsFromUrl = tu;
pe.configureRequestUrl = ls;
pe.safeGetHeader = En;
pe.configureRequestOptions = Zr;
pe.isSensitiveFieldName = nu;
pe.hashSensitiveValue = ru;
pe.safeStringifyJson = cn;
const Jc = ar, Sm = vm, bm = It, Cm = sr, Fo = Dt, $m = $t, $a = Sn, Rm = cr, _t = (0, Sm.default)("electron-builder"), ss = (e) => e.toLowerCase().replace(/[-_]/g, ""), Qc = /* @__PURE__ */ new Set(["authorization", "proxyauthorization", "privatetoken", "xapikey", "xauthtoken", "xaccesstoken", "xgitlabtoken", "cookie", "xcsrftoken"]), Zc = ["token", "password", "secret", "authorization", "credential", "apikey", "passphrase", "auth"], Om = ["key"];
function Im(e) {
  Qc.add(ss(e));
}
function Dm(e) {
  Zc.push(e.toLowerCase().replace(/[-_]/g, ""));
}
function xo(e, t = null) {
  return new as(e.statusCode || -1, `${e.statusCode} ${e.statusMessage}` + (t == null ? "" : `
` + JSON.stringify(t, null, "  ")) + `
Headers: ` + cn(e.headers), t);
}
const Pm = /* @__PURE__ */ new Map([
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
class as extends Error {
  constructor(t, n = `HTTP error: ${Pm.get(t) || t}`, r = null) {
    super(n), this.statusCode = t, this.description = r, this.name = "HttpError", this.code = `HTTP_ERROR_${t}`;
  }
  isServerError() {
    return this.statusCode >= 500 && this.statusCode <= 599;
  }
}
pe.HttpError = as;
function Nm(e) {
  return e.then((t) => t == null || t.length === 0 ? null : JSON.parse(t));
}
class ln {
  constructor() {
    this.maxRedirects = 10;
  }
  request(t, n = new $m.CancellationToken(), r) {
    Zr(t);
    const i = r == null ? void 0 : JSON.stringify(r), o = i ? Buffer.from(i) : void 0;
    if (o != null) {
      _t.enabled && _t(cn(r));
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
    if (_t.enabled) {
      const { headers: o, auth: s, ...a } = t;
      _t(`Request: ${cn(a)}`);
    }
    return n.createPromise((o, s, a) => {
      const c = this.createRequest(t, (p) => {
        try {
          this.handleResponse(p, t, n, o, s, i, r);
        } catch (l) {
          s(l);
        }
      });
      this.addErrorAndTimeoutHandlers(c, s, t.timeout), this.addRedirectHandlers(c, t, s, i, (p) => {
        this.doApiRequest(p, n, r, i).then(o).catch(s);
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
    if (_t.enabled) {
      const { headers: g, auth: y, ...E } = n;
      _t(`Response: ${t.statusCode} ${t.statusMessage}, request options: ${cn(E)}`);
    }
    if (t.statusCode === 404) {
      o(xo(t, `method: ${n.method || "GET"} url: ${n.protocol || "https:"}//${n.hostname}${n.port ? `:${n.port}` : ""}${n.path}

Please double check that your authentication token is correct. Due to security reasons, actual status maybe not reported, but 404.
`));
      return;
    } else if (t.statusCode === 204) {
      i();
      return;
    }
    const p = (c = t.statusCode) !== null && c !== void 0 ? c : 0, l = p >= 300 && p < 400, f = En(t, "location");
    if (l && f != null) {
      if (s > this.maxRedirects) {
        o(this.createMaxRedirectError());
        return;
      }
      this.doApiRequest(ln.prepareRedirectUrlOptions(f, n), r, a, s).then(i).catch(o);
      return;
    }
    t.setEncoding("utf8");
    let h = "";
    t.on("error", o), t.on("data", (g) => h += g), t.on("end", () => {
      try {
        if (t.statusCode != null && t.statusCode >= 400) {
          const g = En(t, "content-type"), y = g != null && (Array.isArray(g) ? g.find((E) => E.includes("json")) != null : g.includes("json"));
          o(xo(t, `method: ${n.method || "GET"} url: ${n.protocol || "https:"}//${n.hostname}${n.port ? `:${n.port}` : ""}${n.path}

          Data:
          ${y ? cn(JSON.parse(h)) : h}
          `));
        } else
          i(h.length === 0 ? null : h);
      } catch (g) {
        o(g);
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
      ls(t, a), Zr(a), this.doDownload(a, {
        destination: null,
        options: n,
        onCancel: o,
        callback: (c) => {
          c == null ? r(Buffer.concat(s)) : i(c);
        },
        responseHandler: (c, p) => {
          let l = 0;
          c.on("data", (f) => {
            if (l += f.length, l > 524288e3) {
              p(new Error("Maximum allowed size is 500 MB"));
              return;
            }
            s.push(f);
          }), c.on("end", () => {
            p(null);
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
      const s = En(o, "location");
      if (s != null) {
        r < this.maxRedirects ? this.doDownload(ln.prepareRedirectUrlOptions(s, t), n, r++) : n.callback(this.createMaxRedirectError());
        return;
      }
      n.responseHandler == null ? xm(n, o) : n.responseHandler(o, n.callback);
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
    const r = tu(t, { ...n }), i = r.headers;
    if (i == null)
      return r;
    const o = ln.reconstructOriginalUrl(n), s = eu(t, n);
    if (ln.isCrossOriginRedirect(o, s)) {
      _t.enabled && _t(`Cross-origin redirect (${o.host} → ${s.host}): stripping sensitive headers`);
      for (const a of Object.keys(i))
        Qc.has(ss(a)) && delete i[a];
    }
    return r;
  }
  static reconstructOriginalUrl(t) {
    const n = t.protocol || "https:";
    if (!t.hostname)
      throw new Error("Missing hostname in request options");
    const r = t.hostname, i = t.port ? `:${t.port}` : "", o = t.path || "/";
    return new Fo.URL(`${n}//${r}${i}${o}`);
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
        if (r < n && (i instanceof as && i.isServerError() || i.code === "EPIPE")) {
          await new Promise((o) => setTimeout(o, 1e3 * (r + 1)));
          continue;
        }
        throw i;
      }
  }
}
pe.HttpExecutor = ln;
function eu(e, t) {
  try {
    return new Fo.URL(e);
  } catch {
    const n = t.hostname, r = t.protocol || "https:", i = t.port ? `:${t.port}` : "", o = `${r}//${n}${i}`;
    return new Fo.URL(e, o);
  }
}
function tu(e, t) {
  const n = Zr(t), r = eu(e, t);
  return ls(r, n), n;
}
function ls(e, t) {
  t.protocol = e.protocol, t.hostname = e.hostname, e.port ? t.port = e.port : t.port && delete t.port, t.path = e.pathname + e.search;
}
class Lo extends Cm.Transform {
  // noinspection JSUnusedGlobalSymbols
  get actual() {
    return this._actual;
  }
  constructor(t, n = "sha512", r = "base64") {
    super(), this.expected = t, this.algorithm = n, this.encoding = r, this._actual = null, this.isValidateOnEnd = !0, this.digester = (0, Jc.createHash)(n);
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
      throw (0, $a.newError)("Not finished yet", "ERR_STREAM_NOT_FINISHED");
    if (this._actual !== this.expected)
      throw (0, $a.newError)(`${this.algorithm} checksum mismatch, expected ${this.expected}, got ${this._actual}`, "ERR_CHECKSUM_MISMATCH");
    return null;
  }
}
pe.DigestTransform = Lo;
function Fm(e, t, n) {
  return e != null && t != null && e !== t ? (n(new Error(`checksum mismatch: expected ${t} but got ${e} (X-Checksum-Sha2 header)`)), !1) : !0;
}
function En(e, t) {
  const n = e.headers[t];
  return n == null ? null : Array.isArray(n) ? n.length === 0 ? null : n[n.length - 1] : n;
}
function xm(e, t) {
  if (!Fm(En(t, "X-Checksum-Sha2"), e.options.sha2, e.callback))
    return;
  const n = [];
  if (e.options.onProgress != null) {
    const s = En(t, "content-length");
    s != null && n.push(new Rm.ProgressCallbackTransform(parseInt(s, 10), e.options.cancellationToken, e.options.onProgress));
  }
  const r = e.options.sha512;
  r != null ? n.push(new Lo(r, "sha512", r.length === 128 && !r.includes("+") && !r.includes("Z") && !r.includes("=") ? "hex" : "base64")) : e.options.sha2 != null && n.push(new Lo(e.options.sha2, "sha256", "hex"));
  const i = (0, bm.createWriteStream)(e.destination);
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
function Zr(e, t, n) {
  n != null && (e.method = n), e.headers = { ...e.headers };
  const r = e.headers;
  return t != null && (r.authorization = t.startsWith("Basic") || t.startsWith("Bearer") ? t : `token ${t}`), r["User-Agent"] == null && (r["User-Agent"] = "electron-builder"), (n == null || n === "GET" || r["Cache-Control"] == null) && (r["Cache-Control"] = "no-cache"), e.protocol == null && process.versions.electron != null && (e.protocol = "https:"), e;
}
function nu(e) {
  const t = ss(e);
  return Zc.some((n) => t.includes(n)) || Om.some((n) => t.endsWith(n));
}
function ru(e) {
  return `${(0, Jc.createHash)("sha256").update(e).digest("hex")} (sha256 hash)`;
}
function cn(e, t) {
  return JSON.stringify(e, (n, r) => nu(n) || t != null && t.has(n) ? typeof r == "string" ? ru(r) : "<stripped sensitive data>" : r, 2);
}
var gi = {};
Object.defineProperty(gi, "__esModule", { value: !0 });
gi.MemoLazy = void 0;
class Lm {
  constructor(t, n) {
    this.selector = t, this.creator = n, this.selected = void 0, this._value = void 0;
  }
  get hasValue() {
    return this._value !== void 0;
  }
  get value() {
    const t = this.selector();
    if (this._value !== void 0 && iu(this.selected, t))
      return this._value;
    this.selected = t;
    const n = this.creator(t);
    return this.value = n, n;
  }
  set value(t) {
    this._value = t;
  }
}
gi.MemoLazy = Lm;
function iu(e, t) {
  if (typeof e == "object" && e !== null && (typeof t == "object" && t !== null)) {
    const i = Object.keys(e), o = Object.keys(t);
    return i.length === o.length && i.every((s) => iu(e[s], t[s]));
  }
  return e === t;
}
var ur = {};
Object.defineProperty(ur, "__esModule", { value: !0 });
ur.githubUrl = Um;
ur.githubTagPrefix = km;
ur.getS3LikeProviderBaseUrl = Mm;
function Um(e, t = "github.com") {
  return `${e.protocol || "https"}://${e.host || t}`;
}
function km(e) {
  var t;
  return e.tagNamePrefix ? e.tagNamePrefix : !((t = e.vPrefixedTagName) !== null && t !== void 0) || t ? "v" : "";
}
function Mm(e) {
  const t = e.provider;
  if (t === "s3")
    return Bm(e);
  if (t === "spaces")
    return jm(e);
  throw new Error(`Not supported provider: ${t}`);
}
function Bm(e) {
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
  return ou(t, e.path);
}
function ou(e, t) {
  return t != null && t.length > 0 && (t.startsWith("/") || (e += "/"), e += t), e;
}
function jm(e) {
  if (e.name == null)
    throw new Error("name is missing");
  if (e.region == null)
    throw new Error("region is missing");
  return ou(`https://${e.name}.${e.region}.digitaloceanspaces.com`, e.path);
}
var cs = {};
Object.defineProperty(cs, "__esModule", { value: !0 });
cs.retry = su;
const Hm = $t;
async function su(e, t) {
  var n;
  const { retries: r, interval: i, backoff: o = 0, attempt: s = 0, shouldRetry: a, cancellationToken: c = new Hm.CancellationToken() } = t;
  try {
    return await e();
  } catch (p) {
    if (await Promise.resolve((n = a == null ? void 0 : a(p)) !== null && n !== void 0 ? n : !0) && r > 0 && !c.cancelled)
      return await new Promise((l) => setTimeout(l, i + o * s)), await su(e, { ...t, retries: r - 1, attempt: s + 1 });
    throw p;
  }
}
var us = {};
Object.defineProperty(us, "__esModule", { value: !0 });
us.parseDn = qm;
function qm(e) {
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
const au = ar, lu = Sn, Gm = "options.name must be either a string or a Buffer", Ra = (0, au.randomBytes)(16);
Ra[0] = Ra[0] | 1;
const zr = {}, X = [];
for (let e = 0; e < 256; e++) {
  const t = (e + 256).toString(16).substr(1);
  zr[t] = e, X[e] = t;
}
class Wt {
  constructor(t) {
    this.ascii = null, this.binary = null;
    const n = Wt.check(t);
    if (!n)
      throw new Error("not a UUID");
    this.version = n.version, n.format === "ascii" ? this.ascii = t : this.binary = t;
  }
  static v5(t, n) {
    return Vm(t, "sha1", 80, n);
  }
  toString() {
    return this.ascii == null && (this.ascii = Wm(this.binary)), this.ascii;
  }
  inspect() {
    return `UUID v${this.version} ${this.toString()}`;
  }
  static check(t, n = 0) {
    if (typeof t == "string")
      return t = t.toLowerCase(), /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-([a-f0-9]{12})$/.test(t) ? t === "00000000-0000-0000-0000-000000000000" ? { version: void 0, variant: "nil", format: "ascii" } : {
        version: (zr[t[14] + t[15]] & 240) >> 4,
        variant: Oa((zr[t[19] + t[20]] & 224) >> 5),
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
        variant: Oa((t[n + 8] & 224) >> 5),
        format: "binary"
      };
    }
    throw (0, lu.newError)("Unknown type of uuid", "ERR_UNKNOWN_UUID_TYPE");
  }
  // read stringified uuid into a Buffer
  static parse(t) {
    const n = Buffer.allocUnsafe(16);
    let r = 0;
    for (let i = 0; i < 16; i++)
      n[i] = zr[t[r++] + t[r++]], (i === 3 || i === 5 || i === 7 || i === 9) && (r += 1);
    return n;
  }
}
wn.UUID = Wt;
Wt.OID = Wt.parse("6ba7b812-9dad-11d1-80b4-00c04fd430c8");
function Oa(e) {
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
var Gn;
(function(e) {
  e[e.ASCII = 0] = "ASCII", e[e.BINARY = 1] = "BINARY", e[e.OBJECT = 2] = "OBJECT";
})(Gn || (Gn = {}));
function Vm(e, t, n, r, i = Gn.ASCII) {
  const o = (0, au.createHash)(t);
  if (typeof e != "string" && !Buffer.isBuffer(e))
    throw (0, lu.newError)(Gm, "ERR_INVALID_UUID_NAME");
  o.update(r), o.update(e);
  const a = o.digest();
  let c;
  switch (i) {
    case Gn.BINARY:
      a[6] = a[6] & 15 | n, a[8] = a[8] & 63 | 128, c = a;
      break;
    case Gn.OBJECT:
      a[6] = a[6] & 15 | n, a[8] = a[8] & 63 | 128, c = new Wt(a);
      break;
    default:
      c = X[a[0]] + X[a[1]] + X[a[2]] + X[a[3]] + "-" + X[a[4]] + X[a[5]] + "-" + X[a[6] & 15 | n] + X[a[7]] + "-" + X[a[8] & 63 | 128] + X[a[9]] + "-" + X[a[10]] + X[a[11]] + X[a[12]] + X[a[13]] + X[a[14]] + X[a[15]];
      break;
  }
  return c;
}
function Wm(e) {
  return X[e[0]] + X[e[1]] + X[e[2]] + X[e[3]] + "-" + X[e[4]] + X[e[5]] + "-" + X[e[6]] + X[e[7]] + "-" + X[e[8]] + X[e[9]] + "-" + X[e[10]] + X[e[11]] + X[e[12]] + X[e[13]] + X[e[14]] + X[e[15]];
}
wn.nil = new Wt("00000000-0000-0000-0000-000000000000");
var fr = {}, cu = {};
(function(e) {
  (function(t) {
    t.parser = function(d, u) {
      return new r(d, u);
    }, t.SAXParser = r, t.SAXStream = f, t.createStream = p, t.MAX_BUFFER_LENGTH = 64 * 1024;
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
      o(S), S.q = S.c = "", S.bufferCheckPosition = t.MAX_BUFFER_LENGTH, S.encoding = null, S.opt = u || {}, S.opt.lowercase = S.opt.lowercase || S.opt.lowercasetags, S.looseCase = S.opt.lowercase ? "toLowerCase" : "toUpperCase", S.opt.maxEntityCount = S.opt.maxEntityCount || 512, S.opt.maxEntityDepth = S.opt.maxEntityDepth || 4, S.entityCount = S.entityDepth = 0, S.tags = [], S.closed = S.closedRoot = S.sawRoot = !1, S.tag = S.error = null, S.strict = !!d, S.noscript = !!(d || S.opt.noscript), S.state = _.BEGIN, S.strictEntities = S.opt.strictEntities, S.ENTITIES = S.strictEntities ? Object.create(t.XML_ENTITIES) : Object.create(t.ENTITIES), S.attribList = [], S.opt.xmlns && (S.ns = Object.create(w)), S.opt.unquotedAttributeValues === void 0 && (S.opt.unquotedAttributeValues = !d), S.trackPosition = S.opt.position !== !1, S.trackPosition && (S.position = S.line = S.column = 0), G(S, "onready");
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
      for (var u = Math.max(t.MAX_BUFFER_LENGTH, 10), S = 0, T = 0, K = n.length; T < K; T++) {
        var oe = d[n[T]].length;
        if (oe > u)
          switch (n[T]) {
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
              M(d, "Max buffer length exceeded: " + n[T]);
          }
        S = Math.max(S, oe);
      }
      var ce = t.MAX_BUFFER_LENGTH - S;
      d.bufferCheckPosition = ce + d.position;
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
        z(this);
      },
      write: In,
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
    function p(d, u) {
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
      }, this._parser.onerror = function(T) {
        S.emit("error", T), S._parser.error = null;
      }, this._decoder = null, this._decoderBuffer = null, c.forEach(function(T) {
        Object.defineProperty(S, "on" + T, {
          get: function() {
            return S._parser["on" + T];
          },
          set: function(K) {
            if (!K)
              return S.removeAllListeners(T), S._parser["on" + T] = K, K;
            S.on(T, K);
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
        var T = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
        T.splice(0, 0, d), S.emit.apply(S, T);
      }), a.prototype.on.call(S, d, u);
    };
    var h = /^\[CDATA\[$/i, g = /^DOCTYPE$/i, y = "http://www.w3.org/XML/1998/namespace", E = "http://www.w3.org/2000/xmlns/", w = { xml: y, xmlns: E }, v = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, b = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, O = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, D = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
    function H(d) {
      return d === " " || d === `
` || d === "\r" || d === "	";
    }
    function W(d) {
      return d === '"' || d === "'";
    }
    function Y(d) {
      return d === ">" || H(d);
    }
    function J(d, u) {
      return d.test(u);
    }
    function U(d, u) {
      return !J(d, u);
    }
    var _ = 0;
    t.STATE = {
      BEGIN: _++,
      // leading byte order mark or whitespace
      BEGIN_WHITESPACE: _++,
      // leading whitespace
      TEXT: _++,
      // general stuff
      TEXT_ENTITY: _++,
      // &amp and such.
      OPEN_WAKA: _++,
      // <
      SGML_DECL: _++,
      // <!BLARG
      SGML_DECL_QUOTED: _++,
      // <!BLARG foo "bar
      DOCTYPE: _++,
      // <!DOCTYPE
      DOCTYPE_QUOTED: _++,
      // <!DOCTYPE "//blah
      DOCTYPE_DTD: _++,
      // <!DOCTYPE "//blah" [ ...
      DOCTYPE_DTD_QUOTED: _++,
      // <!DOCTYPE "//blah" [ "foo
      COMMENT_STARTING: _++,
      // <!-
      COMMENT: _++,
      // <!--
      COMMENT_ENDING: _++,
      // <!-- blah -
      COMMENT_ENDED: _++,
      // <!-- blah --
      CDATA: _++,
      // <![CDATA[ something
      CDATA_ENDING: _++,
      // ]
      CDATA_ENDING_2: _++,
      // ]]
      PROC_INST: _++,
      // <?hi
      PROC_INST_BODY: _++,
      // <?hi there
      PROC_INST_ENDING: _++,
      // <?hi "there" ?
      OPEN_TAG: _++,
      // <strong
      OPEN_TAG_SLASH: _++,
      // <strong /
      ATTRIB: _++,
      // <a
      ATTRIB_NAME: _++,
      // <a foo
      ATTRIB_NAME_SAW_WHITE: _++,
      // <a foo _
      ATTRIB_VALUE: _++,
      // <a foo=
      ATTRIB_VALUE_QUOTED: _++,
      // <a foo="bar
      ATTRIB_VALUE_CLOSED: _++,
      // <a foo="bar"
      ATTRIB_VALUE_UNQUOTED: _++,
      // <a foo=bar
      ATTRIB_VALUE_ENTITY_Q: _++,
      // <foo bar="&quot;"
      ATTRIB_VALUE_ENTITY_U: _++,
      // <foo bar=&quot
      CLOSE_TAG: _++,
      // </a
      CLOSE_TAG_SAW_WHITE: _++,
      // </a   >
      SCRIPT: _++,
      // <script> ...
      SCRIPT_ENDING: _++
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
    for (var j in t.STATE)
      t.STATE[t.STATE[j]] = j;
    _ = t.STATE;
    function G(d, u, S) {
      d[u] && d[u](S);
    }
    function Q(d) {
      var u = d && d.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
      return u ? u[2] : null;
    }
    function I(d) {
      return d ? d.toLowerCase().replace(/[^a-z0-9]/g, "") : null;
    }
    function R(d, u) {
      const S = I(d), T = I(u);
      return !S || !T ? !0 : T === "utf16" ? S === "utf16le" || S === "utf16be" : S === T;
    }
    function N(d, u) {
      if (!(!d.strict || !d.encoding || !u || u.name !== "xml")) {
        var S = Q(u.body);
        S && !R(d.encoding, S) && x(
          d,
          "XML declaration encoding " + S + " does not match detected stream encoding " + d.encoding.toUpperCase()
        );
      }
    }
    function $(d, u, S) {
      d.textNode && F(d), G(d, u, S);
    }
    function F(d) {
      d.textNode = P(d.opt, d.textNode), d.textNode && G(d, "ontext", d.textNode), d.textNode = "";
    }
    function P(d, u) {
      return d.trim && (u = u.trim()), d.normalize && (u = u.replace(/\s+/g, " ")), u;
    }
    function M(d, u) {
      return F(d), d.trackPosition && (u += `
Line: ` + d.line + `
Column: ` + d.column + `
Char: ` + d.c), u = new Error(u), d.error = u, G(d, "onerror", u), d;
    }
    function z(d) {
      return d.sawRoot && !d.closedRoot && x(d, "Unclosed root tag"), d.state !== _.BEGIN && d.state !== _.BEGIN_WHITESPACE && d.state !== _.TEXT && M(d, "Unexpected end"), F(d), d.c = "", d.closed = !0, G(d, "onend"), r.call(d, d.strict, d.opt), d;
    }
    function x(d, u) {
      if (typeof d != "object" || !(d instanceof r))
        throw new Error("bad call to strictFail");
      d.strict && M(d, u);
    }
    function Z(d) {
      d.strict || (d.tagName = d.tagName[d.looseCase]());
      var u = d.tags[d.tags.length - 1] || d, S = d.tag = { name: d.tagName, attributes: {} };
      d.opt.xmlns && (S.ns = u.ns), d.attribList.length = 0, $(d, "onopentagstart", S);
    }
    function de(d, u) {
      var S = d.indexOf(":"), T = S < 0 ? ["", d] : d.split(":"), K = T[0], oe = T[1];
      return u && d === "xmlns" && (K = "xmlns", oe = ""), { prefix: K, local: oe };
    }
    function B(d) {
      if (d.strict || (d.attribName = d.attribName[d.looseCase]()), d.attribList.indexOf(d.attribName) !== -1 || d.tag.attributes.hasOwnProperty(d.attribName)) {
        d.attribName = d.attribValue = "";
        return;
      }
      if (d.opt.xmlns) {
        var u = de(d.attribName, !0), S = u.prefix, T = u.local;
        if (S === "xmlns")
          if (T === "xml" && d.attribValue !== y)
            x(
              d,
              "xml: prefix must be bound to " + y + `
Actual: ` + d.attribValue
            );
          else if (T === "xmlns" && d.attribValue !== E)
            x(
              d,
              "xmlns: prefix must be bound to " + E + `
Actual: ` + d.attribValue
            );
          else {
            var K = d.tag, oe = d.tags[d.tags.length - 1] || d;
            K.ns === oe.ns && (K.ns = Object.create(oe.ns)), K.ns[T] = d.attribValue;
          }
        d.attribList.push([d.attribName, d.attribValue]);
      } else
        d.tag.attributes[d.attribName] = d.attribValue, $(d, "onattribute", {
          name: d.attribName,
          value: d.attribValue
        });
      d.attribName = d.attribValue = "";
    }
    function Ae(d, u) {
      if (d.opt.xmlns) {
        var S = d.tag, T = de(d.tagName);
        S.prefix = T.prefix, S.local = T.local, S.uri = S.ns[T.prefix] || "", S.prefix && !S.uri && (x(
          d,
          "Unbound namespace prefix: " + JSON.stringify(d.tagName)
        ), S.uri = T.prefix);
        var K = d.tags[d.tags.length - 1] || d;
        S.ns && K.ns !== S.ns && Object.keys(S.ns).forEach(function(Zt) {
          $(d, "onopennamespace", {
            prefix: Zt,
            uri: S.ns[Zt]
          });
        });
        for (var oe = 0, ce = d.attribList.length; oe < ce; oe++) {
          var Se = d.attribList[oe], be = Se[0], Ye = Se[1], he = de(be, !0), ze = he.prefix, Li = he.local, wr = ze === "" ? "" : S.ns[ze] || "", pt = {
            name: be,
            value: Ye,
            prefix: ze,
            local: Li,
            uri: wr
          };
          ze && ze !== "xmlns" && !wr && (x(
            d,
            "Unbound namespace prefix: " + JSON.stringify(ze)
          ), pt.uri = ze), d.tag.attributes[be] = pt, $(d, "onattribute", pt);
        }
        d.attribList.length = 0;
      }
      d.tag.isSelfClosing = !!u, d.sawRoot = !0, d.tags.push(d.tag), $(d, "onopentag", d.tag), u || (!d.noscript && d.tagName.toLowerCase() === "script" ? d.state = _.SCRIPT : d.state = _.TEXT, d.tag = null, d.tagName = ""), d.attribName = d.attribValue = "", d.attribList.length = 0;
    }
    function Rn(d) {
      if (!d.tagName) {
        x(d, "Weird empty close tag."), d.textNode += "</>", d.state = _.TEXT;
        return;
      }
      if (d.script) {
        if (d.tagName !== "script") {
          d.script += "</" + d.tagName + ">", d.tagName = "", d.state = _.SCRIPT;
          return;
        }
        $(d, "onscript", d.script), d.script = "";
      }
      var u = d.tags.length, S = d.tagName;
      d.strict || (S = S[d.looseCase]());
      for (var T = S; u--; ) {
        var K = d.tags[u];
        if (K.name !== T)
          x(d, "Unexpected close tag");
        else
          break;
      }
      if (u < 0) {
        x(d, "Unmatched closing tag: " + d.tagName), d.textNode += "</" + d.tagName + ">", d.state = _.TEXT;
        return;
      }
      d.tagName = S;
      for (var oe = d.tags.length; oe-- > u; ) {
        var ce = d.tag = d.tags.pop();
        d.tagName = d.tag.name, $(d, "onclosetag", d.tagName);
        var Se = {};
        for (var be in ce.ns)
          Se[be] = ce.ns[be];
        var Ye = d.tags[d.tags.length - 1] || d;
        d.opt.xmlns && ce.ns !== Ye.ns && Object.keys(ce.ns).forEach(function(he) {
          var ze = ce.ns[he];
          $(d, "onclosenamespace", { prefix: he, uri: ze });
        });
      }
      u === 0 && (d.closedRoot = !0), d.tagName = d.attribValue = d.attribName = "", d.attribList.length = 0, d.state = _.TEXT;
    }
    function We(d) {
      var u = d.entity, S = u.toLowerCase(), T, K = "";
      return d.ENTITIES[u] ? d.ENTITIES[u] : d.ENTITIES[S] ? d.ENTITIES[S] : (u = S, u.charAt(0) === "#" && (u.charAt(1) === "x" ? (u = u.slice(2), T = parseInt(u, 16), K = T.toString(16)) : (u = u.slice(1), T = parseInt(u, 10), K = T.toString(10))), u = u.replace(/^0+/, ""), isNaN(T) || K.toLowerCase() !== u || T < 0 || T > 1114111 || !_r(T) ? (x(d, "Invalid character entity"), "&" + d.entity + ";") : String.fromCodePoint(T));
    }
    function _r(d) {
      return d === 9 || d === 10 || d === 13 || d >= 32 && d <= 55295 || d >= 57344 && d <= 65533 || d >= 65536 && d <= 1114111;
    }
    function On(d, u) {
      u === "<" ? (d.state = _.OPEN_WAKA, d.startTagPosition = d.position) : H(u) || (x(d, "Non-whitespace before first tag."), d.textNode = u, d.state = _.TEXT);
    }
    function Qt(d, u) {
      var S = "";
      return u < d.length && (S = d.charAt(u)), S;
    }
    function In(d) {
      var u = this;
      if (this.error)
        throw this.error;
      if (u.closed)
        return M(
          u,
          "Cannot write after close. Assign an onready handler."
        );
      if (d === null)
        return z(u);
      typeof d == "object" && (d = d.toString());
      for (var S = 0, T = ""; T = Qt(d, S++), u.c = T, !!T; )
        switch (u.trackPosition && (u.position++, T === `
` ? (u.line++, u.column = 0) : u.column++), u.state) {
          case _.BEGIN:
            if (u.state = _.BEGIN_WHITESPACE, T === "\uFEFF")
              continue;
            On(u, T);
            continue;
          case _.BEGIN_WHITESPACE:
            On(u, T);
            continue;
          case _.TEXT:
            if (u.sawRoot && !u.closedRoot) {
              for (var oe = S - 1; T && T !== "<" && T !== "&"; )
                T = Qt(d, S++), T && u.trackPosition && (u.position++, T === `
` ? (u.line++, u.column = 0) : u.column++);
              u.textNode += d.substring(oe, S - 1);
            }
            T === "<" && !(u.sawRoot && u.closedRoot && !u.strict) ? (u.state = _.OPEN_WAKA, u.startTagPosition = u.position) : (!H(T) && (!u.sawRoot || u.closedRoot) && x(u, "Text data outside of root node."), T === "&" ? u.state = _.TEXT_ENTITY : u.textNode += T);
            continue;
          case _.SCRIPT:
            T === "<" ? u.state = _.SCRIPT_ENDING : u.script += T;
            continue;
          case _.SCRIPT_ENDING:
            T === "/" ? u.state = _.CLOSE_TAG : (u.script += "<" + T, u.state = _.SCRIPT);
            continue;
          case _.OPEN_WAKA:
            if (T === "!")
              u.state = _.SGML_DECL, u.sgmlDecl = "";
            else if (!H(T)) if (J(v, T))
              u.state = _.OPEN_TAG, u.tagName = T;
            else if (T === "/")
              u.state = _.CLOSE_TAG, u.tagName = "";
            else if (T === "?")
              u.state = _.PROC_INST, u.procInstName = u.procInstBody = "";
            else {
              if (x(u, "Unencoded <"), u.startTagPosition + 1 < u.position) {
                var K = u.position - u.startTagPosition;
                T = new Array(K).join(" ") + T;
              }
              u.textNode += "<" + T, u.state = _.TEXT;
            }
            continue;
          case _.SGML_DECL:
            if (u.sgmlDecl + T === "--") {
              u.state = _.COMMENT, u.comment = "", u.sgmlDecl = "";
              continue;
            }
            u.doctype && u.doctype !== !0 && u.sgmlDecl ? (u.state = _.DOCTYPE_DTD, u.doctype += "<!" + u.sgmlDecl + T, u.sgmlDecl = "") : h.test(u.sgmlDecl + T) ? ($(u, "onopencdata"), u.state = _.CDATA, u.sgmlDecl = "", u.cdata = "") : g.test(u.sgmlDecl + T) ? (u.state = _.DOCTYPE, (u.doctype || u.sawRoot) && x(
              u,
              "Inappropriately located doctype declaration"
            ), u.doctype = "", u.sgmlDecl = "") : T === ">" ? ($(u, "onsgmldeclaration", u.sgmlDecl), u.sgmlDecl = "", u.state = _.TEXT) : (W(T) && (u.state = _.SGML_DECL_QUOTED), u.sgmlDecl += T);
            continue;
          case _.SGML_DECL_QUOTED:
            T === u.q && (u.state = _.SGML_DECL, u.q = ""), u.sgmlDecl += T;
            continue;
          case _.DOCTYPE:
            T === ">" ? (u.state = _.TEXT, $(u, "ondoctype", u.doctype), u.doctype = !0) : (u.doctype += T, T === "[" ? u.state = _.DOCTYPE_DTD : W(T) && (u.state = _.DOCTYPE_QUOTED, u.q = T));
            continue;
          case _.DOCTYPE_QUOTED:
            u.doctype += T, T === u.q && (u.q = "", u.state = _.DOCTYPE);
            continue;
          case _.DOCTYPE_DTD:
            T === "]" ? (u.doctype += T, u.state = _.DOCTYPE) : T === "<" ? (u.state = _.OPEN_WAKA, u.startTagPosition = u.position) : W(T) ? (u.doctype += T, u.state = _.DOCTYPE_DTD_QUOTED, u.q = T) : u.doctype += T;
            continue;
          case _.DOCTYPE_DTD_QUOTED:
            u.doctype += T, T === u.q && (u.state = _.DOCTYPE_DTD, u.q = "");
            continue;
          case _.COMMENT:
            T === "-" ? u.state = _.COMMENT_ENDING : u.comment += T;
            continue;
          case _.COMMENT_ENDING:
            T === "-" ? (u.state = _.COMMENT_ENDED, u.comment = P(u.opt, u.comment), u.comment && $(u, "oncomment", u.comment), u.comment = "") : (u.comment += "-" + T, u.state = _.COMMENT);
            continue;
          case _.COMMENT_ENDED:
            T !== ">" ? (x(u, "Malformed comment"), u.comment += "--" + T, u.state = _.COMMENT) : u.doctype && u.doctype !== !0 ? u.state = _.DOCTYPE_DTD : u.state = _.TEXT;
            continue;
          case _.CDATA:
            for (var oe = S - 1; T && T !== "]"; )
              T = Qt(d, S++), T && u.trackPosition && (u.position++, T === `
` ? (u.line++, u.column = 0) : u.column++);
            u.cdata += d.substring(oe, S - 1), T === "]" && (u.state = _.CDATA_ENDING);
            continue;
          case _.CDATA_ENDING:
            T === "]" ? u.state = _.CDATA_ENDING_2 : (u.cdata += "]" + T, u.state = _.CDATA);
            continue;
          case _.CDATA_ENDING_2:
            T === ">" ? (u.cdata && $(u, "oncdata", u.cdata), $(u, "onclosecdata"), u.cdata = "", u.state = _.TEXT) : T === "]" ? u.cdata += "]" : (u.cdata += "]]" + T, u.state = _.CDATA);
            continue;
          case _.PROC_INST:
            T === "?" ? u.state = _.PROC_INST_ENDING : H(T) ? u.state = _.PROC_INST_BODY : u.procInstName += T;
            continue;
          case _.PROC_INST_BODY:
            if (!u.procInstBody && H(T))
              continue;
            T === "?" ? u.state = _.PROC_INST_ENDING : u.procInstBody += T;
            continue;
          case _.PROC_INST_ENDING:
            if (T === ">") {
              const Ye = {
                name: u.procInstName,
                body: u.procInstBody
              };
              N(u, Ye), $(u, "onprocessinginstruction", Ye), u.procInstName = u.procInstBody = "", u.state = _.TEXT;
            } else
              u.procInstBody += "?" + T, u.state = _.PROC_INST_BODY;
            continue;
          case _.OPEN_TAG:
            J(b, T) ? u.tagName += T : (Z(u), T === ">" ? Ae(u) : T === "/" ? u.state = _.OPEN_TAG_SLASH : (H(T) || x(u, "Invalid character in tag name"), u.state = _.ATTRIB));
            continue;
          case _.OPEN_TAG_SLASH:
            T === ">" ? (Ae(u, !0), Rn(u)) : (x(
              u,
              "Forward-slash in opening tag not followed by >"
            ), u.state = _.ATTRIB);
            continue;
          case _.ATTRIB:
            if (H(T))
              continue;
            T === ">" ? Ae(u) : T === "/" ? u.state = _.OPEN_TAG_SLASH : J(v, T) ? (u.attribName = T, u.attribValue = "", u.state = _.ATTRIB_NAME) : x(u, "Invalid attribute name");
            continue;
          case _.ATTRIB_NAME:
            T === "=" ? u.state = _.ATTRIB_VALUE : T === ">" ? (x(u, "Attribute without value"), u.attribValue = u.attribName, B(u), Ae(u)) : H(T) ? u.state = _.ATTRIB_NAME_SAW_WHITE : J(b, T) ? u.attribName += T : x(u, "Invalid attribute name");
            continue;
          case _.ATTRIB_NAME_SAW_WHITE:
            if (T === "=")
              u.state = _.ATTRIB_VALUE;
            else {
              if (H(T))
                continue;
              x(u, "Attribute without value"), u.tag.attributes[u.attribName] = "", u.attribValue = "", $(u, "onattribute", {
                name: u.attribName,
                value: ""
              }), u.attribName = "", T === ">" ? Ae(u) : J(v, T) ? (u.attribName = T, u.state = _.ATTRIB_NAME) : (x(u, "Invalid attribute name"), u.state = _.ATTRIB);
            }
            continue;
          case _.ATTRIB_VALUE:
            if (H(T))
              continue;
            W(T) ? (u.q = T, u.state = _.ATTRIB_VALUE_QUOTED) : (u.opt.unquotedAttributeValues || M(u, "Unquoted attribute value"), u.state = _.ATTRIB_VALUE_UNQUOTED, u.attribValue = T);
            continue;
          case _.ATTRIB_VALUE_QUOTED:
            if (T !== u.q) {
              T === "&" ? u.state = _.ATTRIB_VALUE_ENTITY_Q : u.attribValue += T;
              continue;
            }
            B(u), u.q = "", u.state = _.ATTRIB_VALUE_CLOSED;
            continue;
          case _.ATTRIB_VALUE_CLOSED:
            H(T) ? u.state = _.ATTRIB : T === ">" ? Ae(u) : T === "/" ? u.state = _.OPEN_TAG_SLASH : J(v, T) ? (x(u, "No whitespace between attributes"), u.attribName = T, u.attribValue = "", u.state = _.ATTRIB_NAME) : x(u, "Invalid attribute name");
            continue;
          case _.ATTRIB_VALUE_UNQUOTED:
            if (!Y(T)) {
              T === "&" ? u.state = _.ATTRIB_VALUE_ENTITY_U : u.attribValue += T;
              continue;
            }
            B(u), T === ">" ? Ae(u) : u.state = _.ATTRIB;
            continue;
          case _.CLOSE_TAG:
            if (u.tagName)
              T === ">" ? Rn(u) : J(b, T) ? u.tagName += T : u.script ? (u.script += "</" + u.tagName + T, u.tagName = "", u.state = _.SCRIPT) : (H(T) || x(u, "Invalid tagname in closing tag"), u.state = _.CLOSE_TAG_SAW_WHITE);
            else {
              if (H(T))
                continue;
              U(v, T) ? u.script ? (u.script += "</" + T, u.state = _.SCRIPT) : x(u, "Invalid tagname in closing tag.") : u.tagName = T;
            }
            continue;
          case _.CLOSE_TAG_SAW_WHITE:
            if (H(T))
              continue;
            T === ">" ? Rn(u) : x(u, "Invalid characters in closing tag");
            continue;
          case _.TEXT_ENTITY:
          case _.ATTRIB_VALUE_ENTITY_Q:
          case _.ATTRIB_VALUE_ENTITY_U:
            var ce, Se;
            switch (u.state) {
              case _.TEXT_ENTITY:
                ce = _.TEXT, Se = "textNode";
                break;
              case _.ATTRIB_VALUE_ENTITY_Q:
                ce = _.ATTRIB_VALUE_QUOTED, Se = "attribValue";
                break;
              case _.ATTRIB_VALUE_ENTITY_U:
                ce = _.ATTRIB_VALUE_UNQUOTED, Se = "attribValue";
                break;
            }
            if (T === ";") {
              var be = We(u);
              u.opt.unparsedEntities && !Object.values(t.XML_ENTITIES).includes(be) ? ((u.entityCount += 1) > u.opt.maxEntityCount && M(
                u,
                "Parsed entity count exceeds max entity count"
              ), (u.entityDepth += 1) > u.opt.maxEntityDepth && M(
                u,
                "Parsed entity depth exceeds max entity depth"
              ), u.entity = "", u.state = ce, u.write(be), u.entityDepth -= 1) : (u[Se] += be, u.entity = "", u.state = ce);
            } else J(u.entity.length ? D : O, T) ? u.entity += T : (x(u, "Invalid character in entity name"), u[Se] += "&" + u.entity + T, u.entity = "", u.state = ce);
            continue;
          default:
            throw new Error(u, "Unknown state: " + u.state);
        }
      return u.position >= u.bufferCheckPosition && i(u), u;
    }
    /*! http://mths.be/fromcodepoint v0.1.0 by @mathias */
    String.fromCodePoint || function() {
      var d = String.fromCharCode, u = Math.floor, S = function() {
        var T = 16384, K = [], oe, ce, Se = -1, be = arguments.length;
        if (!be)
          return "";
        for (var Ye = ""; ++Se < be; ) {
          var he = Number(arguments[Se]);
          if (!isFinite(he) || // `NaN`, `+Infinity`, or `-Infinity`
          he < 0 || // not a valid Unicode code point
          he > 1114111 || // not a valid Unicode code point
          u(he) !== he)
            throw RangeError("Invalid code point: " + he);
          he <= 65535 ? K.push(he) : (he -= 65536, oe = (he >> 10) + 55296, ce = he % 1024 + 56320, K.push(oe, ce)), (Se + 1 === be || K.length > T) && (Ye += d.apply(null, K), K.length = 0);
        }
        return Ye;
      };
      Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
        value: S,
        configurable: !0,
        writable: !0
      }) : String.fromCodePoint = S;
    }();
  })(e);
})(cu);
Object.defineProperty(fr, "__esModule", { value: !0 });
fr.XElement = void 0;
fr.parseXml = Km;
const Ym = cu, Nr = Sn;
class uu {
  constructor(t) {
    if (this.name = t, this.value = "", this.attributes = null, this.isCData = !1, this.elements = null, !t)
      throw (0, Nr.newError)("Element name cannot be empty", "ERR_XML_ELEMENT_NAME_EMPTY");
    if (!Xm(t))
      throw (0, Nr.newError)(`Invalid element name: ${t}`, "ERR_XML_ELEMENT_INVALID_NAME");
  }
  attribute(t) {
    const n = this.attributes === null ? null : this.attributes[t];
    if (n == null)
      throw (0, Nr.newError)(`No attribute "${t}"`, "ERR_XML_MISSED_ATTRIBUTE");
    return n;
  }
  removeAttribute(t) {
    this.attributes !== null && delete this.attributes[t];
  }
  element(t, n = !1, r = null) {
    const i = this.elementOrNull(t, n);
    if (i === null)
      throw (0, Nr.newError)(r || `No element "${t}"`, "ERR_XML_MISSED_ELEMENT");
    return i;
  }
  elementOrNull(t, n = !1) {
    if (this.elements === null)
      return null;
    for (const r of this.elements)
      if (Ia(r, t, n))
        return r;
    return null;
  }
  getElements(t, n = !1) {
    return this.elements === null ? [] : this.elements.filter((r) => Ia(r, t, n));
  }
  elementValueOrEmpty(t, n = !1) {
    const r = this.elementOrNull(t, n);
    return r === null ? "" : r.value;
  }
}
fr.XElement = uu;
const zm = new RegExp(/^[A-Za-z_][:A-Za-z0-9_-]*$/i);
function Xm(e) {
  return zm.test(e);
}
function Ia(e, t, n) {
  const r = e.name;
  return r === t || n === !0 && r.length === t.length && r.toLowerCase() === t.toLowerCase();
}
function Km(e) {
  let t = null;
  const n = Ym.parser(!0, {}), r = [];
  return n.onopentag = (i) => {
    const o = new uu(i.name);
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
var Kt = {};
Object.defineProperty(Kt, "__esModule", { value: !0 });
Kt.mapToObject = fu;
Kt.isValidKey = Ei;
Kt.asArray = Jm;
Kt.deepAssign = Zm;
Kt.objectToArgs = ng;
function fu(e) {
  const t = {};
  for (const [n, r] of e)
    Ei(n) && (r instanceof Map ? t[n] = fu(r) : t[n] = r);
  return t;
}
function Ei(e) {
  return ["__proto__", "prototype", "constructor"].includes(e) ? !1 : ["string", "number", "symbol", "boolean"].includes(typeof e) || e === null;
}
function Jm(e) {
  return e == null ? [] : Array.isArray(e) ? e : [e];
}
function Da(e) {
  if (Array.isArray(e))
    return !1;
  const t = typeof e;
  return t === "object" || t === "function";
}
function Qm(e, t, n) {
  const r = t[n];
  if (r === void 0)
    return;
  const i = e[n];
  i == null || r == null || !Da(i) || !Da(r) ? Array.isArray(i) && Array.isArray(r) ? e[n] = Array.from(new Set(i.concat(r))) : e[n] = r : e[n] = du(i, r);
}
function du(e, t) {
  if (e !== t)
    for (const n of Object.getOwnPropertyNames(t))
      Ei(n) && Qm(e, t, n);
  return e;
}
function Zm(e, ...t) {
  for (const n of t)
    n != null && du(e, n);
  return e;
}
const eg = /^[a-zA-Z][a-zA-Z0-9-]*$/, tg = /[\0\r\n]/;
function ng(e) {
  const t = Object.entries(e).reduce((n, [r, i]) => {
    if (!Ei(r) || i == null)
      return n;
    if (!eg.test(r))
      throw new Error(`objectToArgs: unsafe flag name rejected: ${JSON.stringify(r)}`);
    if (tg.test(i))
      throw new Error(`objectToArgs: value for --${r} contains a null byte or newline`);
    return n.concat([`--${r}`, i]);
  }, []);
  return Object.freeze(t);
}
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.CURRENT_APP_PACKAGE_FILE_NAME = e.CURRENT_APP_INSTALLER_FILE_NAME = e.objectToArgs = e.deepAssign = e.asArray = e.mapToObject = e.isValidKey = e.XElement = e.parseXml = e.UUID = e.parseDn = e.retry = e.githubTagPrefix = e.githubUrl = e.getS3LikeProviderBaseUrl = e.ProgressCallbackTransform = e.MemoLazy = e.safeStringifyJson = e.safeGetHeader = e.parseJson = e.isSensitiveFieldName = e.HttpExecutor = e.hashSensitiveValue = e.HttpError = e.DigestTransform = e.createHttpError = e.configureRequestUrl = e.configureRequestOptionsFromUrl = e.configureRequestOptions = e.newError = e.CancellationToken = e.CancellationError = void 0;
  var t = $t;
  Object.defineProperty(e, "CancellationError", { enumerable: !0, get: function() {
    return t.CancellationError;
  } }), Object.defineProperty(e, "CancellationToken", { enumerable: !0, get: function() {
    return t.CancellationToken;
  } });
  var n = Sn;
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
  var i = gi;
  Object.defineProperty(e, "MemoLazy", { enumerable: !0, get: function() {
    return i.MemoLazy;
  } });
  var o = cr;
  Object.defineProperty(e, "ProgressCallbackTransform", { enumerable: !0, get: function() {
    return o.ProgressCallbackTransform;
  } });
  var s = ur;
  Object.defineProperty(e, "getS3LikeProviderBaseUrl", { enumerable: !0, get: function() {
    return s.getS3LikeProviderBaseUrl;
  } }), Object.defineProperty(e, "githubUrl", { enumerable: !0, get: function() {
    return s.githubUrl;
  } }), Object.defineProperty(e, "githubTagPrefix", { enumerable: !0, get: function() {
    return s.githubTagPrefix;
  } });
  var a = cs;
  Object.defineProperty(e, "retry", { enumerable: !0, get: function() {
    return a.retry;
  } });
  var c = us;
  Object.defineProperty(e, "parseDn", { enumerable: !0, get: function() {
    return c.parseDn;
  } });
  var p = wn;
  Object.defineProperty(e, "UUID", { enumerable: !0, get: function() {
    return p.UUID;
  } });
  var l = fr;
  Object.defineProperty(e, "parseXml", { enumerable: !0, get: function() {
    return l.parseXml;
  } }), Object.defineProperty(e, "XElement", { enumerable: !0, get: function() {
    return l.XElement;
  } });
  var f = Kt;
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
var Te = {}, fs = {}, Ze = {};
function hu(e) {
  return typeof e > "u" || e === null;
}
function rg(e) {
  return typeof e == "object" && e !== null;
}
function ig(e) {
  return Array.isArray(e) ? e : hu(e) ? [] : [e];
}
function og(e, t) {
  if (t) {
    const n = Object.keys(t);
    for (let r = 0, i = n.length; r < i; r += 1) {
      const o = n[r];
      e[o] = t[o];
    }
  }
  return e;
}
function sg(e, t) {
  let n = "";
  for (let r = 0; r < t; r += 1)
    n += e;
  return n;
}
function ag(e) {
  return e === 0 && Number.NEGATIVE_INFINITY === 1 / e;
}
Ze.isNothing = hu;
Ze.isObject = rg;
Ze.toArray = ig;
Ze.repeat = sg;
Ze.isNegativeZero = ag;
Ze.extend = og;
function pu(e, t) {
  let n = "";
  const r = e.reason || "(unknown reason)";
  return e.mark ? (e.mark.name && (n += 'in "' + e.mark.name + '" '), n += "(" + (e.mark.line + 1) + ":" + (e.mark.column + 1) + ")", !t && e.mark.snippet && (n += `

` + e.mark.snippet), r + " " + n) : r;
}
function Kn(e, t) {
  Error.call(this), this.name = "YAMLException", this.reason = e, this.mark = t, this.message = pu(this, !1), Error.captureStackTrace ? Error.captureStackTrace(this, this.constructor) : this.stack = new Error().stack || "";
}
Kn.prototype = Object.create(Error.prototype);
Kn.prototype.constructor = Kn;
Kn.prototype.toString = function(t) {
  return this.name + ": " + pu(this, t);
};
var dr = Kn;
const Mn = Ze;
function Ji(e, t, n, r, i) {
  let o = "", s = "";
  const a = Math.floor(i / 2) - 1;
  return r - t > a && (o = " ... ", t = r - a + o.length), n - r > a && (s = " ...", n = r + a - s.length), {
    str: o + e.slice(t, n).replace(/\t/g, "→") + s,
    pos: r - t + o.length
    // relative position
  };
}
function Qi(e, t) {
  return Mn.repeat(" ", t - e.length) + e;
}
function lg(e, t) {
  if (t = Object.create(t || null), !e.buffer) return null;
  t.maxLength || (t.maxLength = 79), typeof t.indent != "number" && (t.indent = 1), typeof t.linesBefore != "number" && (t.linesBefore = 3), typeof t.linesAfter != "number" && (t.linesAfter = 2);
  const n = /\r?\n|\r|\0/g, r = [0], i = [];
  let o, s = -1;
  for (; o = n.exec(e.buffer); )
    i.push(o.index), r.push(o.index + o[0].length), e.position <= o.index && s < 0 && (s = r.length - 2);
  s < 0 && (s = r.length - 1);
  let a = "";
  const c = Math.min(e.line + t.linesAfter, i.length).toString().length, p = t.maxLength - (t.indent + c + 3);
  for (let f = 1; f <= t.linesBefore && !(s - f < 0); f++) {
    const h = Ji(
      e.buffer,
      r[s - f],
      i[s - f],
      e.position - (r[s] - r[s - f]),
      p
    );
    a = Mn.repeat(" ", t.indent) + Qi((e.line - f + 1).toString(), c) + " | " + h.str + `
` + a;
  }
  const l = Ji(e.buffer, r[s], i[s], e.position, p);
  a += Mn.repeat(" ", t.indent) + Qi((e.line + 1).toString(), c) + " | " + l.str + `
`, a += Mn.repeat("-", t.indent + c + 3 + l.pos) + `^
`;
  for (let f = 1; f <= t.linesAfter && !(s + f >= i.length); f++) {
    const h = Ji(
      e.buffer,
      r[s + f],
      i[s + f],
      e.position - (r[s] - r[s + f]),
      p
    );
    a += Mn.repeat(" ", t.indent) + Qi((e.line + f + 1).toString(), c) + " | " + h.str + `
`;
  }
  return a.replace(/\n$/, "");
}
var cg = lg;
const Pa = dr, ug = [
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
], fg = [
  "scalar",
  "sequence",
  "mapping"
];
function dg(e) {
  const t = {};
  return e !== null && Object.keys(e).forEach(function(n) {
    e[n].forEach(function(r) {
      t[String(r)] = n;
    });
  }), t;
}
function hg(e, t) {
  if (t = t || {}, Object.keys(t).forEach(function(n) {
    if (ug.indexOf(n) === -1)
      throw new Pa('Unknown option "' + n + '" is met in definition of "' + e + '" YAML type.');
  }), this.options = t, this.tag = e, this.kind = t.kind || null, this.resolve = t.resolve || function() {
    return !0;
  }, this.construct = t.construct || function(n) {
    return n;
  }, this.instanceOf = t.instanceOf || null, this.predicate = t.predicate || null, this.represent = t.represent || null, this.representName = t.representName || null, this.defaultStyle = t.defaultStyle || null, this.multi = t.multi || !1, this.styleAliases = dg(t.styleAliases || null), fg.indexOf(this.kind) === -1)
    throw new Pa('Unknown kind "' + this.kind + '" is specified for "' + e + '" YAML type.');
}
var xe = hg;
const xn = dr, Zi = xe;
function Na(e, t) {
  const n = [];
  return e[t].forEach(function(r) {
    let i = n.length;
    n.forEach(function(o, s) {
      o.tag === r.tag && o.kind === r.kind && o.multi === r.multi && (i = s);
    }), n[i] = r;
  }), n;
}
function pg() {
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
function Uo(e) {
  return this.extend(e);
}
Uo.prototype.extend = function(t) {
  let n = [], r = [];
  if (t instanceof Zi)
    r.push(t);
  else if (Array.isArray(t))
    r = r.concat(t);
  else if (t && (Array.isArray(t.implicit) || Array.isArray(t.explicit)))
    t.implicit && (n = n.concat(t.implicit)), t.explicit && (r = r.concat(t.explicit));
  else
    throw new xn("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
  n.forEach(function(o) {
    if (!(o instanceof Zi))
      throw new xn("Specified list of YAML types (or a single Type object) contains a non-Type object.");
    if (o.loadKind && o.loadKind !== "scalar")
      throw new xn("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
    if (o.multi)
      throw new xn("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
  }), r.forEach(function(o) {
    if (!(o instanceof Zi))
      throw new xn("Specified list of YAML types (or a single Type object) contains a non-Type object.");
  });
  const i = Object.create(Uo.prototype);
  return i.implicit = (this.implicit || []).concat(n), i.explicit = (this.explicit || []).concat(r), i.compiledImplicit = Na(i, "implicit"), i.compiledExplicit = Na(i, "explicit"), i.compiledTypeMap = pg(i.compiledImplicit, i.compiledExplicit), i;
};
var mu = Uo;
const mg = xe;
var gu = new mg("tag:yaml.org,2002:str", {
  kind: "scalar",
  construct: function(e) {
    return e !== null ? e : "";
  }
});
const gg = xe;
var Eu = new gg("tag:yaml.org,2002:seq", {
  kind: "sequence",
  construct: function(e) {
    return e !== null ? e : [];
  }
});
const Eg = xe;
var yu = new Eg("tag:yaml.org,2002:map", {
  kind: "mapping",
  construct: function(e) {
    return e !== null ? e : {};
  }
});
const yg = mu;
var _u = new yg({
  explicit: [
    gu,
    Eu,
    yu
  ]
});
const _g = xe;
function wg(e) {
  if (e === null) return !0;
  const t = e.length;
  return t === 1 && e === "~" || t === 4 && (e === "null" || e === "Null" || e === "NULL");
}
function vg() {
  return null;
}
function Tg(e) {
  return e === null;
}
var wu = new _g("tag:yaml.org,2002:null", {
  kind: "scalar",
  resolve: wg,
  construct: vg,
  predicate: Tg,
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
const Ag = xe;
function Sg(e) {
  if (e === null) return !1;
  const t = e.length;
  return t === 4 && (e === "true" || e === "True" || e === "TRUE") || t === 5 && (e === "false" || e === "False" || e === "FALSE");
}
function bg(e) {
  return e === "true" || e === "True" || e === "TRUE";
}
function Cg(e) {
  return Object.prototype.toString.call(e) === "[object Boolean]";
}
var vu = new Ag("tag:yaml.org,2002:bool", {
  kind: "scalar",
  resolve: Sg,
  construct: bg,
  predicate: Cg,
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
const $g = Ze, Rg = xe;
function Og(e) {
  return e >= 48 && e <= 57 || e >= 65 && e <= 70 || e >= 97 && e <= 102;
}
function Ig(e) {
  return e >= 48 && e <= 55;
}
function Dg(e) {
  return e >= 48 && e <= 57;
}
function Pg(e) {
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
      return r && isFinite(Bn(e));
    }
    if (i === "x") {
      for (n++; n < t; n++) {
        if (!Og(e.charCodeAt(n))) return !1;
        r = !0;
      }
      return r && isFinite(Bn(e));
    }
    if (i === "o") {
      for (n++; n < t; n++) {
        if (!Ig(e.charCodeAt(n))) return !1;
        r = !0;
      }
      return r && isFinite(Bn(e));
    }
  }
  for (; n < t; n++) {
    if (!Dg(e.charCodeAt(n)))
      return !1;
    r = !0;
  }
  return r ? isFinite(Bn(e)) : !1;
}
function Bn(e) {
  let t = e, n = 1, r = t[0];
  if ((r === "-" || r === "+") && (r === "-" && (n = -1), t = t.slice(1), r = t[0]), t === "0") return 0;
  if (r === "0") {
    if (t[1] === "b") return n * parseInt(t.slice(2), 2);
    if (t[1] === "x") return n * parseInt(t.slice(2), 16);
    if (t[1] === "o") return n * parseInt(t.slice(2), 8);
  }
  return n * parseInt(t, 10);
}
function Ng(e) {
  return Bn(e);
}
function Fg(e) {
  return Object.prototype.toString.call(e) === "[object Number]" && e % 1 === 0 && !$g.isNegativeZero(e);
}
var Tu = new Rg("tag:yaml.org,2002:int", {
  kind: "scalar",
  resolve: Pg,
  construct: Ng,
  predicate: Fg,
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
const Au = Ze, xg = xe, Lg = new RegExp(
  // 2.5e4, 2.5 and integers
  "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
), Ug = new RegExp(
  "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
);
function kg(e) {
  return e === null || !Lg.test(e) ? !1 : isFinite(parseFloat(e, 10)) ? !0 : Ug.test(e);
}
function Mg(e) {
  let t = e.toLowerCase();
  const n = t[0] === "-" ? -1 : 1;
  return "+-".indexOf(t[0]) >= 0 && (t = t.slice(1)), t === ".inf" ? n === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY : t === ".nan" ? NaN : n * parseFloat(t, 10);
}
const Bg = /^[-+]?[0-9]+e/;
function jg(e, t) {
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
  else if (Au.isNegativeZero(e))
    return "-0.0";
  const n = e.toString(10);
  return Bg.test(n) ? n.replace("e", ".e") : n;
}
function Hg(e) {
  return Object.prototype.toString.call(e) === "[object Number]" && (e % 1 !== 0 || Au.isNegativeZero(e));
}
var Su = new xg("tag:yaml.org,2002:float", {
  kind: "scalar",
  resolve: kg,
  construct: Mg,
  predicate: Hg,
  represent: jg,
  defaultStyle: "lowercase"
}), bu = _u.extend({
  implicit: [
    wu,
    vu,
    Tu,
    Su
  ]
}), Cu = bu;
const qg = xe, $u = new RegExp(
  "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
), Ru = new RegExp(
  "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
);
function Gg(e) {
  return e === null ? !1 : $u.exec(e) !== null || Ru.exec(e) !== null;
}
function Vg(e) {
  let t = 0, n = null, r = $u.exec(e);
  if (r === null && (r = Ru.exec(e)), r === null) throw new Error("Date resolve error");
  const i = +r[1], o = +r[2] - 1, s = +r[3];
  if (!r[4])
    return new Date(Date.UTC(i, o, s));
  const a = +r[4], c = +r[5], p = +r[6];
  if (r[7]) {
    for (t = r[7].slice(0, 3); t.length < 3; )
      t += "0";
    t = +t;
  }
  if (r[9]) {
    const f = +r[10], h = +(r[11] || 0);
    n = (f * 60 + h) * 6e4, r[9] === "-" && (n = -n);
  }
  const l = new Date(Date.UTC(i, o, s, a, c, p, t));
  return n && l.setTime(l.getTime() - n), l;
}
function Wg(e) {
  return e.toISOString();
}
var Ou = new qg("tag:yaml.org,2002:timestamp", {
  kind: "scalar",
  resolve: Gg,
  construct: Vg,
  instanceOf: Date,
  represent: Wg
});
const Yg = xe;
function zg(e) {
  return e === "<<" || e === null;
}
var Iu = new Yg("tag:yaml.org,2002:merge", {
  kind: "scalar",
  resolve: zg
});
const Xg = xe, ds = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=
\r`;
function Kg(e) {
  if (e === null) return !1;
  let t = 0;
  const n = e.length, r = ds;
  for (let i = 0; i < n; i++) {
    const o = r.indexOf(e.charAt(i));
    if (!(o > 64)) {
      if (o < 0) return !1;
      t += 6;
    }
  }
  return t % 8 === 0;
}
function Jg(e) {
  const t = e.replace(/[\r\n=]/g, ""), n = t.length, r = ds;
  let i = 0;
  const o = [];
  for (let a = 0; a < n; a++)
    a % 4 === 0 && a && (o.push(i >> 16 & 255), o.push(i >> 8 & 255), o.push(i & 255)), i = i << 6 | r.indexOf(t.charAt(a));
  const s = n % 4 * 6;
  return s === 0 ? (o.push(i >> 16 & 255), o.push(i >> 8 & 255), o.push(i & 255)) : s === 18 ? (o.push(i >> 10 & 255), o.push(i >> 2 & 255)) : s === 12 && o.push(i >> 4 & 255), new Uint8Array(o);
}
function Qg(e) {
  let t = "", n = 0;
  const r = e.length, i = ds;
  for (let s = 0; s < r; s++)
    s % 3 === 0 && s && (t += i[n >> 18 & 63], t += i[n >> 12 & 63], t += i[n >> 6 & 63], t += i[n & 63]), n = (n << 8) + e[s];
  const o = r % 3;
  return o === 0 ? (t += i[n >> 18 & 63], t += i[n >> 12 & 63], t += i[n >> 6 & 63], t += i[n & 63]) : o === 2 ? (t += i[n >> 10 & 63], t += i[n >> 4 & 63], t += i[n << 2 & 63], t += i[64]) : o === 1 && (t += i[n >> 2 & 63], t += i[n << 4 & 63], t += i[64], t += i[64]), t;
}
function Zg(e) {
  return Object.prototype.toString.call(e) === "[object Uint8Array]";
}
var Du = new Xg("tag:yaml.org,2002:binary", {
  kind: "scalar",
  resolve: Kg,
  construct: Jg,
  predicate: Zg,
  represent: Qg
});
const e0 = xe, Fa = Object.prototype.hasOwnProperty, t0 = Object.prototype.toString;
function n0(e) {
  if (e === null) return !0;
  const t = {}, n = e;
  for (let r = 0, i = n.length; r < i; r += 1) {
    const o = n[r];
    let s = !1;
    if (t0.call(o) !== "[object Object]") return !1;
    let a;
    for (a in o)
      if (Fa.call(o, a))
        if (!s) s = !0;
        else return !1;
    if (!s || Fa.call(t, a)) return !1;
    Object.defineProperty(t, a, { value: !0 });
  }
  return !0;
}
function r0(e) {
  return e !== null ? e : [];
}
var Pu = new e0("tag:yaml.org,2002:omap", {
  kind: "sequence",
  resolve: n0,
  construct: r0
});
const i0 = xe, o0 = Object.prototype.toString;
function s0(e) {
  if (e === null) return !0;
  const t = e, n = new Array(t.length);
  for (let r = 0, i = t.length; r < i; r += 1) {
    const o = t[r];
    if (o0.call(o) !== "[object Object]") return !1;
    const s = Object.keys(o);
    if (s.length !== 1) return !1;
    n[r] = [s[0], o[s[0]]];
  }
  return !0;
}
function a0(e) {
  if (e === null) return [];
  const t = e, n = new Array(t.length);
  for (let r = 0, i = t.length; r < i; r += 1) {
    const o = t[r], s = Object.keys(o);
    n[r] = [s[0], o[s[0]]];
  }
  return n;
}
var Nu = new i0("tag:yaml.org,2002:pairs", {
  kind: "sequence",
  resolve: s0,
  construct: a0
});
const l0 = xe, c0 = Object.prototype.hasOwnProperty;
function u0(e) {
  if (e === null) return !0;
  const t = e;
  for (const n in t)
    if (c0.call(t, n) && t[n] !== null)
      return !1;
  return !0;
}
function f0(e) {
  return e !== null ? e : {};
}
var Fu = new l0("tag:yaml.org,2002:set", {
  kind: "mapping",
  resolve: u0,
  construct: f0
}), hs = Cu.extend({
  implicit: [
    Ou,
    Iu
  ],
  explicit: [
    Du,
    Pu,
    Nu,
    Fu
  ]
});
const jt = Ze, xu = dr, d0 = cg, h0 = hs, Qe = Object.prototype.hasOwnProperty, ei = 1, Lu = 2, Uu = 3, ti = 4, eo = 1, p0 = 2, xa = 3, m0 = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/, g0 = /[\x85\u2028\u2029]/, E0 = /[,\[\]{}]/, ku = /^(?:!|!!|![0-9A-Za-z-]+!)$/, Mu = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
function La(e) {
  return Object.prototype.toString.call(e);
}
function at(e) {
  return e === 10 || e === 13;
}
function dt(e) {
  return e === 9 || e === 32;
}
function Me(e) {
  return e === 9 || e === 32 || e === 10 || e === 13;
}
function un(e) {
  return e === 44 || e === 91 || e === 93 || e === 123 || e === 125;
}
function y0(e) {
  if (e >= 48 && e <= 57)
    return e - 48;
  const t = e | 32;
  return t >= 97 && t <= 102 ? t - 97 + 10 : -1;
}
function _0(e) {
  return e === 120 ? 2 : e === 117 ? 4 : e === 85 ? 8 : 0;
}
function w0(e) {
  return e >= 48 && e <= 57 ? e - 48 : -1;
}
function Ua(e) {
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
function v0(e) {
  return e <= 65535 ? String.fromCharCode(e) : String.fromCharCode(
    (e - 65536 >> 10) + 55296,
    (e - 65536 & 1023) + 56320
  );
}
function Bu(e, t, n) {
  t === "__proto__" ? Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !0,
    writable: !0,
    value: n
  }) : e[t] = n;
}
const ju = new Array(256), Hu = new Array(256);
for (let e = 0; e < 256; e++)
  ju[e] = Ua(e) ? 1 : 0, Hu[e] = Ua(e);
function T0(e, t) {
  this.input = e, this.filename = t.filename || null, this.schema = t.schema || h0, this.onWarning = t.onWarning || null, this.legacy = t.legacy || !1, this.json = t.json || !1, this.listener = t.listener || null, this.maxDepth = typeof t.maxDepth == "number" ? t.maxDepth : 100, this.maxTotalMergeKeys = typeof t.maxTotalMergeKeys == "number" ? t.maxTotalMergeKeys : 1e4, this.implicitTypes = this.schema.compiledImplicit, this.typeMap = this.schema.compiledTypeMap, this.length = e.length, this.position = 0, this.line = 0, this.lineStart = 0, this.lineIndent = 0, this.depth = 0, this.totalMergeKeys = 0, this.firstTabInLine = -1, this.documents = [], this.anchorMapTransactions = [];
}
function qu(e, t) {
  const n = {
    name: e.filename,
    buffer: e.input.slice(0, -1),
    // omit trailing \0
    position: e.position,
    line: e.line,
    column: e.position - e.lineStart
  };
  return n.snippet = d0(n), new xu(t, n);
}
function k(e, t) {
  throw qu(e, t);
}
function ni(e, t) {
  e.onWarning && e.onWarning.call(null, qu(e, t));
}
function Ht(e, t, n) {
  const r = e.anchorMapTransactions;
  if (r.length !== 0) {
    const i = r[r.length - 1];
    Qe.call(i, t) || (i[t] = {
      existed: Qe.call(e.anchorMap, t),
      value: e.anchorMap[t]
    });
  }
  e.anchorMap[t] = n;
}
function A0(e) {
  e.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
}
function S0(e) {
  const t = e.anchorMapTransactions.pop(), n = e.anchorMapTransactions;
  if (n.length === 0) return;
  const r = n[n.length - 1], i = Object.keys(t);
  for (let o = 0, s = i.length; o < s; o += 1) {
    const a = i[o];
    Qe.call(r, a) || (r[a] = t[a]);
  }
}
function b0(e) {
  const t = e.anchorMapTransactions.pop(), n = Object.keys(t);
  for (let r = n.length - 1; r >= 0; r -= 1) {
    const i = t[n[r]];
    i.existed ? e.anchorMap[n[r]] = i.value : delete e.anchorMap[n[r]];
  }
}
function Gu(e) {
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
function ka(e, t) {
  e.position = t.position, e.line = t.line, e.lineStart = t.lineStart, e.lineIndent = t.lineIndent, e.firstTabInLine = t.firstTabInLine, e.tag = t.tag, e.anchor = t.anchor, e.kind = t.kind, e.result = t.result;
}
const Ma = {
  YAML: function(t, n, r) {
    t.version !== null && k(t, "duplication of %YAML directive"), r.length !== 1 && k(t, "YAML directive accepts exactly one argument");
    const i = /^([0-9]+)\.([0-9]+)$/.exec(r[0]);
    i === null && k(t, "ill-formed argument of the YAML directive");
    const o = parseInt(i[1], 10), s = parseInt(i[2], 10);
    o !== 1 && k(t, "unacceptable YAML version of the document"), t.version = r[0], t.checkLineBreaks = s < 2, s !== 1 && s !== 2 && ni(t, "unsupported YAML version of the document");
  },
  TAG: function(t, n, r) {
    let i;
    r.length !== 2 && k(t, "TAG directive accepts exactly two arguments");
    const o = r[0];
    i = r[1], ku.test(o) || k(t, "ill-formed tag handle (first argument) of the TAG directive"), Qe.call(t.tagMap, o) && k(t, 'there is a previously declared suffix for "' + o + '" tag handle'), Mu.test(i) || k(t, "ill-formed tag prefix (second argument) of the TAG directive");
    try {
      i = decodeURIComponent(i);
    } catch {
      k(t, "tag prefix is malformed: " + i);
    }
    t.tagMap[o] = i;
  }
};
function bt(e, t, n, r) {
  if (t < n) {
    const i = e.input.slice(t, n);
    if (r)
      for (let o = 0, s = i.length; o < s; o += 1) {
        const a = i.charCodeAt(o);
        a === 9 || a >= 32 && a <= 1114111 || k(e, "expected valid JSON character");
      }
    else m0.test(i) && k(e, "the stream contains non-printable characters");
    e.result += i;
  }
}
function Ba(e) {
  e.totalMergeKeys++, e.maxTotalMergeKeys !== -1 && e.totalMergeKeys > e.maxTotalMergeKeys && k(e, "merge keys exceeded maxTotalMergeKeys (" + e.maxTotalMergeKeys + ")");
}
function ja(e, t, n, r) {
  jt.isObject(n) || k(e, "cannot merge mappings; the provided source object is unacceptable"), Ba(e);
  const i = Object.keys(n);
  for (let o = 0, s = i.length; o < s; o += 1) {
    const a = i[o];
    Ba(e), Qe.call(t, a) || (Bu(t, a, n[a]), r[a] = !0);
  }
}
function fn(e, t, n, r, i, o, s, a, c) {
  if (Array.isArray(i)) {
    i = Array.prototype.slice.call(i);
    for (let p = 0, l = i.length; p < l; p += 1)
      Array.isArray(i[p]) && k(e, "nested arrays are not supported inside keys"), typeof i == "object" && La(i[p]) === "[object Object]" && (i[p] = "[object Object]");
  }
  if (typeof i == "object" && La(i) === "[object Object]" && (i = "[object Object]"), i = String(i), t === null && (t = {}), r === "tag:yaml.org,2002:merge")
    if (Array.isArray(o)) {
      o.length > 100 && k(e, "abnormal merge sequence size");
      for (let p = 0, l = o.length; p < l; p += 1)
        ja(e, t, o[p], n);
    } else
      ja(e, t, o, n);
  else
    !e.json && !Qe.call(n, i) && Qe.call(t, i) && (e.line = s || e.line, e.lineStart = a || e.lineStart, e.position = c || e.position, k(e, "duplicated mapping key")), Bu(t, i, o), delete n[i];
  return t;
}
function ps(e) {
  const t = e.input.charCodeAt(e.position);
  t === 10 ? e.position++ : t === 13 ? (e.position++, e.input.charCodeAt(e.position) === 10 && e.position++) : k(e, "a line break is expected"), e.line += 1, e.lineStart = e.position, e.firstTabInLine = -1;
}
function ue(e, t, n) {
  let r = 0, i = e.input.charCodeAt(e.position);
  for (; i !== 0; ) {
    for (; dt(i); )
      i === 9 && e.firstTabInLine === -1 && (e.firstTabInLine = e.position), i = e.input.charCodeAt(++e.position);
    if (t && i === 35)
      do
        i = e.input.charCodeAt(++e.position);
      while (i !== 10 && i !== 13 && i !== 0);
    if (at(i))
      for (ps(e), i = e.input.charCodeAt(e.position), r++, e.lineIndent = 0; i === 32; )
        e.lineIndent++, i = e.input.charCodeAt(++e.position);
    else
      break;
  }
  return n !== -1 && r !== 0 && e.lineIndent < n && ni(e, "deficient indentation"), r;
}
function yi(e) {
  let t = e.position, n = e.input.charCodeAt(t);
  return !!((n === 45 || n === 46) && n === e.input.charCodeAt(t + 1) && n === e.input.charCodeAt(t + 2) && (t += 3, n = e.input.charCodeAt(t), n === 0 || Me(n)));
}
function ms(e, t) {
  t === 1 ? e.result += " " : t > 1 && (e.result += jt.repeat(`
`, t - 1));
}
function C0(e, t, n) {
  let r, i, o, s, a, c;
  const p = e.kind, l = e.result;
  let f = e.input.charCodeAt(e.position);
  if (Me(f) || un(f) || f === 35 || f === 38 || f === 42 || f === 33 || f === 124 || f === 62 || f === 39 || f === 34 || f === 37 || f === 64 || f === 96)
    return !1;
  if (f === 63 || f === 45) {
    const h = e.input.charCodeAt(e.position + 1);
    if (Me(h) || n && un(h))
      return !1;
  }
  for (e.kind = "scalar", e.result = "", r = i = e.position, o = !1; f !== 0; ) {
    if (f === 58) {
      const h = e.input.charCodeAt(e.position + 1);
      if (Me(h) || n && un(h))
        break;
    } else if (f === 35) {
      const h = e.input.charCodeAt(e.position - 1);
      if (Me(h))
        break;
    } else {
      if (e.position === e.lineStart && yi(e) || n && un(f))
        break;
      if (at(f))
        if (s = e.line, a = e.lineStart, c = e.lineIndent, ue(e, !1, -1), e.lineIndent >= t) {
          o = !0, f = e.input.charCodeAt(e.position);
          continue;
        } else {
          e.position = i, e.line = s, e.lineStart = a, e.lineIndent = c;
          break;
        }
    }
    o && (bt(e, r, i, !1), ms(e, e.line - s), r = i = e.position, o = !1), dt(f) || (i = e.position + 1), f = e.input.charCodeAt(++e.position);
  }
  return bt(e, r, i, !1), e.result ? !0 : (e.kind = p, e.result = l, !1);
}
function $0(e, t) {
  let n, r, i = e.input.charCodeAt(e.position);
  if (i !== 39)
    return !1;
  for (e.kind = "scalar", e.result = "", e.position++, n = r = e.position; (i = e.input.charCodeAt(e.position)) !== 0; )
    if (i === 39)
      if (bt(e, n, e.position, !0), i = e.input.charCodeAt(++e.position), i === 39)
        n = e.position, e.position++, r = e.position;
      else
        return !0;
    else at(i) ? (bt(e, n, r, !0), ms(e, ue(e, !1, t)), n = r = e.position) : e.position === e.lineStart && yi(e) ? k(e, "unexpected end of the document within a single quoted scalar") : (e.position++, dt(i) || (r = e.position));
  k(e, "unexpected end of the stream within a single quoted scalar");
}
function R0(e, t) {
  let n, r, i, o = e.input.charCodeAt(e.position);
  if (o !== 34)
    return !1;
  for (e.kind = "scalar", e.result = "", e.position++, n = r = e.position; (o = e.input.charCodeAt(e.position)) !== 0; ) {
    if (o === 34)
      return bt(e, n, e.position, !0), e.position++, !0;
    if (o === 92) {
      if (bt(e, n, e.position, !0), o = e.input.charCodeAt(++e.position), at(o))
        ue(e, !1, t);
      else if (o < 256 && ju[o])
        e.result += Hu[o], e.position++;
      else if ((i = _0(o)) > 0) {
        let s = i, a = 0;
        for (; s > 0; s--)
          o = e.input.charCodeAt(++e.position), (i = y0(o)) >= 0 ? a = (a << 4) + i : k(e, "expected hexadecimal character");
        e.result += v0(a), e.position++;
      } else
        k(e, "unknown escape sequence");
      n = r = e.position;
    } else at(o) ? (bt(e, n, r, !0), ms(e, ue(e, !1, t)), n = r = e.position) : e.position === e.lineStart && yi(e) ? k(e, "unexpected end of the document within a double quoted scalar") : (e.position++, dt(o) || (r = e.position));
  }
  k(e, "unexpected end of the stream within a double quoted scalar");
}
function O0(e, t) {
  let n = !0, r, i, o;
  const s = e.tag;
  let a;
  const c = e.anchor;
  let p, l, f, h;
  const g = /* @__PURE__ */ Object.create(null);
  let y, E, w, v = e.input.charCodeAt(e.position);
  if (v === 91)
    p = 93, h = !1, a = [];
  else if (v === 123)
    p = 125, h = !0, a = {};
  else
    return !1;
  for (e.anchor !== null && Ht(e, e.anchor, a), v = e.input.charCodeAt(++e.position); v !== 0; ) {
    if (ue(e, !0, t), v = e.input.charCodeAt(e.position), v === p)
      return e.position++, e.tag = s, e.anchor = c, e.kind = h ? "mapping" : "sequence", e.result = a, !0;
    if (n ? v === 44 && k(e, "expected the node content, but found ','") : k(e, "missed comma between flow collection entries"), E = y = w = null, l = f = !1, v === 63) {
      const b = e.input.charCodeAt(e.position + 1);
      Me(b) && (l = f = !0, e.position++, ue(e, !0, t));
    }
    r = e.line, i = e.lineStart, o = e.position, vn(e, t, ei, !1, !0), E = e.tag, y = e.result, ue(e, !0, t), v = e.input.charCodeAt(e.position), (f || e.line === r) && v === 58 && (l = !0, v = e.input.charCodeAt(++e.position), ue(e, !0, t), vn(e, t, ei, !1, !0), w = e.result), h ? fn(e, a, g, E, y, w, r, i, o) : l ? a.push(fn(e, null, g, E, y, w, r, i, o)) : a.push(y), ue(e, !0, t), v = e.input.charCodeAt(e.position), v === 44 ? (n = !0, v = e.input.charCodeAt(++e.position)) : n = !1;
  }
  k(e, "unexpected end of the stream within a flow collection");
}
function I0(e, t) {
  let n, r = eo, i = !1, o = !1, s = t, a = 0, c = !1, p, l = e.input.charCodeAt(e.position);
  if (l === 124)
    n = !1;
  else if (l === 62)
    n = !0;
  else
    return !1;
  for (e.kind = "scalar", e.result = ""; l !== 0; )
    if (l = e.input.charCodeAt(++e.position), l === 43 || l === 45)
      eo === r ? r = l === 43 ? xa : p0 : k(e, "repeat of a chomping mode identifier");
    else if ((p = w0(l)) >= 0)
      p === 0 ? k(e, "bad explicit indentation width of a block scalar; it cannot be less than one") : o ? k(e, "repeat of an indentation width identifier") : (s = t + p - 1, o = !0);
    else
      break;
  if (dt(l)) {
    do
      l = e.input.charCodeAt(++e.position);
    while (dt(l));
    if (l === 35)
      do
        l = e.input.charCodeAt(++e.position);
      while (!at(l) && l !== 0);
  }
  for (; l !== 0; ) {
    for (ps(e), e.lineIndent = 0, l = e.input.charCodeAt(e.position); (!o || e.lineIndent < s) && l === 32; )
      e.lineIndent++, l = e.input.charCodeAt(++e.position);
    if (!o && e.lineIndent > s && (s = e.lineIndent), at(l)) {
      a++;
      continue;
    }
    if (!o && s === 0 && k(e, "missing indentation for block scalar"), e.lineIndent < s) {
      r === xa ? e.result += jt.repeat(`
`, i ? 1 + a : a) : r === eo && i && (e.result += `
`);
      break;
    }
    n ? dt(l) ? (c = !0, e.result += jt.repeat(`
`, i ? 1 + a : a)) : c ? (c = !1, e.result += jt.repeat(`
`, a + 1)) : a === 0 ? i && (e.result += " ") : e.result += jt.repeat(`
`, a) : e.result += jt.repeat(`
`, i ? 1 + a : a), i = !0, o = !0, a = 0;
    const f = e.position;
    for (; !at(l) && l !== 0; )
      l = e.input.charCodeAt(++e.position);
    bt(e, f, e.position, !1);
  }
  return !0;
}
function Ha(e, t) {
  const n = e.tag, r = e.anchor, i = [];
  let o = !1;
  if (e.firstTabInLine !== -1) return !1;
  e.anchor !== null && Ht(e, e.anchor, i);
  let s = e.input.charCodeAt(e.position);
  for (; s !== 0 && (e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, k(e, "tab characters must not be used in indentation")), s === 45); ) {
    const a = e.input.charCodeAt(e.position + 1);
    if (!Me(a))
      break;
    if (o = !0, e.position++, ue(e, !0, -1) && e.lineIndent <= t) {
      i.push(null), s = e.input.charCodeAt(e.position);
      continue;
    }
    const c = e.line;
    if (vn(e, t, Uu, !1, !0), i.push(e.result), ue(e, !0, -1), s = e.input.charCodeAt(e.position), (e.line === c || e.lineIndent > t) && s !== 0)
      k(e, "bad indentation of a sequence entry");
    else if (e.lineIndent < t)
      break;
  }
  return o ? (e.tag = n, e.anchor = r, e.kind = "sequence", e.result = i, !0) : !1;
}
function Vu(e, t, n) {
  let r, i, o, s;
  const a = e.tag, c = e.anchor, p = {}, l = /* @__PURE__ */ Object.create(null);
  let f = null, h = null, g = null, y = !1, E = !1;
  if (e.firstTabInLine !== -1) return !1;
  e.anchor !== null && Ht(e, e.anchor, p);
  let w = e.input.charCodeAt(e.position);
  for (; w !== 0; ) {
    !y && e.firstTabInLine !== -1 && (e.position = e.firstTabInLine, k(e, "tab characters must not be used in indentation"));
    const v = e.input.charCodeAt(e.position + 1), b = e.line;
    if ((w === 63 || w === 58) && Me(v))
      w === 63 ? (y && (fn(e, p, l, f, h, null, i, o, s), f = h = g = null), E = !0, y = !0, r = !0) : y ? (y = !1, r = !0) : k(e, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line"), e.position += 1, w = v;
    else {
      if (i = e.line, o = e.lineStart, s = e.position, !vn(e, n, Lu, !1, !0))
        break;
      if (e.line === b) {
        for (w = e.input.charCodeAt(e.position); dt(w); )
          w = e.input.charCodeAt(++e.position);
        if (w === 58)
          w = e.input.charCodeAt(++e.position), Me(w) || k(e, "a whitespace character is expected after the key-value separator within a block mapping"), y && (fn(e, p, l, f, h, null, i, o, s), f = h = g = null), E = !0, y = !1, r = !1, f = e.tag, h = e.result;
        else if (E)
          k(e, "can not read an implicit mapping pair; a colon is missed");
        else
          return e.tag = a, e.anchor = c, !0;
      } else if (E)
        k(e, "can not read a block mapping entry; a multiline key may not be an implicit key");
      else
        return e.tag = a, e.anchor = c, !0;
    }
    if ((e.line === b || e.lineIndent > t) && (y && (i = e.line, o = e.lineStart, s = e.position), vn(e, t, ti, !0, r) && (y ? h = e.result : g = e.result), y || (fn(e, p, l, f, h, g, i, o, s), f = h = g = null), ue(e, !0, -1), w = e.input.charCodeAt(e.position)), (e.line === b || e.lineIndent > t) && w !== 0)
      k(e, "bad indentation of a mapping entry");
    else if (e.lineIndent < t)
      break;
  }
  return y && fn(e, p, l, f, h, null, i, o, s), E && (e.tag = a, e.anchor = c, e.kind = "mapping", e.result = p), E;
}
function D0(e) {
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
    for (; o !== 0 && !Me(o); )
      o === 33 && (n ? k(e, "tag suffix cannot contain exclamation marks") : (r = e.input.slice(s - 1, e.position + 1), ku.test(r) || k(e, "named tag handle cannot contain such characters"), n = !0, s = e.position + 1)), o = e.input.charCodeAt(++e.position);
    i = e.input.slice(s, e.position), E0.test(i) && k(e, "tag suffix cannot contain flow indicator characters");
  }
  i && !Mu.test(i) && k(e, "tag name cannot contain such characters: " + i);
  try {
    i = decodeURIComponent(i);
  } catch {
    k(e, "tag name is malformed: " + i);
  }
  return t ? e.tag = i : Qe.call(e.tagMap, r) ? e.tag = e.tagMap[r] + i : r === "!" ? e.tag = "!" + i : r === "!!" ? e.tag = "tag:yaml.org,2002:" + i : k(e, 'undeclared tag handle "' + r + '"'), !0;
}
function P0(e) {
  let t = e.input.charCodeAt(e.position);
  if (t !== 38) return !1;
  e.anchor !== null && k(e, "duplication of an anchor property"), t = e.input.charCodeAt(++e.position);
  const n = e.position;
  for (; t !== 0 && !Me(t) && !un(t); )
    t = e.input.charCodeAt(++e.position);
  return e.position === n && k(e, "name of an anchor node must contain at least one character"), e.anchor = e.input.slice(n, e.position), !0;
}
function N0(e) {
  let t = e.input.charCodeAt(e.position);
  if (t !== 42) return !1;
  t = e.input.charCodeAt(++e.position);
  const n = e.position;
  for (; t !== 0 && !Me(t) && !un(t); )
    t = e.input.charCodeAt(++e.position);
  e.position === n && k(e, "name of an alias node must contain at least one character");
  const r = e.input.slice(n, e.position);
  return Qe.call(e.anchorMap, r) || k(e, 'unidentified alias "' + r + '"'), e.result = e.anchorMap[r], ue(e, !0, -1), !0;
}
function F0(e, t, n, r) {
  const i = Gu(e);
  return A0(e), ka(e, t), e.tag = null, e.anchor = null, e.kind = null, e.result = null, Vu(e, n, r) && e.kind === "mapping" ? (S0(e), !0) : (b0(e), ka(e, i), !1);
}
function vn(e, t, n, r, i) {
  let o, s, a = 1, c = !1, p = !1, l = null, f, h, g;
  e.depth >= e.maxDepth && k(e, "nesting exceeded maxDepth (" + e.maxDepth + ")"), e.depth += 1, e.listener !== null && e.listener("open", e), e.tag = null, e.anchor = null, e.kind = null, e.result = null;
  const y = o = s = ti === n || Uu === n;
  if (r && ue(e, !0, -1) && (c = !0, e.lineIndent > t ? a = 1 : e.lineIndent === t ? a = 0 : e.lineIndent < t && (a = -1)), a === 1)
    for (; ; ) {
      const E = e.input.charCodeAt(e.position), w = Gu(e);
      if (c && (E === 33 && e.tag !== null || E === 38 && e.anchor !== null) || !D0(e) && !P0(e))
        break;
      l === null && (l = w), ue(e, !0, -1) ? (c = !0, s = y, e.lineIndent > t ? a = 1 : e.lineIndent === t ? a = 0 : e.lineIndent < t && (a = -1)) : s = !1;
    }
  if (s && (s = c || i), a === 1 || ti === n)
    if (ei === n || Lu === n ? h = t : h = t + 1, g = e.position - e.lineStart, a === 1)
      if (s && (Ha(e, g) || Vu(e, g, h)) || O0(e, h))
        p = !0;
      else {
        const E = e.input.charCodeAt(e.position);
        l !== null && y && !s && E !== 124 && E !== 62 && F0(
          e,
          l,
          l.position - l.lineStart,
          h
        ) || o && I0(e, h) || $0(e, h) || R0(e, h) ? p = !0 : N0(e) ? (p = !0, (e.tag !== null || e.anchor !== null) && k(e, "alias node should not have any properties")) : C0(e, h, ei === n) && (p = !0, e.tag === null && (e.tag = "?")), e.anchor !== null && Ht(e, e.anchor, e.result);
      }
    else a === 0 && (p = s && Ha(e, g));
  if (e.tag === null)
    e.anchor !== null && Ht(e, e.anchor, e.result);
  else if (e.tag === "?") {
    e.result !== null && e.kind !== "scalar" && k(e, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + e.kind + '"');
    for (let E = 0, w = e.implicitTypes.length; E < w; E += 1)
      if (f = e.implicitTypes[E], f.resolve(e.result)) {
        e.result = f.construct(e.result), e.tag = f.tag, e.anchor !== null && Ht(e, e.anchor, e.result);
        break;
      }
  } else if (e.tag !== "!") {
    if (Qe.call(e.typeMap[e.kind || "fallback"], e.tag))
      f = e.typeMap[e.kind || "fallback"][e.tag];
    else {
      f = null;
      const E = e.typeMap.multi[e.kind || "fallback"];
      for (let w = 0, v = E.length; w < v; w += 1)
        if (e.tag.slice(0, E[w].tag.length) === E[w].tag) {
          f = E[w];
          break;
        }
    }
    f || k(e, "unknown tag !<" + e.tag + ">"), e.result !== null && f.kind !== e.kind && k(e, "unacceptable node kind for !<" + e.tag + '> tag; it should be "' + f.kind + '", not "' + e.kind + '"'), f.resolve(e.result, e.tag) ? (e.result = f.construct(e.result, e.tag), e.anchor !== null && Ht(e, e.anchor, e.result)) : k(e, "cannot resolve a node with !<" + e.tag + "> explicit tag");
  }
  return e.listener !== null && e.listener("close", e), e.depth -= 1, e.tag !== null || e.anchor !== null || p;
}
function x0(e) {
  const t = e.position;
  let n = !1, r;
  for (e.version = null, e.checkLineBreaks = e.legacy, e.tagMap = /* @__PURE__ */ Object.create(null), e.anchorMap = /* @__PURE__ */ Object.create(null); (r = e.input.charCodeAt(e.position)) !== 0 && (ue(e, !0, -1), r = e.input.charCodeAt(e.position), !(e.lineIndent > 0 || r !== 37)); ) {
    n = !0, r = e.input.charCodeAt(++e.position);
    let i = e.position;
    for (; r !== 0 && !Me(r); )
      r = e.input.charCodeAt(++e.position);
    const o = e.input.slice(i, e.position), s = [];
    for (o.length < 1 && k(e, "directive name must not be less than one character in length"); r !== 0; ) {
      for (; dt(r); )
        r = e.input.charCodeAt(++e.position);
      if (r === 35) {
        do
          r = e.input.charCodeAt(++e.position);
        while (r !== 0 && !at(r));
        break;
      }
      if (at(r)) break;
      for (i = e.position; r !== 0 && !Me(r); )
        r = e.input.charCodeAt(++e.position);
      s.push(e.input.slice(i, e.position));
    }
    r !== 0 && ps(e), Qe.call(Ma, o) ? Ma[o](e, o, s) : ni(e, 'unknown document directive "' + o + '"');
  }
  if (ue(e, !0, -1), e.lineIndent === 0 && e.input.charCodeAt(e.position) === 45 && e.input.charCodeAt(e.position + 1) === 45 && e.input.charCodeAt(e.position + 2) === 45 ? (e.position += 3, ue(e, !0, -1)) : n && k(e, "directives end mark is expected"), vn(e, e.lineIndent - 1, ti, !1, !0), ue(e, !0, -1), e.checkLineBreaks && g0.test(e.input.slice(t, e.position)) && ni(e, "non-ASCII line breaks are interpreted as content"), e.documents.push(e.result), e.position === e.lineStart && yi(e)) {
    e.input.charCodeAt(e.position) === 46 && (e.position += 3, ue(e, !0, -1));
    return;
  }
  e.position < e.length - 1 && k(e, "end of the stream or a document separator is expected");
}
function Wu(e, t) {
  e = String(e), t = t || {}, e.length !== 0 && (e.charCodeAt(e.length - 1) !== 10 && e.charCodeAt(e.length - 1) !== 13 && (e += `
`), e.charCodeAt(0) === 65279 && (e = e.slice(1)));
  const n = new T0(e, t), r = e.indexOf("\0");
  for (r !== -1 && (n.position = r, k(n, "null byte is not allowed in input")), n.input += "\0"; n.input.charCodeAt(n.position) === 32; )
    n.lineIndent += 1, n.position += 1;
  for (; n.position < n.length - 1; )
    x0(n);
  return n.documents;
}
function L0(e, t, n) {
  t !== null && typeof t == "object" && typeof n > "u" && (n = t, t = null);
  const r = Wu(e, n);
  if (typeof t != "function")
    return r;
  for (let i = 0, o = r.length; i < o; i += 1)
    t(r[i]);
}
function U0(e, t) {
  const n = Wu(e, t);
  if (n.length !== 0) {
    if (n.length === 1)
      return n[0];
    throw new xu("expected a single document in the stream, but found more");
  }
}
fs.loadAll = L0;
fs.load = U0;
var Yu = {};
const _i = Ze, hr = dr, k0 = hs, zu = Object.prototype.toString, Xu = Object.prototype.hasOwnProperty, gs = 65279, M0 = 9, Jn = 10, B0 = 13, j0 = 32, H0 = 33, q0 = 34, ko = 35, G0 = 37, V0 = 38, W0 = 39, Y0 = 42, Ku = 44, z0 = 45, ri = 58, X0 = 61, K0 = 62, J0 = 63, Q0 = 64, Ju = 91, Qu = 93, Z0 = 96, Zu = 123, eE = 124, ef = 125, Re = {};
Re[0] = "\\0";
Re[7] = "\\a";
Re[8] = "\\b";
Re[9] = "\\t";
Re[10] = "\\n";
Re[11] = "\\v";
Re[12] = "\\f";
Re[13] = "\\r";
Re[27] = "\\e";
Re[34] = '\\"';
Re[92] = "\\\\";
Re[133] = "\\N";
Re[160] = "\\_";
Re[8232] = "\\L";
Re[8233] = "\\P";
const tE = [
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
], nE = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
function rE(e, t) {
  if (t === null) return {};
  const n = {}, r = Object.keys(t);
  for (let i = 0, o = r.length; i < o; i += 1) {
    let s = r[i], a = String(t[s]);
    s.slice(0, 2) === "!!" && (s = "tag:yaml.org,2002:" + s.slice(2));
    const c = e.compiledTypeMap.fallback[s];
    c && Xu.call(c.styleAliases, a) && (a = c.styleAliases[a]), n[s] = a;
  }
  return n;
}
function iE(e) {
  let t, n;
  const r = e.toString(16).toUpperCase();
  if (e <= 255)
    t = "x", n = 2;
  else if (e <= 65535)
    t = "u", n = 4;
  else if (e <= 4294967295)
    t = "U", n = 8;
  else
    throw new hr("code point within a string may not be greater than 0xFFFFFFFF");
  return "\\" + t + _i.repeat("0", n - r.length) + r;
}
const oE = 1, Qn = 2;
function sE(e) {
  this.schema = e.schema || k0, this.indent = Math.max(1, e.indent || 2), this.noArrayIndent = e.noArrayIndent || !1, this.skipInvalid = e.skipInvalid || !1, this.flowLevel = _i.isNothing(e.flowLevel) ? -1 : e.flowLevel, this.styleMap = rE(this.schema, e.styles || null), this.sortKeys = e.sortKeys || !1, this.lineWidth = e.lineWidth || 80, this.noRefs = e.noRefs || !1, this.noCompatMode = e.noCompatMode || !1, this.condenseFlow = e.condenseFlow || !1, this.quotingType = e.quotingType === '"' ? Qn : oE, this.forceQuotes = e.forceQuotes || !1, this.replacer = typeof e.replacer == "function" ? e.replacer : null, this.implicitTypes = this.schema.compiledImplicit, this.explicitTypes = this.schema.compiledExplicit, this.tag = null, this.result = "", this.duplicates = [], this.usedDuplicates = null;
}
function qa(e, t) {
  const n = _i.repeat(" ", t);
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
function Mo(e, t) {
  return `
` + _i.repeat(" ", e.indent * t);
}
function aE(e, t) {
  for (let n = 0, r = e.implicitTypes.length; n < r; n += 1)
    if (e.implicitTypes[n].resolve(t))
      return !0;
  return !1;
}
function ii(e) {
  return e === j0 || e === M0;
}
function Zn(e) {
  return e >= 32 && e <= 126 || e >= 161 && e <= 55295 && e !== 8232 && e !== 8233 || e >= 57344 && e <= 65533 && e !== gs || e >= 65536 && e <= 1114111;
}
function Ga(e) {
  return Zn(e) && e !== gs && // - b-char
  e !== B0 && e !== Jn;
}
function Va(e, t, n) {
  const r = Ga(e), i = r && !ii(e);
  return (
    // ns-plain-safe
    (n ? r : r && // - c-flow-indicator
    e !== Ku && e !== Ju && e !== Qu && e !== Zu && e !== ef) && // ns-plain-char
    e !== ko && // false on '#'
    !(t === ri && !i) || // false on ': '
    Ga(t) && !ii(t) && e === ko || // change to true on '[^ ]#'
    t === ri && i
  );
}
function lE(e) {
  return Zn(e) && e !== gs && !ii(e) && // - s-white
  // - (c-indicator ::=
  // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
  e !== z0 && e !== J0 && e !== ri && e !== Ku && e !== Ju && e !== Qu && e !== Zu && e !== ef && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
  e !== ko && e !== V0 && e !== Y0 && e !== H0 && e !== eE && e !== X0 && e !== K0 && e !== W0 && e !== q0 && // | “%” | “@” | “`”)
  e !== G0 && e !== Q0 && e !== Z0;
}
function cE(e) {
  return !ii(e) && e !== ri;
}
function jn(e, t) {
  const n = e.charCodeAt(t);
  let r;
  return n >= 55296 && n <= 56319 && t + 1 < e.length && (r = e.charCodeAt(t + 1), r >= 56320 && r <= 57343) ? (n - 55296) * 1024 + r - 56320 + 65536 : n;
}
function tf(e) {
  return /^\n* /.test(e);
}
const nf = 1, Bo = 2, rf = 3, of = 4, an = 5;
function uE(e, t, n, r, i, o, s, a) {
  let c, p = 0, l = null, f = !1, h = !1;
  const g = r !== -1;
  let y = -1, E = lE(jn(e, 0)) && cE(jn(e, e.length - 1));
  if (t || s)
    for (c = 0; c < e.length; p >= 65536 ? c += 2 : c++) {
      if (p = jn(e, c), !Zn(p))
        return an;
      E = E && Va(p, l, a), l = p;
    }
  else {
    for (c = 0; c < e.length; p >= 65536 ? c += 2 : c++) {
      if (p = jn(e, c), p === Jn)
        f = !0, g && (h = h || // Foldable line = too long, and not more-indented.
        c - y - 1 > r && e[y + 1] !== " ", y = c);
      else if (!Zn(p))
        return an;
      E = E && Va(p, l, a), l = p;
    }
    h = h || g && c - y - 1 > r && e[y + 1] !== " ";
  }
  return !f && !h ? E && !s && !i(e) ? nf : o === Qn ? an : Bo : n > 9 && tf(e) ? an : s ? o === Qn ? an : Bo : h ? of : rf;
}
function fE(e, t, n, r, i) {
  e.dump = function() {
    if (t.length === 0)
      return e.quotingType === Qn ? '""' : "''";
    if (!e.noCompatMode && (tE.indexOf(t) !== -1 || nE.test(t)))
      return e.quotingType === Qn ? '"' + t + '"' : "'" + t + "'";
    const o = e.indent * Math.max(1, n), s = e.lineWidth === -1 ? -1 : Math.max(Math.min(e.lineWidth, 40), e.lineWidth - o), a = r || // No block styles in flow mode.
    e.flowLevel > -1 && n >= e.flowLevel;
    function c(p) {
      return aE(e, p);
    }
    switch (uE(
      t,
      a,
      e.indent,
      s,
      c,
      e.quotingType,
      e.forceQuotes && !r,
      i
    )) {
      case nf:
        return t;
      case Bo:
        return "'" + t.replace(/'/g, "''") + "'";
      case rf:
        return "|" + Wa(t, e.indent) + Ya(qa(t, o));
      case of:
        return ">" + Wa(t, e.indent) + Ya(qa(dE(t, s), o));
      case an:
        return '"' + hE(t) + '"';
      default:
        throw new hr("impossible error: invalid scalar style");
    }
  }();
}
function Wa(e, t) {
  const n = tf(e) ? String(t) : "", r = e[e.length - 1] === `
`, o = r && (e[e.length - 2] === `
` || e === `
`) ? "+" : r ? "" : "-";
  return n + o + `
`;
}
function Ya(e) {
  return e[e.length - 1] === `
` ? e.slice(0, -1) : e;
}
function dE(e, t) {
  const n = /(\n+)([^\n]*)/g;
  let r = function() {
    let a = e.indexOf(`
`);
    return a = a !== -1 ? a : e.length, n.lastIndex = a, za(e.slice(0, a), t);
  }(), i = e[0] === `
` || e[0] === " ", o, s;
  for (; s = n.exec(e); ) {
    const a = s[1], c = s[2];
    o = c[0] === " ", r += a + (!i && !o && c !== "" ? `
` : "") + za(c, t), i = o;
  }
  return r;
}
function za(e, t) {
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
function hE(e) {
  let t = "", n = 0;
  for (let r = 0; r < e.length; n >= 65536 ? r += 2 : r++) {
    n = jn(e, r);
    const i = Re[n];
    !i && Zn(n) ? (t += e[r], n >= 65536 && (t += e[r + 1])) : t += i || iE(n);
  }
  return t;
}
function pE(e, t, n) {
  let r = "";
  const i = e.tag;
  for (let o = 0, s = n.length; o < s; o += 1) {
    let a = n[o];
    e.replacer && (a = e.replacer.call(n, String(o), a)), (ht(e, t, a, !1, !1) || typeof a > "u" && ht(e, t, null, !1, !1)) && (r !== "" && (r += "," + (e.condenseFlow ? "" : " ")), r += e.dump);
  }
  e.tag = i, e.dump = "[" + r + "]";
}
function Xa(e, t, n, r) {
  let i = "";
  const o = e.tag;
  for (let s = 0, a = n.length; s < a; s += 1) {
    let c = n[s];
    e.replacer && (c = e.replacer.call(n, String(s), c)), (ht(e, t + 1, c, !0, !0, !1, !0) || typeof c > "u" && ht(e, t + 1, null, !0, !0, !1, !0)) && ((!r || i !== "") && (i += Mo(e, t)), e.dump && Jn === e.dump.charCodeAt(0) ? i += "-" : i += "- ", i += e.dump);
  }
  e.tag = o, e.dump = i || "[]";
}
function mE(e, t, n) {
  let r = "";
  const i = e.tag, o = Object.keys(n);
  for (let s = 0, a = o.length; s < a; s += 1) {
    let c = "";
    r !== "" && (c += ", "), e.condenseFlow && (c += '"');
    const p = o[s];
    let l = n[p];
    e.replacer && (l = e.replacer.call(n, p, l)), ht(e, t, p, !1, !1) && (e.dump.length > 1024 && (c += "? "), c += e.dump + (e.condenseFlow ? '"' : "") + ":" + (e.condenseFlow ? "" : " "), ht(e, t, l, !1, !1) && (c += e.dump, r += c));
  }
  e.tag = i, e.dump = "{" + r + "}";
}
function gE(e, t, n, r) {
  let i = "";
  const o = e.tag, s = Object.keys(n);
  if (e.sortKeys === !0)
    s.sort();
  else if (typeof e.sortKeys == "function")
    s.sort(e.sortKeys);
  else if (e.sortKeys)
    throw new hr("sortKeys must be a boolean or a function");
  for (let a = 0, c = s.length; a < c; a += 1) {
    let p = "";
    (!r || i !== "") && (p += Mo(e, t));
    const l = s[a];
    let f = n[l];
    if (e.replacer && (f = e.replacer.call(n, l, f)), !ht(e, t + 1, l, !0, !0, !0))
      continue;
    const h = e.tag !== null && e.tag !== "?" || e.dump && e.dump.length > 1024;
    h && (e.dump && Jn === e.dump.charCodeAt(0) ? p += "?" : p += "? "), p += e.dump, h && (p += Mo(e, t)), ht(e, t + 1, f, !0, h) && (e.dump && Jn === e.dump.charCodeAt(0) ? p += ":" : p += ": ", p += e.dump, i += p);
  }
  e.tag = o, e.dump = i || "{}";
}
function Ka(e, t, n) {
  const r = n ? e.explicitTypes : e.implicitTypes;
  for (let i = 0, o = r.length; i < o; i += 1) {
    const s = r[i];
    if ((s.instanceOf || s.predicate) && (!s.instanceOf || typeof t == "object" && t instanceof s.instanceOf) && (!s.predicate || s.predicate(t))) {
      if (n ? s.multi && s.representName ? e.tag = s.representName(t) : e.tag = s.tag : e.tag = "?", s.represent) {
        const a = e.styleMap[s.tag] || s.defaultStyle;
        let c;
        if (zu.call(s.represent) === "[object Function]")
          c = s.represent(t, a);
        else if (Xu.call(s.represent, a))
          c = s.represent[a](t, a);
        else
          throw new hr("!<" + s.tag + '> tag resolver accepts not "' + a + '" style');
        e.dump = c;
      }
      return !0;
    }
  }
  return !1;
}
function ht(e, t, n, r, i, o, s) {
  e.tag = null, e.dump = n, Ka(e, n, !1) || Ka(e, n, !0);
  const a = zu.call(e.dump), c = r;
  r && (r = e.flowLevel < 0 || e.flowLevel > t);
  const p = a === "[object Object]" || a === "[object Array]";
  let l, f;
  if (p && (l = e.duplicates.indexOf(n), f = l !== -1), (e.tag !== null && e.tag !== "?" || f || e.indent !== 2 && t > 0) && (i = !1), f && e.usedDuplicates[l])
    e.dump = "*ref_" + l;
  else {
    if (p && f && !e.usedDuplicates[l] && (e.usedDuplicates[l] = !0), a === "[object Object]")
      r && Object.keys(e.dump).length !== 0 ? (gE(e, t, e.dump, i), f && (e.dump = "&ref_" + l + e.dump)) : (mE(e, t, e.dump), f && (e.dump = "&ref_" + l + " " + e.dump));
    else if (a === "[object Array]")
      r && e.dump.length !== 0 ? (e.noArrayIndent && !s && t > 0 ? Xa(e, t - 1, e.dump, i) : Xa(e, t, e.dump, i), f && (e.dump = "&ref_" + l + e.dump)) : (pE(e, t, e.dump), f && (e.dump = "&ref_" + l + " " + e.dump));
    else if (a === "[object String]")
      e.tag !== "?" && fE(e, e.dump, t, o, c);
    else {
      if (a === "[object Undefined]")
        return !1;
      if (e.skipInvalid) return !1;
      throw new hr("unacceptable kind of an object to dump " + a);
    }
    if (e.tag !== null && e.tag !== "?") {
      let h = encodeURI(
        e.tag[0] === "!" ? e.tag.slice(1) : e.tag
      ).replace(/!/g, "%21");
      e.tag[0] === "!" ? h = "!" + h : h.slice(0, 18) === "tag:yaml.org,2002:" ? h = "!!" + h.slice(18) : h = "!<" + h + ">", e.dump = h + " " + e.dump;
    }
  }
  return !0;
}
function EE(e, t) {
  const n = [], r = [];
  jo(e, n, r);
  const i = r.length;
  for (let o = 0; o < i; o += 1)
    t.duplicates.push(n[r[o]]);
  t.usedDuplicates = new Array(i);
}
function jo(e, t, n) {
  if (e !== null && typeof e == "object") {
    const r = t.indexOf(e);
    if (r !== -1)
      n.indexOf(r) === -1 && n.push(r);
    else if (t.push(e), Array.isArray(e))
      for (let i = 0, o = e.length; i < o; i += 1)
        jo(e[i], t, n);
    else {
      const i = Object.keys(e);
      for (let o = 0, s = i.length; o < s; o += 1)
        jo(e[i[o]], t, n);
    }
  }
}
function yE(e, t) {
  t = t || {};
  const n = new sE(t);
  n.noRefs || EE(e, n);
  let r = e;
  return n.replacer && (r = n.replacer.call({ "": r }, "", r)), ht(n, 0, r, !0, !0) ? n.dump + `
` : "";
}
Yu.dump = yE;
const sf = fs, _E = Yu;
function Es(e, t) {
  return function() {
    throw new Error("Function yaml." + e + " is removed in js-yaml 4. Use yaml." + t + " instead, which is now safe by default.");
  };
}
Te.Type = xe;
Te.Schema = mu;
Te.FAILSAFE_SCHEMA = _u;
Te.JSON_SCHEMA = bu;
Te.CORE_SCHEMA = Cu;
Te.DEFAULT_SCHEMA = hs;
Te.load = sf.load;
Te.loadAll = sf.loadAll;
Te.dump = _E.dump;
Te.YAMLException = dr;
Te.types = {
  binary: Du,
  float: Su,
  map: yu,
  null: wu,
  pairs: Nu,
  set: Fu,
  timestamp: Ou,
  bool: vu,
  int: Tu,
  merge: Iu,
  omap: Pu,
  seq: Eu,
  str: gu
};
Te.safeLoad = Es("safeLoad", "load");
Te.safeLoadAll = Es("safeLoadAll", "loadAll");
Te.safeDump = Es("safeDump", "dump");
var wi = {};
Object.defineProperty(wi, "__esModule", { value: !0 });
wi.Lazy = void 0;
class wE {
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
wi.Lazy = wE;
var Ho = { exports: {} };
const vE = "2.0.0", af = 256, TE = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
9007199254740991, AE = 16, SE = af - 6, bE = [
  "major",
  "premajor",
  "minor",
  "preminor",
  "patch",
  "prepatch",
  "prerelease"
];
var vi = {
  MAX_LENGTH: af,
  MAX_SAFE_COMPONENT_LENGTH: AE,
  MAX_SAFE_BUILD_LENGTH: SE,
  MAX_SAFE_INTEGER: TE,
  RELEASE_TYPES: bE,
  SEMVER_SPEC_VERSION: vE,
  FLAG_INCLUDE_PRERELEASE: 1,
  FLAG_LOOSE: 2
};
const CE = typeof process == "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...e) => console.error("SEMVER", ...e) : () => {
};
var Ti = CE;
(function(e, t) {
  const {
    MAX_SAFE_COMPONENT_LENGTH: n,
    MAX_SAFE_BUILD_LENGTH: r,
    MAX_LENGTH: i
  } = vi, o = Ti;
  t = e.exports = {};
  const s = t.re = [], a = t.safeRe = [], c = t.src = [], p = t.safeSrc = [], l = t.t = {};
  let f = 0;
  const h = "[a-zA-Z0-9-]", g = [
    ["\\s", 1],
    ["\\d", i],
    [h, r]
  ], y = (w) => {
    for (const [v, b] of g)
      w = w.split(`${v}*`).join(`${v}{0,${b}}`).split(`${v}+`).join(`${v}{1,${b}}`);
    return w;
  }, E = (w, v, b) => {
    const O = y(v), D = f++;
    o(w, D, v), l[w] = D, c[D] = v, p[D] = O, s[D] = new RegExp(v, b ? "g" : void 0), a[D] = new RegExp(O, b ? "g" : void 0);
  };
  E("NUMERICIDENTIFIER", "0|[1-9]\\d*"), E("NUMERICIDENTIFIERLOOSE", "\\d+"), E("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${h}*`), E("MAINVERSION", `(${c[l.NUMERICIDENTIFIER]})\\.(${c[l.NUMERICIDENTIFIER]})\\.(${c[l.NUMERICIDENTIFIER]})`), E("MAINVERSIONLOOSE", `(${c[l.NUMERICIDENTIFIERLOOSE]})\\.(${c[l.NUMERICIDENTIFIERLOOSE]})\\.(${c[l.NUMERICIDENTIFIERLOOSE]})`), E("PRERELEASEIDENTIFIER", `(?:${c[l.NONNUMERICIDENTIFIER]}|${c[l.NUMERICIDENTIFIER]})`), E("PRERELEASEIDENTIFIERLOOSE", `(?:${c[l.NONNUMERICIDENTIFIER]}|${c[l.NUMERICIDENTIFIERLOOSE]})`), E("PRERELEASE", `(?:-(${c[l.PRERELEASEIDENTIFIER]}(?:\\.${c[l.PRERELEASEIDENTIFIER]})*))`), E("PRERELEASELOOSE", `(?:-?(${c[l.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[l.PRERELEASEIDENTIFIERLOOSE]})*))`), E("BUILDIDENTIFIER", `${h}+`), E("BUILD", `(?:\\+(${c[l.BUILDIDENTIFIER]}(?:\\.${c[l.BUILDIDENTIFIER]})*))`), E("FULLPLAIN", `v?${c[l.MAINVERSION]}${c[l.PRERELEASE]}?${c[l.BUILD]}?`), E("FULL", `^${c[l.FULLPLAIN]}$`), E("LOOSEPLAIN", `[v=\\s]*${c[l.MAINVERSIONLOOSE]}${c[l.PRERELEASELOOSE]}?${c[l.BUILD]}?`), E("LOOSE", `^${c[l.LOOSEPLAIN]}$`), E("GTLT", "((?:<|>)?=?)"), E("XRANGEIDENTIFIERLOOSE", `${c[l.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), E("XRANGEIDENTIFIER", `${c[l.NUMERICIDENTIFIER]}|x|X|\\*`), E("XRANGEPLAIN", `[v=\\s]*(${c[l.XRANGEIDENTIFIER]})(?:\\.(${c[l.XRANGEIDENTIFIER]})(?:\\.(${c[l.XRANGEIDENTIFIER]})(?:${c[l.PRERELEASE]})?${c[l.BUILD]}?)?)?`), E("XRANGEPLAINLOOSE", `[v=\\s]*(${c[l.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[l.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[l.XRANGEIDENTIFIERLOOSE]})(?:${c[l.PRERELEASELOOSE]})?${c[l.BUILD]}?)?)?`), E("XRANGE", `^${c[l.GTLT]}\\s*${c[l.XRANGEPLAIN]}$`), E("XRANGELOOSE", `^${c[l.GTLT]}\\s*${c[l.XRANGEPLAINLOOSE]}$`), E("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), E("COERCE", `${c[l.COERCEPLAIN]}(?:$|[^\\d])`), E("COERCEFULL", c[l.COERCEPLAIN] + `(?:${c[l.PRERELEASE]})?(?:${c[l.BUILD]})?(?:$|[^\\d])`), E("COERCERTL", c[l.COERCE], !0), E("COERCERTLFULL", c[l.COERCEFULL], !0), E("LONETILDE", "(?:~>?)"), E("TILDETRIM", `(\\s*)${c[l.LONETILDE]}\\s+`, !0), t.tildeTrimReplace = "$1~", E("TILDE", `^${c[l.LONETILDE]}${c[l.XRANGEPLAIN]}$`), E("TILDELOOSE", `^${c[l.LONETILDE]}${c[l.XRANGEPLAINLOOSE]}$`), E("LONECARET", "(?:\\^)"), E("CARETTRIM", `(\\s*)${c[l.LONECARET]}\\s+`, !0), t.caretTrimReplace = "$1^", E("CARET", `^${c[l.LONECARET]}${c[l.XRANGEPLAIN]}$`), E("CARETLOOSE", `^${c[l.LONECARET]}${c[l.XRANGEPLAINLOOSE]}$`), E("COMPARATORLOOSE", `^${c[l.GTLT]}\\s*(${c[l.LOOSEPLAIN]})$|^$`), E("COMPARATOR", `^${c[l.GTLT]}\\s*(${c[l.FULLPLAIN]})$|^$`), E("COMPARATORTRIM", `(\\s*)${c[l.GTLT]}\\s*(${c[l.LOOSEPLAIN]}|${c[l.XRANGEPLAIN]})`, !0), t.comparatorTrimReplace = "$1$2$3", E("HYPHENRANGE", `^\\s*(${c[l.XRANGEPLAIN]})\\s+-\\s+(${c[l.XRANGEPLAIN]})\\s*$`), E("HYPHENRANGELOOSE", `^\\s*(${c[l.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[l.XRANGEPLAINLOOSE]})\\s*$`), E("STAR", "(<|>)?=?\\s*\\*"), E("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), E("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
})(Ho, Ho.exports);
var pr = Ho.exports;
const $E = Object.freeze({ loose: !0 }), RE = Object.freeze({}), OE = (e) => e ? typeof e != "object" ? $E : e : RE;
var ys = OE;
const Ja = /^[0-9]+$/, lf = (e, t) => {
  if (typeof e == "number" && typeof t == "number")
    return e === t ? 0 : e < t ? -1 : 1;
  const n = Ja.test(e), r = Ja.test(t);
  return n && r && (e = +e, t = +t), e === t ? 0 : n && !r ? -1 : r && !n ? 1 : e < t ? -1 : 1;
}, IE = (e, t) => lf(t, e);
var cf = {
  compareIdentifiers: lf,
  rcompareIdentifiers: IE
};
const Fr = Ti, { MAX_LENGTH: Qa, MAX_SAFE_INTEGER: xr } = vi, { safeRe: Lr, t: Ur } = pr, DE = ys, { compareIdentifiers: to } = cf;
let PE = class it {
  constructor(t, n) {
    if (n = DE(n), t instanceof it) {
      if (t.loose === !!n.loose && t.includePrerelease === !!n.includePrerelease)
        return t;
      t = t.version;
    } else if (typeof t != "string")
      throw new TypeError(`Invalid version. Must be a string. Got type "${typeof t}".`);
    if (t.length > Qa)
      throw new TypeError(
        `version is longer than ${Qa} characters`
      );
    Fr("SemVer", t, n), this.options = n, this.loose = !!n.loose, this.includePrerelease = !!n.includePrerelease;
    const r = t.trim().match(n.loose ? Lr[Ur.LOOSE] : Lr[Ur.FULL]);
    if (!r)
      throw new TypeError(`Invalid Version: ${t}`);
    if (this.raw = t, this.major = +r[1], this.minor = +r[2], this.patch = +r[3], this.major > xr || this.major < 0)
      throw new TypeError("Invalid major version");
    if (this.minor > xr || this.minor < 0)
      throw new TypeError("Invalid minor version");
    if (this.patch > xr || this.patch < 0)
      throw new TypeError("Invalid patch version");
    r[4] ? this.prerelease = r[4].split(".").map((i) => {
      if (/^[0-9]+$/.test(i)) {
        const o = +i;
        if (o >= 0 && o < xr)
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
    if (Fr("SemVer.compare", this.version, this.options, t), !(t instanceof it)) {
      if (typeof t == "string" && t === this.version)
        return 0;
      t = new it(t, this.options);
    }
    return t.version === this.version ? 0 : this.compareMain(t) || this.comparePre(t);
  }
  compareMain(t) {
    return t instanceof it || (t = new it(t, this.options)), this.major < t.major ? -1 : this.major > t.major ? 1 : this.minor < t.minor ? -1 : this.minor > t.minor ? 1 : this.patch < t.patch ? -1 : this.patch > t.patch ? 1 : 0;
  }
  comparePre(t) {
    if (t instanceof it || (t = new it(t, this.options)), this.prerelease.length && !t.prerelease.length)
      return -1;
    if (!this.prerelease.length && t.prerelease.length)
      return 1;
    if (!this.prerelease.length && !t.prerelease.length)
      return 0;
    let n = 0;
    do {
      const r = this.prerelease[n], i = t.prerelease[n];
      if (Fr("prerelease compare", n, r, i), r === void 0 && i === void 0)
        return 0;
      if (i === void 0)
        return 1;
      if (r === void 0)
        return -1;
      if (r === i)
        continue;
      return to(r, i);
    } while (++n);
  }
  compareBuild(t) {
    t instanceof it || (t = new it(t, this.options));
    let n = 0;
    do {
      const r = this.build[n], i = t.build[n];
      if (Fr("build compare", n, r, i), r === void 0 && i === void 0)
        return 0;
      if (i === void 0)
        return 1;
      if (r === void 0)
        return -1;
      if (r === i)
        continue;
      return to(r, i);
    } while (++n);
  }
  // preminor will bump the version up to the next minor release, and immediately
  // down to pre-release. premajor and prepatch work the same way.
  inc(t, n, r) {
    if (t.startsWith("pre")) {
      if (!n && r === !1)
        throw new Error("invalid increment argument: identifier is empty");
      if (n) {
        const i = `-${n}`.match(this.options.loose ? Lr[Ur.PRERELEASELOOSE] : Lr[Ur.PRERELEASE]);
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
          r === !1 && (o = [n]), to(this.prerelease[0], n) === 0 ? isNaN(this.prerelease[1]) && (this.prerelease = o) : this.prerelease = o;
        }
        break;
      }
      default:
        throw new Error(`invalid increment argument: ${t}`);
    }
    return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
  }
};
var Le = PE;
const Za = Le, NE = (e, t, n = !1) => {
  if (e instanceof Za)
    return e;
  try {
    return new Za(e, t);
  } catch (r) {
    if (!n)
      return null;
    throw r;
  }
};
var bn = NE;
const FE = bn, xE = (e, t) => {
  const n = FE(e, t);
  return n ? n.version : null;
};
var LE = xE;
const UE = bn, kE = (e, t) => {
  const n = UE(e.trim().replace(/^[=v]+/, ""), t);
  return n ? n.version : null;
};
var ME = kE;
const el = Le, BE = (e, t, n, r, i) => {
  typeof n == "string" && (i = r, r = n, n = void 0);
  try {
    return new el(
      e instanceof el ? e.version : e,
      n
    ).inc(t, r, i).version;
  } catch {
    return null;
  }
};
var jE = BE;
const tl = bn, HE = (e, t) => {
  const n = tl(e, null, !0), r = tl(t, null, !0), i = n.compare(r);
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
var qE = HE;
const GE = Le, VE = (e, t) => new GE(e, t).major;
var WE = VE;
const YE = Le, zE = (e, t) => new YE(e, t).minor;
var XE = zE;
const KE = Le, JE = (e, t) => new KE(e, t).patch;
var QE = JE;
const ZE = bn, ey = (e, t) => {
  const n = ZE(e, t);
  return n && n.prerelease.length ? n.prerelease : null;
};
var ty = ey;
const nl = Le, ny = (e, t, n) => new nl(e, n).compare(new nl(t, n));
var et = ny;
const ry = et, iy = (e, t, n) => ry(t, e, n);
var oy = iy;
const sy = et, ay = (e, t) => sy(e, t, !0);
var ly = ay;
const rl = Le, cy = (e, t, n) => {
  const r = new rl(e, n), i = new rl(t, n);
  return r.compare(i) || r.compareBuild(i);
};
var _s = cy;
const uy = _s, fy = (e, t) => e.sort((n, r) => uy(n, r, t));
var dy = fy;
const hy = _s, py = (e, t) => e.sort((n, r) => hy(r, n, t));
var my = py;
const gy = et, Ey = (e, t, n) => gy(e, t, n) > 0;
var Ai = Ey;
const yy = et, _y = (e, t, n) => yy(e, t, n) < 0;
var ws = _y;
const wy = et, vy = (e, t, n) => wy(e, t, n) === 0;
var uf = vy;
const Ty = et, Ay = (e, t, n) => Ty(e, t, n) !== 0;
var ff = Ay;
const Sy = et, by = (e, t, n) => Sy(e, t, n) >= 0;
var vs = by;
const Cy = et, $y = (e, t, n) => Cy(e, t, n) <= 0;
var Ts = $y;
const Ry = uf, Oy = ff, Iy = Ai, Dy = vs, Py = ws, Ny = Ts, Fy = (e, t, n, r) => {
  switch (t) {
    case "===":
      return typeof e == "object" && (e = e.version), typeof n == "object" && (n = n.version), e === n;
    case "!==":
      return typeof e == "object" && (e = e.version), typeof n == "object" && (n = n.version), e !== n;
    case "":
    case "=":
    case "==":
      return Ry(e, n, r);
    case "!=":
      return Oy(e, n, r);
    case ">":
      return Iy(e, n, r);
    case ">=":
      return Dy(e, n, r);
    case "<":
      return Py(e, n, r);
    case "<=":
      return Ny(e, n, r);
    default:
      throw new TypeError(`Invalid operator: ${t}`);
  }
};
var df = Fy;
const xy = Le, Ly = bn, { safeRe: kr, t: Mr } = pr, Uy = (e, t) => {
  if (e instanceof xy)
    return e;
  if (typeof e == "number" && (e = String(e)), typeof e != "string")
    return null;
  t = t || {};
  let n = null;
  if (!t.rtl)
    n = e.match(t.includePrerelease ? kr[Mr.COERCEFULL] : kr[Mr.COERCE]);
  else {
    const c = t.includePrerelease ? kr[Mr.COERCERTLFULL] : kr[Mr.COERCERTL];
    let p;
    for (; (p = c.exec(e)) && (!n || n.index + n[0].length !== e.length); )
      (!n || p.index + p[0].length !== n.index + n[0].length) && (n = p), c.lastIndex = p.index + p[1].length + p[2].length;
    c.lastIndex = -1;
  }
  if (n === null)
    return null;
  const r = n[2], i = n[3] || "0", o = n[4] || "0", s = t.includePrerelease && n[5] ? `-${n[5]}` : "", a = t.includePrerelease && n[6] ? `+${n[6]}` : "";
  return Ly(`${r}.${i}.${o}${s}${a}`, t);
};
var ky = Uy;
class My {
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
var By = My, no, il;
function tt() {
  if (il) return no;
  il = 1;
  const e = /\s+/g;
  class t {
    constructor(R, N) {
      if (N = i(N), R instanceof t)
        return R.loose === !!N.loose && R.includePrerelease === !!N.includePrerelease ? R : new t(R.raw, N);
      if (R instanceof o)
        return this.raw = R.value, this.set = [[R]], this.formatted = void 0, this;
      if (this.options = N, this.loose = !!N.loose, this.includePrerelease = !!N.includePrerelease, this.raw = R.trim().replace(e, " "), this.set = this.raw.split("||").map(($) => this.parseRange($.trim())).filter(($) => $.length), !this.set.length)
        throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
      if (this.set.length > 1) {
        const $ = this.set[0];
        if (this.set = this.set.filter((F) => !E(F[0])), this.set.length === 0)
          this.set = [$];
        else if (this.set.length > 1) {
          for (const F of this.set)
            if (F.length === 1 && w(F[0])) {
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
          const N = this.set[R];
          for (let $ = 0; $ < N.length; $++)
            $ > 0 && (this.formatted += " "), this.formatted += N[$].toString().trim();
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
      const $ = ((this.options.includePrerelease && g) | (this.options.loose && y)) + ":" + R, F = r.get($);
      if (F)
        return F;
      const P = this.options.loose, M = P ? c[p.HYPHENRANGELOOSE] : c[p.HYPHENRANGE];
      R = R.replace(M, G(this.options.includePrerelease)), s("hyphen replace", R), R = R.replace(c[p.COMPARATORTRIM], l), s("comparator trim", R), R = R.replace(c[p.TILDETRIM], f), s("tilde trim", R), R = R.replace(c[p.CARETTRIM], h), s("caret trim", R);
      let z = R.split(" ").map((B) => b(B, this.options)).join(" ").split(/\s+/).map((B) => j(B, this.options));
      P && (z = z.filter((B) => (s("loose invalid filter", B, this.options), !!B.match(c[p.COMPARATORLOOSE])))), s("range list", z);
      const x = /* @__PURE__ */ new Map(), Z = z.map((B) => new o(B, this.options));
      for (const B of Z) {
        if (E(B))
          return [B];
        x.set(B.value, B);
      }
      x.size > 1 && x.has("") && x.delete("");
      const de = [...x.values()];
      return r.set($, de), de;
    }
    intersects(R, N) {
      if (!(R instanceof t))
        throw new TypeError("a Range is required");
      return this.set.some(($) => v($, N) && R.set.some((F) => v(F, N) && $.every((P) => F.every((M) => P.intersects(M, N)))));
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
      for (let N = 0; N < this.set.length; N++)
        if (Q(this.set[N], R, this.options))
          return !0;
      return !1;
    }
  }
  no = t;
  const n = By, r = new n(), i = ys, o = Si(), s = Ti, a = Le, {
    safeRe: c,
    t: p,
    comparatorTrimReplace: l,
    tildeTrimReplace: f,
    caretTrimReplace: h
  } = pr, { FLAG_INCLUDE_PRERELEASE: g, FLAG_LOOSE: y } = vi, E = (I) => I.value === "<0.0.0-0", w = (I) => I.value === "", v = (I, R) => {
    let N = !0;
    const $ = I.slice();
    let F = $.pop();
    for (; N && $.length; )
      N = $.every((P) => F.intersects(P, R)), F = $.pop();
    return N;
  }, b = (I, R) => (I = I.replace(c[p.BUILD], ""), s("comp", I, R), I = W(I, R), s("caret", I), I = D(I, R), s("tildes", I), I = J(I, R), s("xrange", I), I = _(I, R), s("stars", I), I), O = (I) => !I || I.toLowerCase() === "x" || I === "*", D = (I, R) => I.trim().split(/\s+/).map((N) => H(N, R)).join(" "), H = (I, R) => {
    const N = R.loose ? c[p.TILDELOOSE] : c[p.TILDE];
    return I.replace(N, ($, F, P, M, z) => {
      s("tilde", I, $, F, P, M, z);
      let x;
      return O(F) ? x = "" : O(P) ? x = `>=${F}.0.0 <${+F + 1}.0.0-0` : O(M) ? x = `>=${F}.${P}.0 <${F}.${+P + 1}.0-0` : z ? (s("replaceTilde pr", z), x = `>=${F}.${P}.${M}-${z} <${F}.${+P + 1}.0-0`) : x = `>=${F}.${P}.${M} <${F}.${+P + 1}.0-0`, s("tilde return", x), x;
    });
  }, W = (I, R) => I.trim().split(/\s+/).map((N) => Y(N, R)).join(" "), Y = (I, R) => {
    s("caret", I, R);
    const N = R.loose ? c[p.CARETLOOSE] : c[p.CARET], $ = R.includePrerelease ? "-0" : "";
    return I.replace(N, (F, P, M, z, x) => {
      s("caret", I, F, P, M, z, x);
      let Z;
      return O(P) ? Z = "" : O(M) ? Z = `>=${P}.0.0${$} <${+P + 1}.0.0-0` : O(z) ? P === "0" ? Z = `>=${P}.${M}.0${$} <${P}.${+M + 1}.0-0` : Z = `>=${P}.${M}.0${$} <${+P + 1}.0.0-0` : x ? (s("replaceCaret pr", x), P === "0" ? M === "0" ? Z = `>=${P}.${M}.${z}-${x} <${P}.${M}.${+z + 1}-0` : Z = `>=${P}.${M}.${z}-${x} <${P}.${+M + 1}.0-0` : Z = `>=${P}.${M}.${z}-${x} <${+P + 1}.0.0-0`) : (s("no pr"), P === "0" ? M === "0" ? Z = `>=${P}.${M}.${z}${$} <${P}.${M}.${+z + 1}-0` : Z = `>=${P}.${M}.${z}${$} <${P}.${+M + 1}.0-0` : Z = `>=${P}.${M}.${z} <${+P + 1}.0.0-0`), s("caret return", Z), Z;
    });
  }, J = (I, R) => (s("replaceXRanges", I, R), I.split(/\s+/).map((N) => U(N, R)).join(" ")), U = (I, R) => {
    I = I.trim();
    const N = R.loose ? c[p.XRANGELOOSE] : c[p.XRANGE];
    return I.replace(N, ($, F, P, M, z, x) => {
      s("xRange", I, $, F, P, M, z, x);
      const Z = O(P), de = Z || O(M), B = de || O(z), Ae = B;
      return F === "=" && Ae && (F = ""), x = R.includePrerelease ? "-0" : "", Z ? F === ">" || F === "<" ? $ = "<0.0.0-0" : $ = "*" : F && Ae ? (de && (M = 0), z = 0, F === ">" ? (F = ">=", de ? (P = +P + 1, M = 0, z = 0) : (M = +M + 1, z = 0)) : F === "<=" && (F = "<", de ? P = +P + 1 : M = +M + 1), F === "<" && (x = "-0"), $ = `${F + P}.${M}.${z}${x}`) : de ? $ = `>=${P}.0.0${x} <${+P + 1}.0.0-0` : B && ($ = `>=${P}.${M}.0${x} <${P}.${+M + 1}.0-0`), s("xRange return", $), $;
    });
  }, _ = (I, R) => (s("replaceStars", I, R), I.trim().replace(c[p.STAR], "")), j = (I, R) => (s("replaceGTE0", I, R), I.trim().replace(c[R.includePrerelease ? p.GTE0PRE : p.GTE0], "")), G = (I) => (R, N, $, F, P, M, z, x, Z, de, B, Ae) => (O($) ? N = "" : O(F) ? N = `>=${$}.0.0${I ? "-0" : ""}` : O(P) ? N = `>=${$}.${F}.0${I ? "-0" : ""}` : M ? N = `>=${N}` : N = `>=${N}${I ? "-0" : ""}`, O(Z) ? x = "" : O(de) ? x = `<${+Z + 1}.0.0-0` : O(B) ? x = `<${Z}.${+de + 1}.0-0` : Ae ? x = `<=${Z}.${de}.${B}-${Ae}` : I ? x = `<${Z}.${de}.${+B + 1}-0` : x = `<=${x}`, `${N} ${x}`.trim()), Q = (I, R, N) => {
    for (let $ = 0; $ < I.length; $++)
      if (!I[$].test(R))
        return !1;
    if (R.prerelease.length && !N.includePrerelease) {
      for (let $ = 0; $ < I.length; $++)
        if (s(I[$].semver), I[$].semver !== o.ANY && I[$].semver.prerelease.length > 0) {
          const F = I[$].semver;
          if (F.major === R.major && F.minor === R.minor && F.patch === R.patch)
            return !0;
        }
      return !1;
    }
    return !0;
  };
  return no;
}
var ro, ol;
function Si() {
  if (ol) return ro;
  ol = 1;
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
      const f = this.options.loose ? r[i.COMPARATORLOOSE] : r[i.COMPARATOR], h = l.match(f);
      if (!h)
        throw new TypeError(`Invalid comparator: ${l}`);
      this.operator = h[1] !== void 0 ? h[1] : "", this.operator === "=" && (this.operator = ""), h[2] ? this.semver = new a(h[2], this.options.loose) : this.semver = e;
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
  ro = t;
  const n = ys, { safeRe: r, t: i } = pr, o = df, s = Ti, a = Le, c = tt();
  return ro;
}
const jy = tt(), Hy = (e, t, n) => {
  try {
    t = new jy(t, n);
  } catch {
    return !1;
  }
  return t.test(e);
};
var bi = Hy;
const qy = tt(), Gy = (e, t) => new qy(e, t).set.map((n) => n.map((r) => r.value).join(" ").trim().split(" "));
var Vy = Gy;
const Wy = Le, Yy = tt(), zy = (e, t, n) => {
  let r = null, i = null, o = null;
  try {
    o = new Yy(t, n);
  } catch {
    return null;
  }
  return e.forEach((s) => {
    o.test(s) && (!r || i.compare(s) === -1) && (r = s, i = new Wy(r, n));
  }), r;
};
var Xy = zy;
const Ky = Le, Jy = tt(), Qy = (e, t, n) => {
  let r = null, i = null, o = null;
  try {
    o = new Jy(t, n);
  } catch {
    return null;
  }
  return e.forEach((s) => {
    o.test(s) && (!r || i.compare(s) === 1) && (r = s, i = new Ky(r, n));
  }), r;
};
var Zy = Qy;
const io = Le, e_ = tt(), sl = Ai, t_ = (e, t) => {
  e = new e_(e, t);
  let n = new io("0.0.0");
  if (e.test(n) || (n = new io("0.0.0-0"), e.test(n)))
    return n;
  n = null;
  for (let r = 0; r < e.set.length; ++r) {
    const i = e.set[r];
    let o = null;
    i.forEach((s) => {
      const a = new io(s.semver.version);
      switch (s.operator) {
        case ">":
          a.prerelease.length === 0 ? a.patch++ : a.prerelease.push(0), a.raw = a.format();
        case "":
        case ">=":
          (!o || sl(a, o)) && (o = a);
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${s.operator}`);
      }
    }), o && (!n || sl(n, o)) && (n = o);
  }
  return n && e.test(n) ? n : null;
};
var n_ = t_;
const r_ = tt(), i_ = (e, t) => {
  try {
    return new r_(e, t).range || "*";
  } catch {
    return null;
  }
};
var o_ = i_;
const s_ = Le, hf = Si(), { ANY: a_ } = hf, l_ = tt(), c_ = bi, al = Ai, ll = ws, u_ = Ts, f_ = vs, d_ = (e, t, n, r) => {
  e = new s_(e, r), t = new l_(t, r);
  let i, o, s, a, c;
  switch (n) {
    case ">":
      i = al, o = u_, s = ll, a = ">", c = ">=";
      break;
    case "<":
      i = ll, o = f_, s = al, a = "<", c = "<=";
      break;
    default:
      throw new TypeError('Must provide a hilo val of "<" or ">"');
  }
  if (c_(e, t, r))
    return !1;
  for (let p = 0; p < t.set.length; ++p) {
    const l = t.set[p];
    let f = null, h = null;
    if (l.forEach((g) => {
      g.semver === a_ && (g = new hf(">=0.0.0")), f = f || g, h = h || g, i(g.semver, f.semver, r) ? f = g : s(g.semver, h.semver, r) && (h = g);
    }), f.operator === a || f.operator === c || (!h.operator || h.operator === a) && o(e, h.semver))
      return !1;
    if (h.operator === c && s(e, h.semver))
      return !1;
  }
  return !0;
};
var As = d_;
const h_ = As, p_ = (e, t, n) => h_(e, t, ">", n);
var m_ = p_;
const g_ = As, E_ = (e, t, n) => g_(e, t, "<", n);
var y_ = E_;
const cl = tt(), __ = (e, t, n) => (e = new cl(e, n), t = new cl(t, n), e.intersects(t, n));
var w_ = __;
const v_ = bi, T_ = et;
var A_ = (e, t, n) => {
  const r = [];
  let i = null, o = null;
  const s = e.sort((l, f) => T_(l, f, n));
  for (const l of s)
    v_(l, t, n) ? (o = l, i || (i = l)) : (o && r.push([i, o]), o = null, i = null);
  i && r.push([i, null]);
  const a = [];
  for (const [l, f] of r)
    l === f ? a.push(l) : !f && l === s[0] ? a.push("*") : f ? l === s[0] ? a.push(`<=${f}`) : a.push(`${l} - ${f}`) : a.push(`>=${l}`);
  const c = a.join(" || "), p = typeof t.raw == "string" ? t.raw : String(t);
  return c.length < p.length ? c : t;
};
const ul = tt(), Ss = Si(), { ANY: oo } = Ss, Ln = bi, bs = et, S_ = (e, t, n = {}) => {
  if (e === t)
    return !0;
  e = new ul(e, n), t = new ul(t, n);
  let r = !1;
  e: for (const i of e.set) {
    for (const o of t.set) {
      const s = C_(i, o, n);
      if (r = r || s !== null, s)
        continue e;
    }
    if (r)
      return !1;
  }
  return !0;
}, b_ = [new Ss(">=0.0.0-0")], fl = [new Ss(">=0.0.0")], C_ = (e, t, n) => {
  if (e === t)
    return !0;
  if (e.length === 1 && e[0].semver === oo) {
    if (t.length === 1 && t[0].semver === oo)
      return !0;
    n.includePrerelease ? e = b_ : e = fl;
  }
  if (t.length === 1 && t[0].semver === oo) {
    if (n.includePrerelease)
      return !0;
    t = fl;
  }
  const r = /* @__PURE__ */ new Set();
  let i, o;
  for (const g of e)
    g.operator === ">" || g.operator === ">=" ? i = dl(i, g, n) : g.operator === "<" || g.operator === "<=" ? o = hl(o, g, n) : r.add(g.semver);
  if (r.size > 1)
    return null;
  let s;
  if (i && o) {
    if (s = bs(i.semver, o.semver, n), s > 0)
      return null;
    if (s === 0 && (i.operator !== ">=" || o.operator !== "<="))
      return null;
  }
  for (const g of r) {
    if (i && !Ln(g, String(i), n) || o && !Ln(g, String(o), n))
      return null;
    for (const y of t)
      if (!Ln(g, String(y), n))
        return !1;
    return !0;
  }
  let a, c, p, l, f = o && !n.includePrerelease && o.semver.prerelease.length ? o.semver : !1, h = i && !n.includePrerelease && i.semver.prerelease.length ? i.semver : !1;
  f && f.prerelease.length === 1 && o.operator === "<" && f.prerelease[0] === 0 && (f = !1);
  for (const g of t) {
    if (l = l || g.operator === ">" || g.operator === ">=", p = p || g.operator === "<" || g.operator === "<=", i) {
      if (h && g.semver.prerelease && g.semver.prerelease.length && g.semver.major === h.major && g.semver.minor === h.minor && g.semver.patch === h.patch && (h = !1), g.operator === ">" || g.operator === ">=") {
        if (a = dl(i, g, n), a === g && a !== i)
          return !1;
      } else if (i.operator === ">=" && !Ln(i.semver, String(g), n))
        return !1;
    }
    if (o) {
      if (f && g.semver.prerelease && g.semver.prerelease.length && g.semver.major === f.major && g.semver.minor === f.minor && g.semver.patch === f.patch && (f = !1), g.operator === "<" || g.operator === "<=") {
        if (c = hl(o, g, n), c === g && c !== o)
          return !1;
      } else if (o.operator === "<=" && !Ln(o.semver, String(g), n))
        return !1;
    }
    if (!g.operator && (o || i) && s !== 0)
      return !1;
  }
  return !(i && p && !o && s !== 0 || o && l && !i && s !== 0 || h || f);
}, dl = (e, t, n) => {
  if (!e)
    return t;
  const r = bs(e.semver, t.semver, n);
  return r > 0 ? e : r < 0 || t.operator === ">" && e.operator === ">=" ? t : e;
}, hl = (e, t, n) => {
  if (!e)
    return t;
  const r = bs(e.semver, t.semver, n);
  return r < 0 ? e : r > 0 || t.operator === "<" && e.operator === "<=" ? t : e;
};
var $_ = S_;
const so = pr, pl = vi, R_ = Le, ml = cf, O_ = bn, I_ = LE, D_ = ME, P_ = jE, N_ = qE, F_ = WE, x_ = XE, L_ = QE, U_ = ty, k_ = et, M_ = oy, B_ = ly, j_ = _s, H_ = dy, q_ = my, G_ = Ai, V_ = ws, W_ = uf, Y_ = ff, z_ = vs, X_ = Ts, K_ = df, J_ = ky, Q_ = Si(), Z_ = tt(), ew = bi, tw = Vy, nw = Xy, rw = Zy, iw = n_, ow = o_, sw = As, aw = m_, lw = y_, cw = w_, uw = A_, fw = $_;
var pf = {
  parse: O_,
  valid: I_,
  clean: D_,
  inc: P_,
  diff: N_,
  major: F_,
  minor: x_,
  patch: L_,
  prerelease: U_,
  compare: k_,
  rcompare: M_,
  compareLoose: B_,
  compareBuild: j_,
  sort: H_,
  rsort: q_,
  gt: G_,
  lt: V_,
  eq: W_,
  neq: Y_,
  gte: z_,
  lte: X_,
  cmp: K_,
  coerce: J_,
  Comparator: Q_,
  Range: Z_,
  satisfies: ew,
  toComparators: tw,
  maxSatisfying: nw,
  minSatisfying: rw,
  minVersion: iw,
  validRange: ow,
  outside: sw,
  gtr: aw,
  ltr: lw,
  intersects: cw,
  simplifyRange: uw,
  subset: fw,
  SemVer: R_,
  re: so.re,
  src: so.src,
  tokens: so.t,
  SEMVER_SPEC_VERSION: pl.SEMVER_SPEC_VERSION,
  RELEASE_TYPES: pl.RELEASE_TYPES,
  compareIdentifiers: ml.compareIdentifiers,
  rcompareIdentifiers: ml.rcompareIdentifiers
}, mr = {}, oi = { exports: {} };
oi.exports;
(function(e, t) {
  var n = 200, r = "__lodash_hash_undefined__", i = 1, o = 2, s = 9007199254740991, a = "[object Arguments]", c = "[object Array]", p = "[object AsyncFunction]", l = "[object Boolean]", f = "[object Date]", h = "[object Error]", g = "[object Function]", y = "[object GeneratorFunction]", E = "[object Map]", w = "[object Number]", v = "[object Null]", b = "[object Object]", O = "[object Promise]", D = "[object Proxy]", H = "[object RegExp]", W = "[object Set]", Y = "[object String]", J = "[object Symbol]", U = "[object Undefined]", _ = "[object WeakMap]", j = "[object ArrayBuffer]", G = "[object DataView]", Q = "[object Float32Array]", I = "[object Float64Array]", R = "[object Int8Array]", N = "[object Int16Array]", $ = "[object Int32Array]", F = "[object Uint8Array]", P = "[object Uint8ClampedArray]", M = "[object Uint16Array]", z = "[object Uint32Array]", x = /[\\^$.*+?()[\]{}|]/g, Z = /^\[object .+?Constructor\]$/, de = /^(?:0|[1-9]\d*)$/, B = {};
  B[Q] = B[I] = B[R] = B[N] = B[$] = B[F] = B[P] = B[M] = B[z] = !0, B[a] = B[c] = B[j] = B[l] = B[G] = B[f] = B[h] = B[g] = B[E] = B[w] = B[b] = B[H] = B[W] = B[Y] = B[_] = !1;
  var Ae = typeof De == "object" && De && De.Object === Object && De, Rn = typeof self == "object" && self && self.Object === Object && self, We = Ae || Rn || Function("return this")(), _r = t && !t.nodeType && t, On = _r && !0 && e && !e.nodeType && e, Qt = On && On.exports === _r, In = Qt && Ae.process, d = function() {
    try {
      return In && In.binding && In.binding("util");
    } catch {
    }
  }(), u = d && d.isTypedArray;
  function S(m, A) {
    for (var C = -1, L = m == null ? 0 : m.length, te = 0, q = []; ++C < L; ) {
      var le = m[C];
      A(le, C, m) && (q[te++] = le);
    }
    return q;
  }
  function T(m, A) {
    for (var C = -1, L = A.length, te = m.length; ++C < L; )
      m[te + C] = A[C];
    return m;
  }
  function K(m, A) {
    for (var C = -1, L = m == null ? 0 : m.length; ++C < L; )
      if (A(m[C], C, m))
        return !0;
    return !1;
  }
  function oe(m, A) {
    for (var C = -1, L = Array(m); ++C < m; )
      L[C] = A(C);
    return L;
  }
  function ce(m) {
    return function(A) {
      return m(A);
    };
  }
  function Se(m, A) {
    return m.has(A);
  }
  function be(m, A) {
    return m == null ? void 0 : m[A];
  }
  function Ye(m) {
    var A = -1, C = Array(m.size);
    return m.forEach(function(L, te) {
      C[++A] = [te, L];
    }), C;
  }
  function he(m, A) {
    return function(C) {
      return m(A(C));
    };
  }
  function ze(m) {
    var A = -1, C = Array(m.size);
    return m.forEach(function(L) {
      C[++A] = L;
    }), C;
  }
  var Li = Array.prototype, wr = Function.prototype, pt = Object.prototype, Zt = We["__core-js_shared__"], Fs = wr.toString, rt = pt.hasOwnProperty, xs = function() {
    var m = /[^.]+$/.exec(Zt && Zt.keys && Zt.keys.IE_PROTO || "");
    return m ? "Symbol(src)_1." + m : "";
  }(), Ls = pt.toString, Pf = RegExp(
    "^" + Fs.call(rt).replace(x, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
  ), Us = Qt ? We.Buffer : void 0, vr = We.Symbol, ks = We.Uint8Array, Ms = pt.propertyIsEnumerable, Nf = Li.splice, Ft = vr ? vr.toStringTag : void 0, Bs = Object.getOwnPropertySymbols, Ff = Us ? Us.isBuffer : void 0, xf = he(Object.keys, Object), Ui = en(We, "DataView"), Dn = en(We, "Map"), ki = en(We, "Promise"), Mi = en(We, "Set"), Bi = en(We, "WeakMap"), Pn = en(Object, "create"), Lf = Ut(Ui), Uf = Ut(Dn), kf = Ut(ki), Mf = Ut(Mi), Bf = Ut(Bi), js = vr ? vr.prototype : void 0, ji = js ? js.valueOf : void 0;
  function xt(m) {
    var A = -1, C = m == null ? 0 : m.length;
    for (this.clear(); ++A < C; ) {
      var L = m[A];
      this.set(L[0], L[1]);
    }
  }
  function jf() {
    this.__data__ = Pn ? Pn(null) : {}, this.size = 0;
  }
  function Hf(m) {
    var A = this.has(m) && delete this.__data__[m];
    return this.size -= A ? 1 : 0, A;
  }
  function qf(m) {
    var A = this.__data__;
    if (Pn) {
      var C = A[m];
      return C === r ? void 0 : C;
    }
    return rt.call(A, m) ? A[m] : void 0;
  }
  function Gf(m) {
    var A = this.__data__;
    return Pn ? A[m] !== void 0 : rt.call(A, m);
  }
  function Vf(m, A) {
    var C = this.__data__;
    return this.size += this.has(m) ? 0 : 1, C[m] = Pn && A === void 0 ? r : A, this;
  }
  xt.prototype.clear = jf, xt.prototype.delete = Hf, xt.prototype.get = qf, xt.prototype.has = Gf, xt.prototype.set = Vf;
  function ct(m) {
    var A = -1, C = m == null ? 0 : m.length;
    for (this.clear(); ++A < C; ) {
      var L = m[A];
      this.set(L[0], L[1]);
    }
  }
  function Wf() {
    this.__data__ = [], this.size = 0;
  }
  function Yf(m) {
    var A = this.__data__, C = Ar(A, m);
    if (C < 0)
      return !1;
    var L = A.length - 1;
    return C == L ? A.pop() : Nf.call(A, C, 1), --this.size, !0;
  }
  function zf(m) {
    var A = this.__data__, C = Ar(A, m);
    return C < 0 ? void 0 : A[C][1];
  }
  function Xf(m) {
    return Ar(this.__data__, m) > -1;
  }
  function Kf(m, A) {
    var C = this.__data__, L = Ar(C, m);
    return L < 0 ? (++this.size, C.push([m, A])) : C[L][1] = A, this;
  }
  ct.prototype.clear = Wf, ct.prototype.delete = Yf, ct.prototype.get = zf, ct.prototype.has = Xf, ct.prototype.set = Kf;
  function Lt(m) {
    var A = -1, C = m == null ? 0 : m.length;
    for (this.clear(); ++A < C; ) {
      var L = m[A];
      this.set(L[0], L[1]);
    }
  }
  function Jf() {
    this.size = 0, this.__data__ = {
      hash: new xt(),
      map: new (Dn || ct)(),
      string: new xt()
    };
  }
  function Qf(m) {
    var A = Sr(this, m).delete(m);
    return this.size -= A ? 1 : 0, A;
  }
  function Zf(m) {
    return Sr(this, m).get(m);
  }
  function ed(m) {
    return Sr(this, m).has(m);
  }
  function td(m, A) {
    var C = Sr(this, m), L = C.size;
    return C.set(m, A), this.size += C.size == L ? 0 : 1, this;
  }
  Lt.prototype.clear = Jf, Lt.prototype.delete = Qf, Lt.prototype.get = Zf, Lt.prototype.has = ed, Lt.prototype.set = td;
  function Tr(m) {
    var A = -1, C = m == null ? 0 : m.length;
    for (this.__data__ = new Lt(); ++A < C; )
      this.add(m[A]);
  }
  function nd(m) {
    return this.__data__.set(m, r), this;
  }
  function rd(m) {
    return this.__data__.has(m);
  }
  Tr.prototype.add = Tr.prototype.push = nd, Tr.prototype.has = rd;
  function mt(m) {
    var A = this.__data__ = new ct(m);
    this.size = A.size;
  }
  function id() {
    this.__data__ = new ct(), this.size = 0;
  }
  function od(m) {
    var A = this.__data__, C = A.delete(m);
    return this.size = A.size, C;
  }
  function sd(m) {
    return this.__data__.get(m);
  }
  function ad(m) {
    return this.__data__.has(m);
  }
  function ld(m, A) {
    var C = this.__data__;
    if (C instanceof ct) {
      var L = C.__data__;
      if (!Dn || L.length < n - 1)
        return L.push([m, A]), this.size = ++C.size, this;
      C = this.__data__ = new Lt(L);
    }
    return C.set(m, A), this.size = C.size, this;
  }
  mt.prototype.clear = id, mt.prototype.delete = od, mt.prototype.get = sd, mt.prototype.has = ad, mt.prototype.set = ld;
  function cd(m, A) {
    var C = br(m), L = !C && Sd(m), te = !C && !L && Hi(m), q = !C && !L && !te && Ks(m), le = C || L || te || q, ge = le ? oe(m.length, String) : [], _e = ge.length;
    for (var se in m)
      rt.call(m, se) && !(le && // Safari 9 has enumerable `arguments.length` in strict mode.
      (se == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
      te && (se == "offset" || se == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
      q && (se == "buffer" || se == "byteLength" || se == "byteOffset") || // Skip index properties.
      _d(se, _e))) && ge.push(se);
    return ge;
  }
  function Ar(m, A) {
    for (var C = m.length; C--; )
      if (Ws(m[C][0], A))
        return C;
    return -1;
  }
  function ud(m, A, C) {
    var L = A(m);
    return br(m) ? L : T(L, C(m));
  }
  function Nn(m) {
    return m == null ? m === void 0 ? U : v : Ft && Ft in Object(m) ? Ed(m) : Ad(m);
  }
  function Hs(m) {
    return Fn(m) && Nn(m) == a;
  }
  function qs(m, A, C, L, te) {
    return m === A ? !0 : m == null || A == null || !Fn(m) && !Fn(A) ? m !== m && A !== A : fd(m, A, C, L, qs, te);
  }
  function fd(m, A, C, L, te, q) {
    var le = br(m), ge = br(A), _e = le ? c : gt(m), se = ge ? c : gt(A);
    _e = _e == a ? b : _e, se = se == a ? b : se;
    var Be = _e == b, Xe = se == b, Ce = _e == se;
    if (Ce && Hi(m)) {
      if (!Hi(A))
        return !1;
      le = !0, Be = !1;
    }
    if (Ce && !Be)
      return q || (q = new mt()), le || Ks(m) ? Gs(m, A, C, L, te, q) : md(m, A, _e, C, L, te, q);
    if (!(C & i)) {
      var He = Be && rt.call(m, "__wrapped__"), qe = Xe && rt.call(A, "__wrapped__");
      if (He || qe) {
        var Et = He ? m.value() : m, ut = qe ? A.value() : A;
        return q || (q = new mt()), te(Et, ut, C, L, q);
      }
    }
    return Ce ? (q || (q = new mt()), gd(m, A, C, L, te, q)) : !1;
  }
  function dd(m) {
    if (!Xs(m) || vd(m))
      return !1;
    var A = Ys(m) ? Pf : Z;
    return A.test(Ut(m));
  }
  function hd(m) {
    return Fn(m) && zs(m.length) && !!B[Nn(m)];
  }
  function pd(m) {
    if (!Td(m))
      return xf(m);
    var A = [];
    for (var C in Object(m))
      rt.call(m, C) && C != "constructor" && A.push(C);
    return A;
  }
  function Gs(m, A, C, L, te, q) {
    var le = C & i, ge = m.length, _e = A.length;
    if (ge != _e && !(le && _e > ge))
      return !1;
    var se = q.get(m);
    if (se && q.get(A))
      return se == A;
    var Be = -1, Xe = !0, Ce = C & o ? new Tr() : void 0;
    for (q.set(m, A), q.set(A, m); ++Be < ge; ) {
      var He = m[Be], qe = A[Be];
      if (L)
        var Et = le ? L(qe, He, Be, A, m, q) : L(He, qe, Be, m, A, q);
      if (Et !== void 0) {
        if (Et)
          continue;
        Xe = !1;
        break;
      }
      if (Ce) {
        if (!K(A, function(ut, kt) {
          if (!Se(Ce, kt) && (He === ut || te(He, ut, C, L, q)))
            return Ce.push(kt);
        })) {
          Xe = !1;
          break;
        }
      } else if (!(He === qe || te(He, qe, C, L, q))) {
        Xe = !1;
        break;
      }
    }
    return q.delete(m), q.delete(A), Xe;
  }
  function md(m, A, C, L, te, q, le) {
    switch (C) {
      case G:
        if (m.byteLength != A.byteLength || m.byteOffset != A.byteOffset)
          return !1;
        m = m.buffer, A = A.buffer;
      case j:
        return !(m.byteLength != A.byteLength || !q(new ks(m), new ks(A)));
      case l:
      case f:
      case w:
        return Ws(+m, +A);
      case h:
        return m.name == A.name && m.message == A.message;
      case H:
      case Y:
        return m == A + "";
      case E:
        var ge = Ye;
      case W:
        var _e = L & i;
        if (ge || (ge = ze), m.size != A.size && !_e)
          return !1;
        var se = le.get(m);
        if (se)
          return se == A;
        L |= o, le.set(m, A);
        var Be = Gs(ge(m), ge(A), L, te, q, le);
        return le.delete(m), Be;
      case J:
        if (ji)
          return ji.call(m) == ji.call(A);
    }
    return !1;
  }
  function gd(m, A, C, L, te, q) {
    var le = C & i, ge = Vs(m), _e = ge.length, se = Vs(A), Be = se.length;
    if (_e != Be && !le)
      return !1;
    for (var Xe = _e; Xe--; ) {
      var Ce = ge[Xe];
      if (!(le ? Ce in A : rt.call(A, Ce)))
        return !1;
    }
    var He = q.get(m);
    if (He && q.get(A))
      return He == A;
    var qe = !0;
    q.set(m, A), q.set(A, m);
    for (var Et = le; ++Xe < _e; ) {
      Ce = ge[Xe];
      var ut = m[Ce], kt = A[Ce];
      if (L)
        var Js = le ? L(kt, ut, Ce, A, m, q) : L(ut, kt, Ce, m, A, q);
      if (!(Js === void 0 ? ut === kt || te(ut, kt, C, L, q) : Js)) {
        qe = !1;
        break;
      }
      Et || (Et = Ce == "constructor");
    }
    if (qe && !Et) {
      var Cr = m.constructor, $r = A.constructor;
      Cr != $r && "constructor" in m && "constructor" in A && !(typeof Cr == "function" && Cr instanceof Cr && typeof $r == "function" && $r instanceof $r) && (qe = !1);
    }
    return q.delete(m), q.delete(A), qe;
  }
  function Vs(m) {
    return ud(m, $d, yd);
  }
  function Sr(m, A) {
    var C = m.__data__;
    return wd(A) ? C[typeof A == "string" ? "string" : "hash"] : C.map;
  }
  function en(m, A) {
    var C = be(m, A);
    return dd(C) ? C : void 0;
  }
  function Ed(m) {
    var A = rt.call(m, Ft), C = m[Ft];
    try {
      m[Ft] = void 0;
      var L = !0;
    } catch {
    }
    var te = Ls.call(m);
    return L && (A ? m[Ft] = C : delete m[Ft]), te;
  }
  var yd = Bs ? function(m) {
    return m == null ? [] : (m = Object(m), S(Bs(m), function(A) {
      return Ms.call(m, A);
    }));
  } : Rd, gt = Nn;
  (Ui && gt(new Ui(new ArrayBuffer(1))) != G || Dn && gt(new Dn()) != E || ki && gt(ki.resolve()) != O || Mi && gt(new Mi()) != W || Bi && gt(new Bi()) != _) && (gt = function(m) {
    var A = Nn(m), C = A == b ? m.constructor : void 0, L = C ? Ut(C) : "";
    if (L)
      switch (L) {
        case Lf:
          return G;
        case Uf:
          return E;
        case kf:
          return O;
        case Mf:
          return W;
        case Bf:
          return _;
      }
    return A;
  });
  function _d(m, A) {
    return A = A ?? s, !!A && (typeof m == "number" || de.test(m)) && m > -1 && m % 1 == 0 && m < A;
  }
  function wd(m) {
    var A = typeof m;
    return A == "string" || A == "number" || A == "symbol" || A == "boolean" ? m !== "__proto__" : m === null;
  }
  function vd(m) {
    return !!xs && xs in m;
  }
  function Td(m) {
    var A = m && m.constructor, C = typeof A == "function" && A.prototype || pt;
    return m === C;
  }
  function Ad(m) {
    return Ls.call(m);
  }
  function Ut(m) {
    if (m != null) {
      try {
        return Fs.call(m);
      } catch {
      }
      try {
        return m + "";
      } catch {
      }
    }
    return "";
  }
  function Ws(m, A) {
    return m === A || m !== m && A !== A;
  }
  var Sd = Hs(/* @__PURE__ */ function() {
    return arguments;
  }()) ? Hs : function(m) {
    return Fn(m) && rt.call(m, "callee") && !Ms.call(m, "callee");
  }, br = Array.isArray;
  function bd(m) {
    return m != null && zs(m.length) && !Ys(m);
  }
  var Hi = Ff || Od;
  function Cd(m, A) {
    return qs(m, A);
  }
  function Ys(m) {
    if (!Xs(m))
      return !1;
    var A = Nn(m);
    return A == g || A == y || A == p || A == D;
  }
  function zs(m) {
    return typeof m == "number" && m > -1 && m % 1 == 0 && m <= s;
  }
  function Xs(m) {
    var A = typeof m;
    return m != null && (A == "object" || A == "function");
  }
  function Fn(m) {
    return m != null && typeof m == "object";
  }
  var Ks = u ? ce(u) : hd;
  function $d(m) {
    return bd(m) ? cd(m) : pd(m);
  }
  function Rd() {
    return [];
  }
  function Od() {
    return !1;
  }
  e.exports = Cd;
})(oi, oi.exports);
var dw = oi.exports;
Object.defineProperty(mr, "__esModule", { value: !0 });
mr.DownloadedUpdateHelper = void 0;
mr.createTempUpdateFile = Ew;
const hw = ar, pw = It, gl = dw, Mt = Pt, dn = ie;
class mw {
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
    return dn.join(this.cacheDir, "pending");
  }
  async validateDownloadedPath(t, n, r, i) {
    if (this.versionInfo != null && this.file === t && this.fileInfo != null)
      return gl(this.versionInfo, n) && gl(this.fileInfo.info, r.info) && await (0, Mt.pathExists)(t) ? t : null;
    const o = await this.getValidCachedUpdateFile(r, i);
    return o === null ? null : (i.info(`Update has already been downloaded to ${t}).`), this._file = o, o);
  }
  async setDownloadedFile(t, n, r, i, o, s) {
    this._file = t, this._packageFile = n, this.versionInfo = r, this.fileInfo = i, this._downloadedFileInfo = {
      fileName: o,
      sha512: i.info.sha512,
      isAdminRightsRequired: i.info.isAdminRightsRequired === !0
    }, s && await (0, Mt.outputJson)(this.getUpdateInfoFile(), this._downloadedFileInfo);
  }
  async clear() {
    this._file = null, this._packageFile = null, this.versionInfo = null, this.fileInfo = null, await this.cleanCacheDirForPendingUpdate();
  }
  async cleanCacheDirForPendingUpdate() {
    try {
      await (0, Mt.emptyDir)(this.cacheDirForPendingUpdate);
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
    if (!await (0, Mt.pathExists)(r))
      return null;
    let o;
    try {
      o = await (0, Mt.readJson)(r);
    } catch (l) {
      let f = "No cached update info available";
      return l.code !== "ENOENT" && (await this.cleanCacheDirForPendingUpdate(), f += ` (error on read: ${l.message})`), n.info(f), null;
    }
    const s = o == null ? void 0 : o.fileName;
    if (!(typeof s == "string" && s.length > 0 && dn.basename(s) === s))
      return n.warn("Cached update info is corrupted: invalid fileName, directory for cached update will be cleaned"), await this.cleanCacheDirForPendingUpdate(), null;
    if (t.info.sha512 !== o.sha512)
      return n.info(`Cached update sha512 checksum doesn't match the latest available update. New update must be downloaded. Cached: ${o.sha512}, expected: ${t.info.sha512}. Directory for cached update will be cleaned`), await this.cleanCacheDirForPendingUpdate(), null;
    const c = dn.join(this.cacheDirForPendingUpdate, s);
    if (!await (0, Mt.pathExists)(c))
      return n.info("Cached update file doesn't exist"), null;
    const p = await gw(c);
    return t.info.sha512 !== p ? (n.warn(`Sha512 checksum doesn't match the latest available update. New update must be downloaded. Cached: ${p}, expected: ${t.info.sha512}`), await this.cleanCacheDirForPendingUpdate(), null) : (this._downloadedFileInfo = o, c);
  }
  getUpdateInfoFile() {
    return dn.join(this.cacheDirForPendingUpdate, "update-info.json");
  }
}
mr.DownloadedUpdateHelper = mw;
function gw(e, t = "sha512", n = "base64", r) {
  return new Promise((i, o) => {
    const s = (0, hw.createHash)(t);
    s.on("error", o).setEncoding(n), (0, pw.createReadStream)(e, {
      ...r,
      highWaterMark: 1024 * 1024
      /* better to use more memory but hash faster */
    }).on("error", o).on("end", () => {
      s.end(), i(s.read());
    }).pipe(s, { end: !1 });
  });
}
async function Ew(e, t, n) {
  let r = 0, i = dn.join(t, e);
  for (let o = 0; o < 3; o++)
    try {
      return await (0, Mt.unlink)(i), i;
    } catch (s) {
      if (s.code === "ENOENT")
        return i;
      n.warn(`Error on remove temp update file: ${s}`), i = dn.join(t, `${r++}-${e}`);
    }
  return i;
}
var Ci = {}, Cs = {};
Object.defineProperty(Cs, "__esModule", { value: !0 });
Cs.getAppCacheDir = _w;
const ao = ie, yw = fi;
function _w() {
  const e = (0, yw.homedir)();
  let t;
  return process.platform === "win32" ? t = process.env.LOCALAPPDATA || ao.join(e, "AppData", "Local") : process.platform === "darwin" ? t = ao.join(e, "Library", "Caches") : t = process.env.XDG_CACHE_HOME || ao.join(e, ".cache"), t;
}
Object.defineProperty(Ci, "__esModule", { value: !0 });
Ci.ElectronAppAdapter = void 0;
const El = ie, ww = Cs;
class vw {
  constructor(t = Vt.app) {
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
    return this.isPackaged ? El.join(process.resourcesPath, "app-update.yml") : El.join(this.app.getAppPath(), "dev-app-update.yml");
  }
  get userDataPath() {
    return this.app.getPath("userData");
  }
  get baseCachePath() {
    return (0, ww.getAppCacheDir)();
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
Ci.ElectronAppAdapter = vw;
var mf = {};
(function(e) {
  Object.defineProperty(e, "__esModule", { value: !0 }), e.ElectronHttpExecutor = e.NET_SESSION_NAME = void 0, e.getNetSession = n;
  const t = me;
  e.NET_SESSION_NAME = "electron-updater";
  function n() {
    return Vt.session.fromPartition(e.NET_SESSION_NAME, {
      cache: !1
    });
  }
  class r extends t.HttpExecutor {
    constructor(o) {
      super(), this.proxyLoginCallback = o, this.cachedSession = null;
    }
    async download(o, s, a) {
      return await a.cancellationToken.createPromise((c, p, l) => {
        const f = {
          headers: a.headers || void 0,
          redirect: "manual"
        };
        (0, t.configureRequestUrl)(o, f), (0, t.configureRequestOptions)(f), this.doDownload(f, {
          destination: s,
          options: a,
          onCancel: l,
          callback: (h) => {
            h == null ? c(s) : p(h);
          },
          responseHandler: null
        }, 0);
      });
    }
    createRequest(o, s) {
      o.headers && o.headers.Host && (o.host = o.headers.Host, delete o.headers.Host), this.cachedSession == null && (this.cachedSession = n());
      const a = Vt.net.request({
        ...o,
        session: this.cachedSession
      });
      return a.on("response", s), this.proxyLoginCallback != null && a.on("login", this.proxyLoginCallback), a;
    }
    addRedirectHandlers(o, s, a, c, p) {
      o.on("redirect", (l, f, h) => {
        o.abort(), c > this.maxRedirects ? a(this.createMaxRedirectError()) : p(t.HttpExecutor.prepareRedirectUrlOptions(h, s));
      });
    }
  }
  e.ElectronHttpExecutor = r;
})(mf);
var gr = {}, nt = {};
Object.defineProperty(nt, "__esModule", { value: !0 });
nt.newBaseUrl = Tw;
nt.newUrlFromBase = Aw;
nt.getChannelFilename = Sw;
const gf = Dt;
function Tw(e) {
  const t = new gf.URL(e);
  return t.pathname.endsWith("/") || (t.pathname += "/"), t;
}
function Aw(e, t, n = !1) {
  const r = new gf.URL(e, t), i = t.search;
  return i != null && i.length !== 0 ? r.search = i : n && (r.search = `noCache=${Date.now().toString(32)}`), r;
}
function Sw(e) {
  return `${e}.yml`;
}
var fe = {}, bw = "[object Symbol]", Ef = /[\\^$.*+?()[\]{}|]/g, Cw = RegExp(Ef.source), $w = typeof De == "object" && De && De.Object === Object && De, Rw = typeof self == "object" && self && self.Object === Object && self, Ow = $w || Rw || Function("return this")(), Iw = Object.prototype, Dw = Iw.toString, yl = Ow.Symbol, _l = yl ? yl.prototype : void 0, wl = _l ? _l.toString : void 0;
function Pw(e) {
  if (typeof e == "string")
    return e;
  if (Fw(e))
    return wl ? wl.call(e) : "";
  var t = e + "";
  return t == "0" && 1 / e == -1 / 0 ? "-0" : t;
}
function Nw(e) {
  return !!e && typeof e == "object";
}
function Fw(e) {
  return typeof e == "symbol" || Nw(e) && Dw.call(e) == bw;
}
function xw(e) {
  return e == null ? "" : Pw(e);
}
function Lw(e) {
  return e = xw(e), e && Cw.test(e) ? e.replace(Ef, "\\$&") : e;
}
var yf = Lw;
Object.defineProperty(fe, "__esModule", { value: !0 });
fe.Provider = void 0;
fe.findFile = jw;
fe.parseUpdateInfo = Hw;
fe.getFileList = _f;
fe.resolveFiles = qw;
const Rt = me, Uw = Te, kw = Dt, si = nt, Mw = yf;
class Bw {
  constructor(t) {
    this.runtimeOptions = t, this.requestHeaders = null, this.executor = t.executor;
  }
  // By default, the blockmap file is in the same directory as the main file
  // But some providers may have a different blockmap file, so we need to override this method
  getBlockMapFiles(t, n, r, i = null) {
    const o = (0, si.newUrlFromBase)(`${t.pathname}.blockmap`, t);
    return [(0, si.newUrlFromBase)(`${t.pathname.replace(new RegExp(Mw(r), "g"), n)}.blockmap`, i ? new kw.URL(i) : t), o];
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
    return this.requestHeaders == null ? n != null && (r.headers = n) : r.headers = n == null ? this.requestHeaders : { ...this.requestHeaders, ...n }, (0, Rt.configureRequestUrl)(t, r), r;
  }
}
fe.Provider = Bw;
function jw(e, t, n) {
  var r;
  if (e.length === 0)
    throw (0, Rt.newError)("No files provided", "ERR_UPDATER_NO_FILES_PROVIDED");
  const i = e.filter((s) => s.url.pathname.toLowerCase().endsWith(`.${t.toLowerCase()}`)), o = (r = i.find((s) => [s.url.pathname, s.info.url].some((a) => a.includes(process.arch)))) !== null && r !== void 0 ? r : i.shift();
  return o || (n == null ? e[0] : e.find((s) => !n.some((a) => s.url.pathname.toLowerCase().endsWith(`.${a.toLowerCase()}`))));
}
function Hw(e, t, n) {
  if (e == null)
    throw (0, Rt.newError)(`Cannot parse update info from ${t} in the latest release artifacts (${n}): rawData: null`, "ERR_UPDATER_INVALID_UPDATE_INFO");
  let r;
  try {
    r = (0, Uw.load)(e);
  } catch (i) {
    throw (0, Rt.newError)(`Cannot parse update info from ${t} in the latest release artifacts (${n}): ${i.stack || i.message}, rawData: ${e}`, "ERR_UPDATER_INVALID_UPDATE_INFO");
  }
  return r;
}
function _f(e) {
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
  throw (0, Rt.newError)(`No files provided: ${(0, Rt.safeStringifyJson)(e)}`, "ERR_UPDATER_NO_FILES_PROVIDED");
}
function qw(e, t, n = (r) => r) {
  const i = _f(e).map((a) => {
    if (a.sha2 == null && a.sha512 == null)
      throw (0, Rt.newError)(`Update info doesn't contain nor sha256 neither sha512 checksum: ${(0, Rt.safeStringifyJson)(a)}`, "ERR_UPDATER_NO_CHECKSUM");
    return {
      url: (0, si.newUrlFromBase)(n(a.url), t),
      info: a
    };
  }), o = e.packages, s = o == null ? null : o[process.arch] || o.ia32;
  return s != null && (i[0].packageInfo = {
    ...s,
    path: (0, si.newUrlFromBase)(n(s.path), t).href
  }), i;
}
Object.defineProperty(gr, "__esModule", { value: !0 });
gr.GenericProvider = void 0;
const vl = me, lo = nt, co = fe;
class Gw extends co.Provider {
  constructor(t, n, r) {
    super(r), this.configuration = t, this.updater = n, this.baseUrl = (0, lo.newBaseUrl)(this.configuration.url);
  }
  get channel() {
    const t = this.updater.channel || this.configuration.channel;
    return t == null ? this.getDefaultChannelName() : this.getCustomChannelName(t);
  }
  async getLatestVersion() {
    const t = (0, lo.getChannelFilename)(this.channel), n = (0, lo.newUrlFromBase)(t, this.baseUrl, this.updater.isAddNoCacheQuery);
    for (let r = 0; ; r++)
      try {
        return (0, co.parseUpdateInfo)(await this.httpRequest(n), t, n);
      } catch (i) {
        if (i instanceof vl.HttpError && i.statusCode === 404)
          throw (0, vl.newError)(`Cannot find channel "${t}" update info: ${i.stack || i.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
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
    return (0, co.resolveFiles)(t, this.baseUrl);
  }
}
gr.GenericProvider = Gw;
var $i = {}, Ri = {};
Object.defineProperty(Ri, "__esModule", { value: !0 });
Ri.BitbucketProvider = void 0;
const Tl = me, uo = nt, fo = fe;
class Vw extends fo.Provider {
  constructor(t, n, r) {
    super({
      ...r,
      isUseMultipleRangeRequest: !1
    }), this.configuration = t, this.updater = n;
    const { owner: i, slug: o } = t;
    this.baseUrl = (0, uo.newBaseUrl)(`https://api.bitbucket.org/2.0/repositories/${i}/${o}/downloads`);
  }
  get channel() {
    return this.updater.channel || this.configuration.channel || "latest";
  }
  async getLatestVersion() {
    const t = new Tl.CancellationToken(), n = (0, uo.getChannelFilename)(this.getCustomChannelName(this.channel)), r = (0, uo.newUrlFromBase)(n, this.baseUrl, this.updater.isAddNoCacheQuery);
    try {
      const i = await this.httpRequest(r, void 0, t);
      return (0, fo.parseUpdateInfo)(i, n, r);
    } catch (i) {
      throw (0, Tl.newError)(`Unable to find latest version on ${this.toString()}, please ensure release exists: ${i.stack || i.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  resolveFiles(t) {
    return (0, fo.resolveFiles)(t, this.baseUrl);
  }
  toString() {
    const { owner: t, slug: n } = this.configuration;
    return `Bitbucket (owner: ${t}, slug: ${n}, channel: ${this.channel})`;
  }
}
Ri.BitbucketProvider = Vw;
var Ot = {};
Object.defineProperty(Ot, "__esModule", { value: !0 });
Ot.GitHubProvider = Ot.BaseGitHubProvider = void 0;
Ot.computeReleaseNotes = vf;
const ft = me, st = pf, Ww = Dt, hn = nt, qo = fe, ho = /\/tag\/(v?[^/]+)$/;
class wf extends qo.Provider {
  constructor(t, n, r) {
    super({
      ...r,
      /* because GitHib uses S3 */
      isUseMultipleRangeRequest: !1
    }), this.options = t, this.baseUrl = (0, hn.newBaseUrl)((0, ft.githubUrl)(t, n));
    const i = n === "github.com" ? "api.github.com" : n;
    this.baseApiUrl = (0, hn.newBaseUrl)((0, ft.githubUrl)(t, i));
  }
  computeGithubBasePath(t) {
    const n = this.options.host;
    return n && !["github.com", "api.github.com"].includes(n) ? `/api/v3${t}` : t;
  }
}
Ot.BaseGitHubProvider = wf;
class Yw extends wf {
  constructor(t, n, r) {
    super(t, "github.com", r), this.options = t, this.updater = n;
  }
  get channel() {
    const t = this.updater.channel || this.options.channel;
    return t == null ? this.getDefaultChannelName() : this.getCustomChannelName(t);
  }
  async getLatestVersion() {
    var t, n, r, i, o;
    const s = new ft.CancellationToken(), a = await this.httpRequest((0, hn.newUrlFromBase)(`${this.basePath}.atom`, this.baseUrl), {
      accept: "application/xml, application/atom+xml, text/xml, */*"
    }, s), c = (0, ft.parseXml)(a);
    let p = c.element("entry", !1, "No published versions on GitHub"), l = null;
    try {
      if (this.updater.allowPrerelease) {
        const w = ((t = this.updater) === null || t === void 0 ? void 0 : t.channel) || ((n = st.prerelease(this.updater.currentVersion)) === null || n === void 0 ? void 0 : n[0]) || null;
        if (w === null)
          l = ho.exec(p.element("link").attribute("href"))[1];
        else
          for (const v of c.getElements("entry")) {
            const b = ho.exec(v.element("link").attribute("href"));
            if (b === null)
              continue;
            const O = b[1];
            if (!st.valid(O))
              continue;
            const D = ((r = st.prerelease(O)) === null || r === void 0 ? void 0 : r[0]) || null, H = !w || ["alpha", "beta"].includes(w), W = D !== null && !["alpha", "beta"].includes(String(D));
            if (H && !W && !(w === "beta" && D === "alpha")) {
              l = O, p = v;
              break;
            }
            if (D && D === w) {
              l = O, p = v;
              break;
            }
          }
      } else {
        l = await this.getLatestTagName(s);
        for (const w of c.getElements("entry")) {
          const v = ho.exec(w.element("link").attribute("href"));
          if (v != null && v[1] === l) {
            p = w;
            break;
          }
        }
      }
    } catch (w) {
      throw (0, ft.newError)(`Cannot parse releases feed: ${w.stack || w.message},
XML:
${a}`, "ERR_UPDATER_INVALID_RELEASE_FEED");
    }
    if (l == null)
      throw (0, ft.newError)("No published versions on GitHub", "ERR_UPDATER_NO_PUBLISHED_VERSIONS");
    let f, h = "", g = "";
    const y = async (w) => {
      h = (0, hn.getChannelFilename)(w), g = (0, hn.newUrlFromBase)(this.getBaseDownloadPath(String(l), h), this.baseUrl);
      const v = this.createRequestOptions(g);
      try {
        return await this.executor.request(v, s);
      } catch (b) {
        throw b instanceof ft.HttpError && b.statusCode === 404 ? (0, ft.newError)(`Cannot find ${h} in the latest release artifacts (${g}): ${b.stack || b.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") : b;
      }
    };
    try {
      let w = this.channel;
      this.updater.allowPrerelease && (!((i = st.prerelease(l)) === null || i === void 0) && i[0]) && (w = this.getCustomChannelName(String((o = st.prerelease(l)) === null || o === void 0 ? void 0 : o[0]))), f = await y(w);
    } catch (w) {
      if (this.updater.allowPrerelease)
        f = await y(this.getDefaultChannelName());
      else
        throw w;
    }
    const E = (0, qo.parseUpdateInfo)(f, h, g);
    return E.releaseName == null && (E.releaseName = p.elementValueOrEmpty("title")), E.releaseNotes == null && (E.releaseNotes = vf(this.updater.currentVersion, this.updater.fullChangelog, c, p)), {
      tag: l,
      ...E
    };
  }
  async getLatestTagName(t) {
    const n = this.options, r = n.host == null || n.host === "github.com" ? (0, hn.newUrlFromBase)(`${this.basePath}/latest`, this.baseUrl) : new Ww.URL(`${this.computeGithubBasePath(`/repos/${n.owner}/${n.repo}/releases`)}/latest`, this.baseApiUrl);
    try {
      const i = await this.httpRequest(r, { Accept: "application/json" }, t);
      return i == null ? null : JSON.parse(i).tag_name;
    } catch (i) {
      throw (0, ft.newError)(`Unable to find latest version on GitHub (${r}), please ensure a production release exists: ${i.stack || i.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  get basePath() {
    return `/${this.options.owner}/${this.options.repo}/releases`;
  }
  resolveFiles(t) {
    return (0, qo.resolveFiles)(t, this.baseUrl, (n) => this.getBaseDownloadPath(t.tag, n.replace(/ /g, "-")));
  }
  getBaseDownloadPath(t, n) {
    return `${this.basePath}/download/${t}/${n}`;
  }
}
Ot.GitHubProvider = Yw;
function Al(e) {
  const t = e.elementValueOrEmpty("content");
  return t === "No content." ? "" : t;
}
function vf(e, t, n, r) {
  if (!t)
    return Al(r);
  const i = /\/tag\/v?([^/]+)$/;
  let o;
  try {
    o = i.exec(r.element("link").attribute("href"))[1], o = st.valid(o) ? o : void 0;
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
    if (!st.valid(c))
      continue;
    const p = st.gt(c, e.raw), l = st.lte(c, o);
    p && l && s.push({
      version: c,
      note: Al(a)
    });
  }
  return s.sort((a, c) => st.rcompare(a.version, c.version));
}
var Oi = {};
Object.defineProperty(Oi, "__esModule", { value: !0 });
Oi.GitLabProvider = void 0;
const we = me, po = Dt, zw = yf, Br = nt, mo = fe;
class Xw extends mo.Provider {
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
    this.baseApiUrl = (0, Br.newBaseUrl)(`https://${o}/api/v4`);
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
    const t = new we.CancellationToken(), n = (0, Br.newUrlFromBase)(`projects/${this.options.projectId}/releases/permalink/latest`, this.baseApiUrl), r = { Accept: "application/json", ...this.setAuthHeaderForToken(this.options.token || null) };
    let i;
    try {
      i = await this.httpRequest(n, r, t);
    } catch (g) {
      throw (0, we.newError)(`Unable to find latest release on GitLab (${n}): ${g.stack || g.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
    if (!i)
      throw (0, we.newError)("No published releases on GitLab", "ERR_UPDATER_NO_PUBLISHED_VERSIONS");
    let o;
    try {
      o = JSON.parse(i);
    } catch (g) {
      throw (0, we.newError)(`Unable to parse latest release response from GitLab (${n}): response was not valid JSON: ${g.stack || g.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
    if (o.upcoming_release)
      throw (0, we.newError)("Latest GitLab release is scheduled but not yet published", "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    const s = o.tag_name;
    let a = null, c = "", p = null;
    const l = async (g) => {
      c = (0, Br.getChannelFilename)(g);
      const y = o.assets.links.find((v) => v.name === c);
      if (!y)
        throw (0, we.newError)(`Cannot find ${c} in the latest release assets`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
      p = new po.URL(y.direct_asset_url);
      const E = this.setAuthHeaderForToken(this.options.token || null), w = Object.keys(E).length ? E : void 0;
      try {
        const v = await this.httpRequest(p, w, t);
        if (!v)
          throw (0, we.newError)(`Empty response from ${p}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
        return v;
      } catch (v) {
        throw v instanceof we.HttpError && v.statusCode === 404 ? (0, we.newError)(`Cannot find ${c} in the latest release artifacts (${p}): ${v.stack || v.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") : v;
      }
    };
    try {
      a = await l(this.channel);
    } catch (g) {
      if (this.channel !== this.getDefaultChannelName())
        a = await l(this.getDefaultChannelName());
      else
        throw g;
    }
    if (!a)
      throw (0, we.newError)(`Unable to parse channel data from ${c}`, "ERR_UPDATER_INVALID_UPDATE_INFO");
    const f = (0, mo.parseUpdateInfo)(a, c, p);
    f.releaseName == null && (f.releaseName = o.name), f.releaseNotes == null && (f.releaseNotes = o.description || null);
    const h = {
      tag: s,
      assets: this.convertAssetsToMap(o.assets),
      ...f
    };
    return this.cachedLatestVersion = h, h;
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
        return new po.URL(o);
    }
    return null;
  }
  async fetchReleaseInfoByVersion(t) {
    const n = new we.CancellationToken(), r = [`v${t}`, t];
    for (const i of r) {
      const o = (0, Br.newUrlFromBase)(`projects/${this.options.projectId}/releases/${encodeURIComponent(i)}`, this.baseApiUrl);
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
      const c = r.replace(new RegExp(zw(n), "g"), t);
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
    return (0, mo.getFileList)(t).map((n) => {
      const i = [
        n.url,
        // Original filename
        this.normalizeFilename(n.url)
        // Normalized filename (spaces/underscores → dashes)
      ].find((s) => t.assets.has(s)), o = i ? t.assets.get(i) : void 0;
      if (!o)
        throw (0, we.newError)(`Cannot find asset "${n.url}" in GitLab release assets. Available assets: ${Array.from(t.assets.keys()).join(", ")}`, "ERR_UPDATER_ASSET_NOT_FOUND");
      return {
        url: new po.URL(o),
        info: n
      };
    });
  }
  toString() {
    return `GitLab (projectId: ${this.options.projectId}, channel: ${this.channel})`;
  }
}
Oi.GitLabProvider = Xw;
var Ii = {};
Object.defineProperty(Ii, "__esModule", { value: !0 });
Ii.KeygenProvider = void 0;
const Sl = me, go = nt, Eo = fe;
class Kw extends Eo.Provider {
  constructor(t, n, r) {
    super({
      ...r,
      isUseMultipleRangeRequest: !1
    }), this.configuration = t, this.updater = n, this.defaultHostname = "api.keygen.sh";
    const i = this.configuration.host || this.defaultHostname;
    this.baseUrl = (0, go.newBaseUrl)(`https://${i}/v1/accounts/${this.configuration.account}/artifacts?product=${this.configuration.product}`);
  }
  get channel() {
    return this.updater.channel || this.configuration.channel || "stable";
  }
  async getLatestVersion() {
    const t = new Sl.CancellationToken(), n = (0, go.getChannelFilename)(this.getCustomChannelName(this.channel)), r = (0, go.newUrlFromBase)(n, this.baseUrl, this.updater.isAddNoCacheQuery);
    try {
      const i = await this.httpRequest(r, {
        Accept: "application/vnd.api+json",
        "Keygen-Version": "1.1"
      }, t);
      return (0, Eo.parseUpdateInfo)(i, n, r);
    } catch (i) {
      throw (0, Sl.newError)(`Unable to find latest version on ${this.toString()}, please ensure release exists: ${i.stack || i.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  resolveFiles(t) {
    return (0, Eo.resolveFiles)(t, this.baseUrl);
  }
  toString() {
    const { account: t, product: n, platform: r } = this.configuration;
    return `Keygen (account: ${t}, product: ${n}, platform: ${r}, channel: ${this.channel})`;
  }
}
Ii.KeygenProvider = Kw;
var Di = {};
Object.defineProperty(Di, "__esModule", { value: !0 });
Di.PrivateGitHubProvider = void 0;
const nn = me, Jw = Te, Qw = ie, bl = Dt, Cl = nt, Zw = Ot, ev = fe;
class tv extends Zw.BaseGitHubProvider {
  constructor(t, n, r, i) {
    super(t, "api.github.com", i), this.updater = n, this.token = r;
  }
  createRequestOptions(t, n) {
    const r = super.createRequestOptions(t, n);
    return r.redirect = "manual", r;
  }
  async getLatestVersion() {
    const t = new nn.CancellationToken(), n = (0, Cl.getChannelFilename)(this.getDefaultChannelName()), r = await this.getLatestVersionInfo(t), i = r.assets.find((a) => a.name === n);
    if (i == null)
      throw (0, nn.newError)(`Cannot find ${n} in the release ${r.html_url || r.name}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND");
    const o = new bl.URL(i.url);
    let s;
    try {
      s = (0, Jw.load)(await this.httpRequest(o, this.configureHeaders("application/octet-stream"), t));
    } catch (a) {
      throw a instanceof nn.HttpError && a.statusCode === 404 ? (0, nn.newError)(`Cannot find ${n} in the latest release artifacts (${o}): ${a.stack || a.message}`, "ERR_UPDATER_CHANNEL_FILE_NOT_FOUND") : a;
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
    const i = (0, Cl.newUrlFromBase)(r, this.baseUrl);
    try {
      const o = JSON.parse(await this.httpRequest(i, this.configureHeaders("application/vnd.github.v3+json"), t));
      if (n) {
        const s = o.filter((a) => !a.draft);
        return s.find((a) => a.prerelease) || s[0];
      } else
        return o;
    } catch (o) {
      throw (0, nn.newError)(`Unable to find latest version on GitHub (${i}), please ensure a production release exists: ${o.stack || o.message}`, "ERR_UPDATER_LATEST_VERSION_NOT_FOUND");
    }
  }
  get basePath() {
    return this.computeGithubBasePath(`/repos/${this.options.owner}/${this.options.repo}/releases`);
  }
  resolveFiles(t) {
    return (0, ev.getFileList)(t).map((n) => {
      const r = Qw.posix.basename(n.url).replace(/ /g, "-"), i = t.assets.find((o) => o != null && o.name === r);
      if (i == null)
        throw (0, nn.newError)(`Cannot find asset "${r}" in: ${JSON.stringify(t.assets, null, 2)}`, "ERR_UPDATER_ASSET_NOT_FOUND");
      return {
        url: new bl.URL(i.url),
        info: n
      };
    });
  }
}
Di.PrivateGitHubProvider = tv;
Object.defineProperty($i, "__esModule", { value: !0 });
$i.isUrlProbablySupportMultiRangeRequests = Tf;
$i.createClient = av;
const jr = me, nv = Ri, $l = gr, rv = Ot, iv = Oi, ov = Ii, sv = Di;
function Tf(e) {
  return !e.includes("s3.amazonaws.com");
}
function av(e, t, n) {
  if (typeof e == "string")
    throw (0, jr.newError)("Please pass PublishConfiguration object", "ERR_UPDATER_INVALID_PROVIDER_CONFIGURATION");
  const r = e.provider;
  switch (r) {
    case "github": {
      const i = e, o = (i.private ? process.env.GH_TOKEN || process.env.GITHUB_TOKEN : null) || i.token;
      return o == null ? new rv.GitHubProvider(i, t, n) : new sv.PrivateGitHubProvider(i, t, o, n);
    }
    case "bitbucket":
      return new nv.BitbucketProvider(e, t, n);
    case "gitlab":
      return new iv.GitLabProvider(e, t, n);
    case "keygen":
      return new ov.KeygenProvider(e, t, n);
    case "s3":
    case "spaces":
      return new $l.GenericProvider({
        provider: "generic",
        url: (0, jr.getS3LikeProviderBaseUrl)(e),
        channel: e.channel || null
      }, t, {
        ...n,
        // https://github.com/minio/minio/issues/5285#issuecomment-350428955
        isUseMultipleRangeRequest: !1
      });
    case "generic": {
      const i = e;
      return new $l.GenericProvider(i, t, {
        ...n,
        isUseMultipleRangeRequest: i.useMultipleRangeRequest !== !1 && Tf(i.url)
      });
    }
    case "custom": {
      const i = e, o = i.updateProvider;
      if (!o)
        throw (0, jr.newError)("Custom provider not specified", "ERR_UPDATER_INVALID_PROVIDER_CONFIGURATION");
      return new o(i, t, n);
    }
    default:
      throw (0, jr.newError)(`Unsupported provider: ${r}`, "ERR_UPDATER_UNSUPPORTED_PROVIDER");
  }
}
var Pi = {}, Er = {}, Cn = {}, Jt = {};
Object.defineProperty(Jt, "__esModule", { value: !0 });
Jt.OperationKind = void 0;
Jt.computeOperations = lv;
var qt;
(function(e) {
  e[e.COPY = 0] = "COPY", e[e.DOWNLOAD = 1] = "DOWNLOAD";
})(qt || (Jt.OperationKind = qt = {}));
function lv(e, t, n) {
  const r = Ol(e.files), i = Ol(t.files);
  let o = null;
  const s = t.files[0], a = [], c = s.name, p = r.get(c);
  if (p == null)
    throw new Error(`no file ${c} in old blockmap`);
  const l = i.get(c);
  let f = 0;
  const { checksumToOffset: h, checksumToOldSize: g } = uv(r.get(c), p.offset, n);
  let y = s.offset;
  for (let E = 0; E < l.checksums.length; y += l.sizes[E], E++) {
    const w = l.sizes[E], v = l.checksums[E];
    let b = h.get(v);
    b != null && g.get(v) !== w && (n.warn(`Checksum ("${v}") matches, but size differs (old: ${g.get(v)}, new: ${w})`), b = void 0), b === void 0 ? (f++, o != null && o.kind === qt.DOWNLOAD && o.end === y ? o.end += w : (o = {
      kind: qt.DOWNLOAD,
      start: y,
      end: y + w
      // oldBlocks: null,
    }, Rl(o, a, v, E))) : o != null && o.kind === qt.COPY && o.end === b ? o.end += w : (o = {
      kind: qt.COPY,
      start: b,
      end: b + w
      // oldBlocks: [checksum]
    }, Rl(o, a, v, E));
  }
  return f > 0 && n.info(`File${s.name === "file" ? "" : " " + s.name} has ${f} changed blocks`), a;
}
const cv = process.env.DIFFERENTIAL_DOWNLOAD_PLAN_BUILDER_VALIDATE_RANGES === "true";
function Rl(e, t, n, r) {
  if (cv && t.length !== 0) {
    const i = t[t.length - 1];
    if (i.kind === e.kind && e.start < i.end && e.start > i.start) {
      const o = [i.start, i.end, e.start, e.end].reduce((s, a) => s < a ? s : a);
      throw new Error(`operation (block index: ${r}, checksum: ${n}, kind: ${qt[e.kind]}) overlaps previous operation (checksum: ${n}):
abs: ${i.start} until ${i.end} and ${e.start} until ${e.end}
rel: ${i.start - o} until ${i.end - o} and ${e.start - o} until ${e.end - o}`);
    }
  }
  t.push(e);
}
function uv(e, t, n) {
  const r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  let o = t;
  for (let s = 0; s < e.checksums.length; s++) {
    const a = e.checksums[s], c = e.sizes[s], p = i.get(a);
    if (p === void 0)
      r.set(a, o), i.set(a, c);
    else if (n.debug != null) {
      const l = p === c ? "(same size)" : `(size: ${p}, this size: ${c})`;
      n.debug(`${a} duplicated in blockmap ${l}, it doesn't lead to broken differential downloader, just corresponding block will be skipped)`);
    }
    o += c;
  }
  return { checksumToOffset: r, checksumToOldSize: i };
}
function Ol(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    t.set(n.name, n);
  return t;
}
Object.defineProperty(Cn, "__esModule", { value: !0 });
Cn.DataSplitter = void 0;
Cn.copyData = Af;
const Hr = me, fv = It, dv = sr, hv = Jt, Go = Buffer.from(`\r
\r
`), Il = Buffer.from(`

`), pv = Go.length - 1, mv = 4, gv = 3;
function Ev(e) {
  const t = e.indexOf(Go), n = e.indexOf(Il);
  return n !== -1 && (t === -1 || n < t) ? { end: n + Il.length, lineFeedOnly: !0 } : t !== -1 ? { end: t + Go.length, lineFeedOnly: !1 } : null;
}
var vt;
(function(e) {
  e[e.INIT = 0] = "INIT", e[e.HEADER = 1] = "HEADER", e[e.BODY = 2] = "BODY";
})(vt || (vt = {}));
function Af(e, t, n, r, i) {
  const o = (0, fv.createReadStream)("", {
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
class yv extends dv.Writable {
  constructor(t, n, r, i, o, s, a, c) {
    super(), this.out = t, this.options = n, this.partIndexToTaskIndex = r, this.partIndexToLength = o, this.finishHandler = s, this.grandTotalBytes = a, this.onProgress = c, this.start = Date.now(), this.nextUpdate = this.start + 1e3, this.transferred = 0, this.delta = 0, this.partIndex = -1, this.headerListTail = null, this.readState = vt.INIT, this.ignoreByteCount = 0, this.remainingPartDataCount = 0, this.actualPartLength = 0, this.boundaryTextLength = i.length, this.boundaryLength = i.length + 4, this.ignoreByteCount = this.boundaryLength - 2;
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
      throw (0, Hr.newError)("Internal error", "ERR_DATA_SPLITTER_BYTE_COUNT_MISMATCH");
    if (this.ignoreByteCount > 0) {
      const r = Math.min(this.ignoreByteCount, t.length);
      this.ignoreByteCount -= r, n = r;
    } else if (this.remainingPartDataCount > 0) {
      const r = Math.min(this.remainingPartDataCount, t.length);
      this.remainingPartDataCount -= r, await this.processPartData(t, 0, r), n = r;
    }
    if (n !== t.length) {
      if (this.readState === vt.HEADER) {
        const r = this.searchHeaderListEnd(t, n);
        if (r === -1)
          return;
        n = r, this.readState = vt.BODY;
      }
      for (; ; ) {
        if (this.readState === vt.BODY)
          this.readState = vt.INIT;
        else {
          this.partIndex++;
          let s = this.partIndexToTaskIndex.get(this.partIndex);
          if (s == null)
            if (this.isFinished)
              s = this.options.end;
            else
              throw (0, Hr.newError)("taskIndex is null", "ERR_DATA_SPLITTER_TASK_INDEX_IS_NULL");
          const a = this.partIndex === 0 ? this.options.start : this.partIndexToTaskIndex.get(this.partIndex - 1) + 1;
          if (a < s)
            await this.copyExistingData(a, s);
          else if (a > s)
            throw (0, Hr.newError)("prevTaskIndex must be < taskIndex", "ERR_DATA_SPLITTER_TASK_INDEX_ASSERT_FAILED");
          if (this.isFinished) {
            this.onPartEnd(), this.finishHandler();
            return;
          }
          if (n = this.searchHeaderListEnd(t, n), n === -1) {
            this.readState = vt.HEADER;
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
        if (s.kind !== hv.OperationKind.COPY) {
          i(new Error("Task kind must be COPY"));
          return;
        }
        Af(s, this.out, this.options.oldFileFd, i, () => {
          t++, o();
        });
      };
      o();
    });
  }
  searchHeaderListEnd(t, n) {
    const r = this.headerListTail, i = r == null ? 0 : r.length, o = r == null ? t.subarray(n) : Buffer.concat([r, t.subarray(n)]), s = Ev(o);
    return s != null ? (this.headerListTail = null, this.boundaryLength = this.boundaryTextLength + (s.lineFeedOnly ? gv : mv), n + s.end - i) : (this.headerListTail = Buffer.from(o.subarray(Math.max(0, o.length - pv))), -1);
  }
  onPartEnd() {
    const t = this.partIndexToLength[this.partIndex - 1];
    if (this.actualPartLength !== t)
      throw (0, Hr.newError)(`Expected length: ${t} differs from actual: ${this.actualPartLength}`, "ERR_DATA_SPLITTER_LENGTH_MISMATCH");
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
Cn.DataSplitter = yv;
var Ni = {};
Object.defineProperty(Ni, "__esModule", { value: !0 });
Ni.executeTasksUsingMultipleRangeRequests = _v;
Ni.checkIsRangesSupported = Wo;
const Vo = me, Dl = Cn, Pl = Jt;
function _v(e, t, n, r, i) {
  const o = (s) => {
    if (s >= t.length) {
      e.fileMetadataBuffer != null && n.write(e.fileMetadataBuffer), n.end();
      return;
    }
    const a = s + 1e3;
    wv(e, {
      tasks: t,
      start: s,
      end: Math.min(t.length, a),
      oldFileFd: r
    }, n, () => o(a), i);
  };
  return o;
}
function wv(e, t, n, r, i) {
  let o = "bytes=", s = 0, a = 0;
  const c = /* @__PURE__ */ new Map(), p = [];
  for (let h = t.start; h < t.end; h++) {
    const g = t.tasks[h];
    g.kind === Pl.OperationKind.DOWNLOAD && (o += `${g.start}-${g.end - 1}, `, c.set(s, h), s++, p.push(g.end - g.start), a += g.end - g.start);
  }
  if (s <= 1) {
    const h = (g) => {
      if (g >= t.end) {
        r();
        return;
      }
      const y = t.tasks[g++];
      if (y.kind === Pl.OperationKind.COPY)
        (0, Dl.copyData)(y, n, t.oldFileFd, i, () => h(g));
      else {
        const E = e.createRequestOptions();
        E.headers.Range = `bytes=${y.start}-${y.end - 1}`;
        const w = e.httpExecutor.createRequest(E, (v) => {
          v.on("error", i), Wo(v, i) && (v.pipe(n, {
            end: !1
          }), v.once("end", () => h(g)));
        });
        e.httpExecutor.addErrorAndTimeoutHandlers(w, i), w.end();
      }
    };
    h(t.start);
    return;
  }
  const l = e.createRequestOptions();
  l.headers.Range = o.substring(0, o.length - 2);
  const f = e.httpExecutor.createRequest(l, (h) => {
    if (!Wo(h, i))
      return;
    const g = (0, Vo.safeGetHeader)(h, "content-type"), y = /^multipart\/.+?\s*;\s*boundary=(?:"([^"]+)"|([^\s";]+))\s*$/i.exec(g);
    if (y == null) {
      i(new Error(`Content-Type "multipart/byteranges" is expected, but got "${g}"`));
      return;
    }
    let E = !1, w = null;
    const v = () => {
      E = !0, w != null && (clearTimeout(w), w = null), r();
    }, b = new Dl.DataSplitter(n, t, c, y[1] || y[2], p, v, a, e.options.onProgress);
    b.on("error", i), h.pipe(b), h.on("end", () => {
      E || (w = setTimeout(() => {
        w = null, !E && (f.abort(), i(new Error("Response ends without calling any handlers")));
      }, 1e4));
    });
  });
  e.httpExecutor.addErrorAndTimeoutHandlers(f, i), f.end();
}
function Wo(e, t) {
  if (e.statusCode >= 400)
    return t((0, Vo.createHttpError)(e)), !1;
  if (e.statusCode !== 206) {
    const n = (0, Vo.safeGetHeader)(e, "accept-ranges");
    if (n == null || n === "none")
      return t(new Error(`Server doesn't support Accept-Ranges (response code ${e.statusCode})`)), !1;
  }
  return !0;
}
var Fi = {};
Object.defineProperty(Fi, "__esModule", { value: !0 });
Fi.ProgressDifferentialDownloadCallbackTransform = void 0;
const vv = sr;
var pn;
(function(e) {
  e[e.COPY = 0] = "COPY", e[e.DOWNLOAD = 1] = "DOWNLOAD";
})(pn || (pn = {}));
class Tv extends vv.Transform {
  constructor(t, n, r) {
    super(), this.progressDifferentialDownloadInfo = t, this.cancellationToken = n, this.onProgress = r, this.start = Date.now(), this.transferred = 0, this.delta = 0, this.expectedBytes = 0, this.index = 0, this.operationType = pn.COPY, this.nextUpdate = this.start + 1e3;
  }
  _transform(t, n, r) {
    if (this.cancellationToken.cancelled) {
      r(new Error("cancelled"), null);
      return;
    }
    if (this.operationType == pn.COPY) {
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
    this.operationType = pn.COPY;
  }
  beginRangeDownload() {
    this.operationType = pn.DOWNLOAD, this.expectedBytes += this.progressDifferentialDownloadInfo.expectedByteCounts[this.index++];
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
Fi.ProgressDifferentialDownloadCallbackTransform = Tv;
Object.defineProperty(Er, "__esModule", { value: !0 });
Er.DifferentialDownloader = void 0;
const Un = me, yo = Pt, Av = It, Sv = Cn, bv = Dt, qr = Jt, Nl = Ni, Cv = Fi;
class $v {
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
    return (0, Un.configureRequestUrl)(this.options.newUrl, t), (0, Un.configureRequestOptions)(t), t;
  }
  doDownload(t, n) {
    if (t.version !== n.version)
      throw new Error(`version is different (${t.version} - ${n.version}), full download is required`);
    const r = this.logger, i = (0, qr.computeOperations)(t, n, r);
    r.debug != null && r.debug(JSON.stringify(i, null, 2));
    let o = 0, s = 0;
    for (const c of i) {
      const p = c.end - c.start;
      c.kind === qr.OperationKind.DOWNLOAD ? o += p : s += p;
    }
    const a = this.blockAwareFileInfo.size;
    if (o + s + (this.fileMetadataBuffer == null ? 0 : this.fileMetadataBuffer.length) !== a)
      throw new Error(`Internal error, size mismatch: downloadSize: ${o}, copySize: ${s}, newSize: ${a}`);
    return r.info(`Full: ${Fl(a)}, To download: ${Fl(o)} (${Math.round(o / (a / 100))}%)`), this.downloadFile(i);
  }
  downloadFile(t) {
    const n = [], r = () => Promise.all(n.map((i) => (0, yo.close)(i.descriptor).catch((o) => {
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
    const r = await (0, yo.open)(this.options.oldFile, "r");
    n.push({ descriptor: r, path: this.options.oldFile });
    const i = await (0, yo.open)(this.options.newFile, "w");
    n.push({ descriptor: i, path: this.options.newFile });
    const o = (0, Av.createWriteStream)(this.options.newFile, { fd: i });
    await new Promise((s, a) => {
      const c = [];
      let p;
      if (!this.options.isUseMultipleRangeRequest && this.options.onProgress) {
        const v = [];
        let b = 0;
        for (const D of t)
          D.kind === qr.OperationKind.DOWNLOAD && (v.push(D.end - D.start), b += D.end - D.start);
        const O = {
          expectedByteCounts: v,
          grandTotal: b
        };
        p = new Cv.ProgressDifferentialDownloadCallbackTransform(O, this.options.cancellationToken, this.options.onProgress), c.push(p);
      }
      const l = new Un.DigestTransform(this.blockAwareFileInfo.sha512);
      l.isValidateOnEnd = !1, c.push(l), o.on("finish", () => {
        o.close(() => {
          n.splice(1, 1);
          try {
            l.validate();
          } catch (v) {
            a(v);
            return;
          }
          s(void 0);
        });
      }), c.push(o);
      let f = null;
      for (const v of c)
        v.on("error", a), f == null ? f = v : f = f.pipe(v);
      const h = c[0];
      let g;
      if (this.options.isUseMultipleRangeRequest) {
        g = (0, Nl.executeTasksUsingMultipleRangeRequests)(this, t, h, r, a), g(0);
        return;
      }
      let y = 0, E = null;
      this.logger.info(`Differential download: ${this.options.newUrl}`);
      const w = this.createRequestOptions();
      w.redirect = "manual", g = (v) => {
        var b, O;
        if (v >= t.length) {
          this.fileMetadataBuffer != null && h.write(this.fileMetadataBuffer), h.end();
          return;
        }
        const D = t[v++];
        if (D.kind === qr.OperationKind.COPY) {
          p && p.beginFileCopy(), (0, Sv.copyData)(D, h, r, a, () => g(v));
          return;
        }
        const H = `bytes=${D.start}-${D.end - 1}`;
        w.headers.range = H, (O = (b = this.logger) === null || b === void 0 ? void 0 : b.debug) === null || O === void 0 || O.call(b, `download range: ${H}`), p && p.beginRangeDownload();
        const W = this.httpExecutor.createRequest(w, (Y) => {
          Y.on("error", a), Y.on("aborted", () => {
            a(new Error("response has been aborted by the server"));
          }), Y.statusCode >= 400 && a((0, Un.createHttpError)(Y)), Y.pipe(h, {
            end: !1
          }), Y.once("end", () => {
            p && p.endRangeDownload(), ++y === 100 ? (y = 0, setTimeout(() => g(v), 1e3)) : g(v);
          });
        });
        W.on("redirect", (Y, J, U) => {
          this.logger.info(`Redirect to ${Rv(U)}`), E = U, (0, Un.configureRequestUrl)(new bv.URL(E), w), W.followRedirect();
        }), this.httpExecutor.addErrorAndTimeoutHandlers(W, a), W.end();
      }, g(0);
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
        (0, Nl.checkIsRangesSupported)(s, i) && (s.on("error", i), s.on("aborted", () => {
          i(new Error("response has been aborted by the server"));
        }), s.on("data", n), s.on("end", () => r()));
      });
      this.httpExecutor.addErrorAndTimeoutHandlers(o, i), o.end();
    });
  }
}
Er.DifferentialDownloader = $v;
function Fl(e, t = " KB") {
  return new Intl.NumberFormat("en").format((e / 1024).toFixed(2)) + t;
}
function Rv(e) {
  const t = e.indexOf("?");
  return t < 0 ? e : e.substring(0, t);
}
Object.defineProperty(Pi, "__esModule", { value: !0 });
Pi.GenericDifferentialDownloader = void 0;
const Ov = Er;
class Iv extends Ov.DifferentialDownloader {
  download(t, n) {
    return this.doDownload(t, n);
  }
}
Pi.GenericDifferentialDownloader = Iv;
var Nt = {};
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
})(Nt);
Object.defineProperty(Ct, "__esModule", { value: !0 });
Ct.NoOpLogger = Ct.AppUpdater = void 0;
const Oe = me, Dv = ar, Pv = fi, Nv = ic, je = Pt, Fv = Te, _o = wi, Ge = ie, Bt = pf, xl = mr, xv = Ci, Ll = mf, Lv = gr, wo = $i, vo = sc, Uv = Pi, rn = Nt;
class $s extends Nv.EventEmitter {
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
        throw (0, Oe.newError)(`Channel must be a string, but got: ${t}`, "ERR_UPDATER_INVALID_CHANNEL");
      if (t.length === 0)
        throw (0, Oe.newError)("Channel must be not an empty string", "ERR_UPDATER_INVALID_CHANNEL");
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
    return (0, Ll.getNetSession)();
  }
  /**
   * The logger. You can pass [electron-log](https://github.com/megahertz/electron-log), [winston](https://github.com/winstonjs/winston) or another logger with the following interface: `{ info(), warn(), error() }`.
   * Set it to `null` if you would like to disable a logging feature.
   */
  get logger() {
    return this._logger;
  }
  set logger(t) {
    this._logger = t ?? new Sf();
  }
  // noinspection JSUnusedGlobalSymbols
  /**
   * test only
   * @private
   */
  set updateConfigPath(t) {
    this.clientPromise = null, this._appUpdateConfigPath = t, this.configOnDisk = new _o.Lazy(() => this.loadUpdateConfig());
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
    super(), this.autoDownload = !0, this.autoInstallOnAppQuit = !0, this.autoRunAppAfterInstall = !0, this.allowPrerelease = !1, this.fullChangelog = !1, this.allowDowngrade = !1, this.disableWebInstaller = !1, this.disableDifferentialDownload = !1, this.forceDevUpdateConfig = !1, this.previousBlockmapBaseUrlOverride = null, this._channel = null, this.downloadedUpdateHelper = null, this.requestHeaders = null, this._logger = console, this.signals = new rn.UpdaterSignal(this), this._appUpdateConfigPath = null, this._isUpdateSupported = (o) => this.checkIfUpdateSupported(o), this._isUserWithinRollout = (o) => this.isStagingMatch(o), this.clientPromise = null, this.stagingUserIdPromise = new _o.Lazy(() => this.getOrCreateStagingUserId()), this.configOnDisk = new _o.Lazy(() => this.loadUpdateConfig()), this.checkForUpdatesPromise = null, this.downloadPromise = null, this.updateInfoAndProvider = null, this._testOnlyOptions = null, this.on("error", (o) => {
      this._logger.error(`Error: ${o.stack || o.message}`);
    }), n == null ? (this.app = new xv.ElectronAppAdapter(), this.httpExecutor = new Ll.ElectronHttpExecutor((o, s) => this.emit("login", o, s))) : (this.app = n, this.httpExecutor = null);
    const r = this.app.version, i = (0, Bt.parse)(r);
    if (i == null)
      throw (0, Oe.newError)(`App version is not a valid semver version: "${r}"`, "ERR_UPDATER_INVALID_VERSION");
    this.currentVersion = i, this.allowPrerelease = kv(i), t != null && (this.setFeedURL(t), typeof t != "string" && t.requestHeaders && (this.requestHeaders = t.requestHeaders));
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
    typeof t == "string" ? r = new Lv.GenericProvider({ provider: "generic", url: t }, this, {
      ...n,
      isUseMultipleRangeRequest: (0, wo.isUrlProbablySupportMultiRangeRequests)(t)
    }) : r = (0, wo.createClient)(t, this, n), this.clientPromise = Promise.resolve(r);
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
      const r = $s.formatDownloadNotification(n.updateInfo.version, this.app.name, t);
      new Vt.Notification(r).show();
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
    const i = await this.stagingUserIdPromise.value, s = Oe.UUID.parse(i).readUInt32BE(12) / 4294967295;
    return this._logger.info(`Staging percentage: ${r}, percentage: ${s}, user id: ${i}`), s < r;
  }
  computeFinalHeaders(t) {
    return this.requestHeaders != null && Object.assign(t, this.requestHeaders), t;
  }
  async isUpdateAvailable(t) {
    const n = (0, Bt.parse)(t.version);
    if (n == null)
      throw (0, Oe.newError)(`This file could not be downloaded, or the latest version (from update server) does not have a valid semver version: "${t.version}"`, "ERR_UPDATER_INVALID_VERSION");
    const r = this.currentVersion;
    if ((0, Bt.eq)(n, r) || !await Promise.resolve(this.isUpdateSupported(t)) || !await Promise.resolve(this.isUserWithinRollout(t)))
      return !1;
    const o = (0, Bt.gt)(n, r), s = (0, Bt.lt)(n, r);
    return o ? !0 : this.allowDowngrade && s;
  }
  checkIfUpdateSupported(t) {
    const n = t == null ? void 0 : t.minimumSystemVersion, r = (0, Pv.release)();
    if (n)
      try {
        if ((0, Bt.lt)(r, n))
          return this._logger.info(`Current OS version ${r} is less than the minimum OS version required ${n} for version ${r}`), !1;
      } catch (i) {
        this._logger.warn(`Failed to compare current OS version(${r}) with minimum OS version(${n}): ${(i.message || i).toString()}`);
      }
    return !0;
  }
  async getUpdateInfoAndProvider() {
    await this.app.whenReady(), this.clientPromise == null && (this.clientPromise = this.configOnDisk.value.then((r) => (0, wo.createClient)(r, this, this.createProviderRuntimeOptions())));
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
    const r = new Oe.CancellationToken();
    return {
      isUpdateAvailable: !0,
      versionInfo: n,
      updateInfo: n,
      cancellationToken: r,
      downloadPromise: this.autoDownload ? this.downloadUpdate(r) : null
    };
  }
  onUpdateAvailable(t) {
    this._logger.info(`Found version ${t.version} (url: ${(0, Oe.asArray)(t.files).map((n) => n.url).join(", ")})`), this.emit("update-available", t);
  }
  /**
   * Start downloading update manually. You can use this method if `autoDownload` option is set to `false`.
   * @returns {Promise<Array<string>>} Paths to downloaded files.
   */
  downloadUpdate(t = new Oe.CancellationToken()) {
    const n = this.updateInfoAndProvider;
    if (n == null) {
      const i = new Error("Please check update first");
      return this.dispatchError(i), Promise.reject(i);
    }
    if (this.downloadPromise != null)
      return this._logger.info("Downloading update (already in progress)"), this.downloadPromise.then(Ul);
    this._logger.info(`Downloading update from ${(0, Oe.asArray)(n.info.files).map((i) => i.url).join(", ")}`);
    const r = (i) => {
      if (!(i instanceof Oe.CancellationError))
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
    }), this.downloadPromise.then(Ul);
  }
  dispatchError(t) {
    this.emit("error", t, (t.stack || t).toString());
  }
  dispatchUpdateDownloaded(t) {
    this.emit(rn.UPDATE_DOWNLOADED, t);
  }
  async loadUpdateConfig() {
    return this._appUpdateConfigPath == null && (this._appUpdateConfigPath = this.app.appUpdateConfigPath), (0, Fv.load)(await (0, je.readFile)(this._appUpdateConfigPath, "utf-8"));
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
      const r = await (0, je.readFile)(t, "utf-8");
      if (Oe.UUID.check(r))
        return r;
      this._logger.warn(`Staging user id file exists, but content was invalid: ${r}`);
    } catch (r) {
      r.code !== "ENOENT" && this._logger.warn(`Couldn't read staging user ID, creating a blank one: ${r}`);
    }
    const n = Oe.UUID.v5((0, Dv.randomBytes)(4096), Oe.UUID.OID);
    this._logger.info(`Generated new staging user ID: ${n}`);
    try {
      await (0, je.outputFile)(t, n);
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
      r.debug != null && r.debug(`updater cache dir: ${i}`), t = new xl.DownloadedUpdateHelper(i), this.downloadedUpdateHelper = t;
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
    this.listenerCount(rn.DOWNLOAD_PROGRESS) > 0 && (r.onProgress = (D) => this.emit(rn.DOWNLOAD_PROGRESS, D));
    const i = t.downloadUpdateOptions.updateInfoAndProvider.info, o = i.version, s = n.packageInfo;
    function a() {
      const D = decodeURIComponent(t.fileInfo.url.pathname);
      return D.toLowerCase().endsWith(`.${t.fileExtension.toLowerCase()}`) ? Ge.basename(D) : Ge.basename(t.fileInfo.info.url);
    }
    const c = await this.getOrCreateDownloadHelper(), p = c.cacheDirForPendingUpdate;
    await (0, je.mkdir)(p, { recursive: !0 });
    const l = a();
    let f = Ge.join(p, l);
    const h = s == null ? null : Ge.join(p, `package-${o}${Ge.extname(s.path) || ".7z"}`), g = Ge.join(p, "current.blockmap"), y = Ge.join(c.cacheDir, "current.blockmap"), E = async (D) => (await c.setDownloadedFile(f, h, i, n, l, D), await t.done({
      ...i,
      downloadedFile: f
    }), await (0, je.pathExists)(g) ? await (0, je.copyFile)(g, y) : t.downloadUpdateOptions.disableDifferentialDownload || await (0, je.remove)(y), h == null ? { updateFile: f } : { updateFile: f, packageFile: h }), w = this._logger, v = await c.validateDownloadedPath(f, i, n, w);
    if (v != null)
      return f = v, await E(!1);
    const b = async () => (await c.clear().catch(() => {
    }), await (0, je.unlink)(f).catch(() => {
    }));
    await (0, je.remove)(g);
    const O = await (0, xl.createTempUpdateFile)(`temp-${l}`, p, w);
    try {
      await t.task(O, r, h, b), await (0, Oe.retry)(() => (0, je.rename)(O, f), {
        retries: 60,
        interval: 500,
        shouldRetry: (D) => D instanceof Error && /^EBUSY:/.test(D.message) ? !0 : (w.warn(`Cannot rename temp file to final file: ${D.message || D.stack}`), !1)
      });
    } catch (D) {
      throw await b(), D instanceof Oe.CancellationError ? (w.info("cancelled"), this.emit("update-cancelled", i)) : D.code === "ERR_CHECKSUM_MISMATCH" && w.warn(`sha512 checksum mismatch after full download of ${l}: the downloaded file is corrupted or the published update metadata does not match the uploaded file`), D;
    }
    return w.info(`New version ${o} has been downloaded to ${f}`), await E(!0);
  }
  async differentialDownloadInstaller(t, n, r, i, o) {
    let s = !1;
    try {
      if (this._testOnlyOptions != null && !this._testOnlyOptions.isUseDifferentialDownload)
        return !0;
      const a = n.updateInfoAndProvider.provider, c = await a.getBlockMapFiles(t.url, this.app.version, n.updateInfoAndProvider.info.version, this.previousBlockmapBaseUrlOverride);
      this._logger.info(`Download block maps (old: "${c[0]}", new: ${c[1]})`);
      const p = async (E) => {
        const w = await this.httpExecutor.downloadToBuffer(E, {
          headers: n.requestHeaders,
          cancellationToken: n.cancellationToken
        });
        if (w == null || w.length === 0)
          throw new Error(`Blockmap "${E.href}" is empty`);
        try {
          return JSON.parse((0, vo.gunzipSync)(w).toString());
        } catch (v) {
          throw new Error(`Cannot parse blockmap "${E.href}", error: ${v}`);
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
      this.listenerCount(rn.DOWNLOAD_PROGRESS) > 0 && (l.onProgress = (E) => this.emit(rn.DOWNLOAD_PROGRESS, E));
      const f = async (E, w) => {
        const v = Ge.join(w, "current.blockmap");
        await (0, je.outputFile)(v, (0, vo.gzipSync)(JSON.stringify(E)));
      }, h = async (E) => {
        const w = Ge.join(E, "current.blockmap");
        try {
          if (await (0, je.pathExists)(w))
            return JSON.parse((0, vo.gunzipSync)(await (0, je.readFile)(w)).toString());
        } catch (v) {
          this._logger.warn(`Cannot parse blockmap "${w}", error: ${v}`);
        }
        return null;
      }, g = await p(c[1]);
      await f(g, this.downloadedUpdateHelper.cacheDirForPendingUpdate);
      let y = await h(this.downloadedUpdateHelper.cacheDir);
      return s = y != null, y == null && (this._logger.info(`No cached blockmap for the old installer, downloading it from "${c[0]}"`), y = await p(c[0])), await new Uv.GenericDifferentialDownloader(t.info, this.httpExecutor, l).download(y, g), !1;
    } catch (a) {
      if (a.code === "ERR_CHECKSUM_MISMATCH" && this._logger.warn(`sha512 checksum mismatch after differential download (old blockmap ${s ? "was read from the local cache" : "was downloaded from the server"}): cached "${o}" is likely out of sync with the old blockmap, e.g. because one of them was replaced or evicted independently of the other`), this._logger.error(`Cannot download differentially, fallback to full download: ${a.stack || a}`), this._testOnlyOptions != null)
        throw a;
      return !0;
    }
  }
}
Ct.AppUpdater = $s;
function kv(e) {
  const t = (0, Bt.prerelease)(e);
  return t != null && t.length > 0;
}
class Sf {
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
Ct.NoOpLogger = Sf;
function Ul({ updateFile: e, packageFile: t }) {
  return t == null ? [e] : [e, t];
}
Object.defineProperty(Xt, "__esModule", { value: !0 });
Xt.BaseUpdater = void 0;
const kl = ui, To = ie, Mv = Ct;
class Bv extends Mv.AppUpdater {
  constructor(t, n) {
    super(t, n), this.quitAndInstallCalled = !1, this.quitHandlerAdded = !1;
  }
  quitAndInstall(t = !1, n = !1) {
    this._logger.info("Install on explicit quitAndInstall"), this.install(t, t ? n : this.autoRunAppAfterInstall) ? setImmediate(() => {
      Vt.autoUpdater.emit("before-quit-for-update"), this.app.quit();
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
    return t.split(To.delimiter).filter((n) => To.isAbsolute(n)).join(To.delimiter);
  }
  spawnSyncLog(t, n = [], r = {}) {
    var i;
    this._logger.info(`Executing: ${t} with args: ${n}`);
    const o = { ...process.env, ...r }, s = (0, kl.spawnSync)(t, n, {
      env: { ...o, PATH: this.sanitizeEnvPath((i = o.PATH) !== null && i !== void 0 ? i : "") },
      encoding: "utf-8",
      shell: !0
    }), { error: a, status: c, stdout: p, stderr: l } = s;
    if (a != null)
      throw this._logger.error(l), a;
    if (c != null && c !== 0)
      throw this._logger.error(l), new Error(`Command ${t} exited with code ${c}`);
    return p.trim();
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
        const a = { stdio: i, env: r, detached: !0 }, c = (0, kl.spawn)(t, n, a);
        c.on("error", (p) => {
          s(p);
        }), c.unref(), c.pid !== void 0 && o(!0);
      } catch (a) {
        s(a);
      }
    });
  }
}
Xt.BaseUpdater = Bv;
var er = {}, yr = {};
Object.defineProperty(yr, "__esModule", { value: !0 });
yr.FileWithEmbeddedBlockMapDifferentialDownloader = void 0;
const on = Pt, jv = Er, Hv = sc;
class qv extends jv.DifferentialDownloader {
  async download() {
    const t = this.blockAwareFileInfo, n = t.size, r = n - (t.blockMapSize + 4);
    this.fileMetadataBuffer = await this.readRemoteBytes(r, n - 1);
    const i = bf(this.fileMetadataBuffer.slice(0, this.fileMetadataBuffer.length - 4));
    await this.doDownload(await Gv(this.options.oldFile), i);
  }
}
yr.FileWithEmbeddedBlockMapDifferentialDownloader = qv;
function bf(e) {
  return JSON.parse((0, Hv.inflateRawSync)(e).toString());
}
async function Gv(e) {
  const t = await (0, on.open)(e, "r");
  try {
    const n = (await (0, on.fstat)(t)).size, r = Buffer.allocUnsafe(4);
    await (0, on.read)(t, r, 0, r.length, n - r.length);
    const i = Buffer.allocUnsafe(r.readUInt32BE(0));
    return await (0, on.read)(t, i, 0, i.length, n - r.length - i.length), await (0, on.close)(t), bf(i);
  } catch (n) {
    throw await (0, on.close)(t), n;
  }
}
Object.defineProperty(er, "__esModule", { value: !0 });
er.AppImageUpdater = void 0;
const Ao = me, Ml = ui, Vv = Pt, Wv = It, sn = ie, Yv = Xt, zv = yr, Xv = fe, Bl = Nt;
class Kv extends Yv.BaseUpdater {
  constructor(t, n) {
    super(t, n);
  }
  isUpdaterActive() {
    return process.env.APPIMAGE == null && !this.forceDevUpdateConfig ? (process.env.SNAP == null ? this._logger.warn("APPIMAGE env is not defined, current application is not an AppImage") : this._logger.info("SNAP env is defined, updater is disabled"), !1) : super.isUpdaterActive();
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, Xv.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "AppImage", ["rpm", "deb", "pacman"]);
    return this.executeDownload({
      fileExtension: "AppImage",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        const s = process.env.APPIMAGE;
        if (s == null)
          throw (0, Ao.newError)("APPIMAGE env is not defined", "ERR_UPDATER_OLD_FILE_NOT_FOUND");
        (t.disableDifferentialDownload || await this.downloadDifferential(r, s, i, n, t)) && await this.httpExecutor.download(r.url, i, o), await (0, Vv.chmod)(i, 493);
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
      return this.listenerCount(Bl.DOWNLOAD_PROGRESS) > 0 && (s.onProgress = (a) => this.emit(Bl.DOWNLOAD_PROGRESS, a)), await new zv.FileWithEmbeddedBlockMapDifferentialDownloader(t.info, this.httpExecutor, s).download(), !1;
    } catch (s) {
      return this._logger.error(`Cannot download differentially, fallback to full download: ${s.stack || s}`), process.platform === "linux";
    }
  }
  doInstall(t) {
    const n = process.env.APPIMAGE;
    if (n == null)
      throw (0, Ao.newError)("APPIMAGE env is not defined", "ERR_UPDATER_OLD_FILE_NOT_FOUND");
    if (!sn.isAbsolute(n) || n.includes("\0"))
      throw (0, Ao.newError)(`APPIMAGE env is not a valid absolute path: "${n}"`, "ERR_UPDATER_OLD_FILE_NOT_FOUND");
    (0, Wv.unlinkSync)(n);
    let r;
    const i = sn.basename(n), o = this.installerPath;
    if (o == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    sn.basename(o) === i || !/\d+\.\d+\.\d+/.test(i) ? r = n : r = sn.join(sn.dirname(n), sn.basename(o)), (0, Ml.execFileSync)("mv", ["-f", o, r]), r !== n && this.emit("appimage-filename-updated", r);
    const s = {
      ...process.env,
      APPIMAGE_SILENT_INSTALL: "true"
    };
    return t.isForceRunAfter ? this.spawnLog(r, [], s) : (s.APPIMAGE_EXIT_AFTER_INSTALL = "true", (0, Ml.execFileSync)(r, [], { env: s })), !0;
  }
}
er.AppImageUpdater = Kv;
var tr = {}, $n = {};
Object.defineProperty($n, "__esModule", { value: !0 });
$n.LinuxUpdater = void 0;
const Jv = Xt, Qv = /^[a-zA-Z0-9_-]+$/;
class Zv extends Jv.BaseUpdater {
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
    i && (Qv.test(i) ? r = [i] : this._logger.warn(`ELECTRON_BUILDER_LINUX_PACKAGE_MANAGER "${i}" contains unsafe characters. Ignoring override.`));
    for (const a of r)
      if (this.hasCommand(a))
        return a;
    const o = i ? `ELECTRON_BUILDER_LINUX_PACKAGE_MANAGER override "${i}", ` : "", s = t[0];
    return this._logger.warn(`No package manager found in the list: ${o}${t.join(", ")}. Utilizing default: ${s}`), s;
  }
}
$n.LinuxUpdater = Zv;
Object.defineProperty(tr, "__esModule", { value: !0 });
tr.DebUpdater = void 0;
const eT = fe, jl = Nt, tT = $n;
class Rs extends tT.LinuxUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, eT.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "deb", ["AppImage", "rpm", "pacman"]);
    return this.executeDownload({
      fileExtension: "deb",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        this.listenerCount(jl.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(jl.DOWNLOAD_PROGRESS, s)), await this.httpExecutor.download(r.url, i, o);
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
      Rs.installWithCommandRunner(i, n, this.runCommandWithSudoIfNeeded.bind(this), this._logger);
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
tr.DebUpdater = Rs;
var nr = {};
Object.defineProperty(nr, "__esModule", { value: !0 });
nr.PacmanUpdater = void 0;
const Hl = Nt, nT = fe, rT = $n;
class Os extends rT.LinuxUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, nT.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "pacman", ["AppImage", "deb", "rpm"]);
    return this.executeDownload({
      fileExtension: "pacman",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        this.listenerCount(Hl.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(Hl.DOWNLOAD_PROGRESS, s)), await this.httpExecutor.download(r.url, i, o);
      }
    });
  }
  doInstall(t) {
    const n = this.installerPath;
    if (n == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    try {
      Os.installWithCommandRunner(n, this.runCommandWithSudoIfNeeded.bind(this), this._logger);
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
nr.PacmanUpdater = Os;
var rr = {};
Object.defineProperty(rr, "__esModule", { value: !0 });
rr.RpmUpdater = void 0;
const ql = Nt, iT = fe, oT = $n;
class Is extends oT.LinuxUpdater {
  constructor(t, n) {
    super(t, n);
  }
  /*** @private */
  doDownloadUpdate(t) {
    const n = t.updateInfoAndProvider.provider, r = (0, iT.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "rpm", ["AppImage", "deb", "pacman"]);
    return this.executeDownload({
      fileExtension: "rpm",
      fileInfo: r,
      downloadUpdateOptions: t,
      task: async (i, o) => {
        this.listenerCount(ql.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(ql.DOWNLOAD_PROGRESS, s)), await this.httpExecutor.download(r.url, i, o);
      }
    });
  }
  doInstall(t) {
    const n = this.installerPath;
    if (n == null)
      return this.dispatchError(new Error("No update filepath provided, can't quit and install")), !1;
    const r = ["zypper", "dnf", "yum", "rpm"], i = this.detectPackageManager(r);
    try {
      Is.installWithCommandRunner(i, n, this.runCommandWithSudoIfNeeded.bind(this), this._logger);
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
rr.RpmUpdater = Is;
var ir = {};
Object.defineProperty(ir, "__esModule", { value: !0 });
ir.MacUpdater = void 0;
const Gl = me, So = Pt, sT = It, Vl = ie, aT = xd, lT = Ct, cT = fe, Wl = ui, Yl = ar;
class Ds extends lT.AppUpdater {
  constructor(t, n) {
    super(t, n), this.nativeUpdater = Vt.autoUpdater, this.squirrelDownloadedUpdate = !1, this.nativeUpdater.on("error", (r) => {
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
      this.debug("Checking for macOS Rosetta environment"), o = (0, Wl.execFileSync)("sysctl", [i], { encoding: "utf8" }).includes(`${i}: 1`), r.info(`Checked for macOS Rosetta environment (isRosetta=${o})`);
    } catch (l) {
      r.warn(`sysctl shell command to check for macOS Rosetta environment failed: ${l}`);
    }
    let s = !1;
    try {
      this.debug("Checking for arm64 in uname");
      const f = (0, Wl.execFileSync)("uname", ["-a"], { encoding: "utf8" }).includes("ARM");
      r.info(`Checked 'uname -a': arm64=${f}`), s = s || f;
    } catch (l) {
      r.warn(`uname shell command to check for arm64 failed: ${l}`);
    }
    s = s || process.arch === "arm64" || o, n = Ds.filterFilesForArch(n, s);
    const a = (0, cT.findFile)(n, "zip", ["pkg", "dmg"]);
    if (a == null)
      throw (0, Gl.newError)(`ZIP file not provided: ${(0, Gl.safeStringifyJson)(n)}`, "ERR_UPDATER_ZIP_FILE_NOT_FOUND");
    const c = t.updateInfoAndProvider.provider, p = "update.zip";
    return this.executeDownload({
      fileExtension: "zip",
      fileInfo: a,
      downloadUpdateOptions: t,
      task: async (l, f) => {
        const h = Vl.join(this.downloadedUpdateHelper.cacheDir, p), g = () => (0, So.pathExistsSync)(h) ? !t.disableDifferentialDownload : (r.info("Unable to locate previous update.zip for differential download (is this first install?), falling back to full download"), !1);
        let y = !0;
        g() && (y = await this.differentialDownloadInstaller(a, t, l, c, p)), y && await this.httpExecutor.download(a.url, l, f);
      },
      done: async (l) => {
        if (!t.disableDifferentialDownload)
          try {
            const f = Vl.join(this.downloadedUpdateHelper.cacheDir, p);
            await (0, So.copyFile)(l.downloadedFile, f);
          } catch (f) {
            this._logger.warn(`Unable to copy file for caching for future differential downloads: ${f.message}`);
          }
        return this.updateDownloaded(a, l);
      }
    });
  }
  async updateDownloaded(t, n) {
    var r;
    const i = n.downloadedFile, o = (r = t.info.size) !== null && r !== void 0 ? r : (await (0, So.stat)(i)).size, s = this._logger, a = `fileToProxy=${t.url.href}`;
    this.closeServerIfExists(), this.debug(`Creating proxy server for native Squirrel.Mac (${a})`), this.server = (0, aT.createServer)(), this.debug(`Proxy server for native Squirrel.Mac is created (${a})`), this.server.on("close", () => {
      s.info(`Proxy server for native Squirrel.Mac is closed (${a})`);
    });
    const c = (p) => {
      const l = p.address();
      return typeof l == "string" ? l : `http://127.0.0.1:${l == null ? void 0 : l.port}`;
    };
    return await new Promise((p, l) => {
      const f = (0, Yl.randomBytes)(64).toString("base64").replace(/\//g, "_").replace(/\+/g, "-"), h = Buffer.from(`autoupdater:${f}`, "ascii"), g = `/${(0, Yl.randomBytes)(64).toString("hex")}.zip`;
      this.server.on("request", (y, E) => {
        const w = y.url;
        if (s.info(`${w} requested`), w === "/") {
          if (!y.headers.authorization || y.headers.authorization.indexOf("Basic ") === -1) {
            E.statusCode = 401, E.statusMessage = "Invalid Authentication Credentials", E.end(), s.warn("No authenthication info");
            return;
          }
          const O = y.headers.authorization.split(" ")[1], D = Buffer.from(O, "base64").toString("ascii"), [H, W] = D.split(":");
          if (H !== "autoupdater" || W !== f) {
            E.statusCode = 401, E.statusMessage = "Invalid Authentication Credentials", E.end(), s.warn("Invalid authenthication credentials");
            return;
          }
          const Y = Buffer.from(`{ "url": "${c(this.server)}${g}" }`);
          E.writeHead(200, { "Content-Type": "application/json", "Content-Length": Y.length }), E.end(Y);
          return;
        }
        if (!w.startsWith(g)) {
          s.warn(`${w} requested, but not supported`), E.writeHead(404), E.end();
          return;
        }
        s.info(`${g} requested by Squirrel.Mac, pipe ${i}`);
        let v = !1;
        E.on("finish", () => {
          v || (this.nativeUpdater.removeListener("error", l), p([]));
        });
        const b = (0, sT.createReadStream)(i);
        b.on("error", (O) => {
          try {
            E.end();
          } catch (D) {
            s.warn(`cannot end response: ${D}`);
          }
          v = !0, this.nativeUpdater.removeListener("error", l), l(new Error(`Cannot pipe "${i}": ${O}`));
        }), E.writeHead(200, {
          "Content-Type": "application/zip",
          "Content-Length": o
        }), b.pipe(E);
      }), this.debug(`Proxy server for native Squirrel.Mac is starting to listen (${a})`), this.server.listen(0, "127.0.0.1", () => {
        this.debug(`Proxy server for native Squirrel.Mac is listening (address=${c(this.server)}, ${a})`), this.nativeUpdater.setFeedURL({
          url: c(this.server),
          headers: {
            "Cache-Control": "no-cache",
            Authorization: `Basic ${h.toString("base64")}`
          }
        }), this.dispatchUpdateDownloaded(n), this.autoInstallOnAppQuit ? (this.nativeUpdater.once("error", l), this.nativeUpdater.checkForUpdates()) : p([]);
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
ir.MacUpdater = Ds;
var or = {}, Ps = {};
Object.defineProperty(Ps, "__esModule", { value: !0 });
Ps.verifySignature = fT;
const zl = me, Cf = ui, uT = fi, Xl = ie;
function $f(e, t) {
  return ['set "PSModulePath=" & chcp 65001 >NUL & powershell.exe', ["-NoProfile", "-NonInteractive", "-InputFormat", "None", "-Command", e], {
    shell: !0,
    timeout: t
  }];
}
function fT(e, t, n) {
  return new Promise((r, i) => {
    const o = t.replace(/'/g, "''");
    n.info(`Verifying signature ${o}`), (0, Cf.execFile)(...$f(`"Get-AuthenticodeSignature -LiteralPath '${o}' | ConvertTo-Json -Compress"`, 20 * 1e3), (s, a, c) => {
      var p;
      try {
        if (s != null || c) {
          bo(n, s, c, i), r(null);
          return;
        }
        const l = dT(a);
        if (l.Status === 0) {
          try {
            const y = Xl.normalize(l.Path), E = Xl.normalize(t);
            if (n.info(`LiteralPath: ${y}. Update Path: ${E}`), y !== E) {
              bo(n, new Error(`LiteralPath of ${y} is different than ${E}`), c, i), r(null);
              return;
            }
          } catch (y) {
            n.warn(`Unable to verify LiteralPath of update asset due to missing data.Path. Skipping this step of validation. Message: ${(p = y.message) !== null && p !== void 0 ? p : y.stack}`);
          }
          const h = (0, zl.parseDn)(l.SignerCertificate.Subject);
          let g = !1;
          for (const y of e) {
            const E = (0, zl.parseDn)(y);
            if (E.size ? g = Array.from(E.keys()).every((v) => E.get(v) === h.get(v)) : y === h.get("CN") && (n.warn(`Signature validated using only CN ${y}. Please add your full Distinguished Name (DN) to publisherNames configuration`), g = !0), g) {
              r(null);
              return;
            }
          }
        }
        const f = `publisherNames: ${e.join(" | ")}, raw info: ` + JSON.stringify(l, (h, g) => h === "RawData" ? void 0 : g, 2);
        n.warn(`Sign verification failed, installer signed with incorrect certificate: ${f}`), r(f);
      } catch (l) {
        bo(n, l, null, i), r(null);
        return;
      }
    });
  });
}
function dT(e) {
  const t = JSON.parse(e);
  delete t.PrivateKey, delete t.IsOSBinary, delete t.SignatureType;
  const n = t.SignerCertificate;
  return n != null && (delete n.Archived, delete n.Extensions, delete n.Handle, delete n.HasPrivateKey, delete n.SubjectName), t;
}
function bo(e, t, n, r) {
  if (hT()) {
    e.warn(`Cannot execute Get-AuthenticodeSignature: ${t || n}. Ignoring signature validation due to unsupported powershell version. Please upgrade to powershell 3 or higher.`);
    return;
  }
  try {
    (0, Cf.execFileSync)(...$f("ConvertTo-Json test", 10 * 1e3));
  } catch (i) {
    e.warn(`Cannot execute ConvertTo-Json: ${i.message}. Ignoring signature validation due to unsupported powershell version. Please upgrade to powershell 3 or higher.`);
    return;
  }
  t != null && r(t), n && r(new Error(`Cannot execute Get-AuthenticodeSignature, stderr: ${n}. Failing signature validation due to unknown stderr.`));
}
function hT() {
  const e = uT.release();
  return e.startsWith("6.") && !e.startsWith("6.3");
}
Object.defineProperty(or, "__esModule", { value: !0 });
or.NsisUpdater = void 0;
const Gr = me, Kl = ie, pT = Xt, mT = yr, Jl = Nt, gT = fe, ET = Pt, yT = Ps, Ql = Dt;
class _T extends pT.BaseUpdater {
  constructor(t, n) {
    super(t, n), this._verifyUpdateCodeSignature = (r, i) => (0, yT.verifySignature)(r, i, this._logger);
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
    const n = t.updateInfoAndProvider.provider, r = (0, gT.findFile)(n.resolveFiles(t.updateInfoAndProvider.info), "exe");
    return this.executeDownload({
      fileExtension: "exe",
      downloadUpdateOptions: t,
      fileInfo: r,
      task: async (i, o, s, a) => {
        const c = r.packageInfo, p = c != null && s != null;
        if (p && t.disableWebInstaller)
          throw (0, Gr.newError)(`Unable to download new version ${t.updateInfoAndProvider.info.version}. Web Installers are disabled`, "ERR_UPDATER_WEB_INSTALLER_DISABLED");
        !p && !t.disableWebInstaller && this._logger.warn("disableWebInstaller is set to false, you should set it to true if you do not plan on using a web installer. This will default to true in a future version."), (p || t.disableDifferentialDownload || await this.differentialDownloadInstaller(r, t, i, n, Gr.CURRENT_APP_INSTALLER_FILE_NAME)) && await this.httpExecutor.download(r.url, i, o);
        const l = await this.verifySignature(i);
        if (l != null)
          throw await a(), (0, Gr.newError)(`New version ${t.updateInfoAndProvider.info.version} is not signed by the application owner: ${l}`, "ERR_UPDATER_INVALID_SIGNATURE");
        if (p && await this.differentialDownloadWebPackage(t, c, s, n))
          try {
            await this.httpExecutor.download(new Ql.URL(c.path), s, {
              headers: t.requestHeaders,
              cancellationToken: t.cancellationToken,
              sha512: c.sha512
            });
          } catch (f) {
            try {
              await (0, ET.unlink)(s);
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
      this.spawnLog(Kl.join(process.resourcesPath, "elevate.exe"), [n].concat(r)).catch((s) => this.dispatchError(s));
    };
    return t.isAdminRightsRequired ? (this._logger.info("isAdminRightsRequired is set to true, run installer using elevate.exe"), o(), !0) : (this.spawnLog(n, r).catch((s) => {
      const a = s.code;
      this._logger.info(`Cannot run installer: error code: ${a}, error message: "${s.message}", will be executed again using elevate if EACCES, and will try to use electron.shell.openItem if ENOENT`), a === "UNKNOWN" || a === "EACCES" ? o() : a === "ENOENT" ? Vt.shell.openPath(n).catch((c) => this.dispatchError(c)) : this.dispatchError(s);
    }), !0);
  }
  async differentialDownloadWebPackage(t, n, r, i) {
    if (n.blockMapSize == null)
      return !0;
    try {
      const o = {
        newUrl: new Ql.URL(n.path),
        oldFile: Kl.join(this.downloadedUpdateHelper.cacheDir, Gr.CURRENT_APP_PACKAGE_FILE_NAME),
        logger: this._logger,
        newFile: r,
        requestHeaders: this.requestHeaders,
        isUseMultipleRangeRequest: i.isUseMultipleRangeRequest,
        cancellationToken: t.cancellationToken
      };
      this.listenerCount(Jl.DOWNLOAD_PROGRESS) > 0 && (o.onProgress = (s) => this.emit(Jl.DOWNLOAD_PROGRESS, s)), await new mT.FileWithEmbeddedBlockMapDifferentialDownloader(n, this.httpExecutor, o).download();
    } catch (o) {
      return this._logger.error(`Cannot download differentially, fallback to full download: ${o.stack || o}`), process.platform === "win32";
    }
    return !1;
  }
}
or.NsisUpdater = _T;
(function(e) {
  var t = De && De.__createBinding || (Object.create ? function(w, v, b, O) {
    O === void 0 && (O = b);
    var D = Object.getOwnPropertyDescriptor(v, b);
    (!D || ("get" in D ? !v.__esModule : D.writable || D.configurable)) && (D = { enumerable: !0, get: function() {
      return v[b];
    } }), Object.defineProperty(w, O, D);
  } : function(w, v, b, O) {
    O === void 0 && (O = b), w[O] = v[b];
  }), n = De && De.__exportStar || function(w, v) {
    for (var b in w) b !== "default" && !Object.prototype.hasOwnProperty.call(v, b) && t(v, w, b);
  };
  Object.defineProperty(e, "__esModule", { value: !0 }), e.NsisUpdater = e.MacUpdater = e.RpmUpdater = e.PacmanUpdater = e.DebUpdater = e.AppImageUpdater = e.Provider = e.NoOpLogger = e.AppUpdater = e.BaseUpdater = void 0;
  const r = Pt, i = ie;
  var o = Xt;
  Object.defineProperty(e, "BaseUpdater", { enumerable: !0, get: function() {
    return o.BaseUpdater;
  } });
  var s = Ct;
  Object.defineProperty(e, "AppUpdater", { enumerable: !0, get: function() {
    return s.AppUpdater;
  } }), Object.defineProperty(e, "NoOpLogger", { enumerable: !0, get: function() {
    return s.NoOpLogger;
  } });
  var a = fe;
  Object.defineProperty(e, "Provider", { enumerable: !0, get: function() {
    return a.Provider;
  } });
  var c = er;
  Object.defineProperty(e, "AppImageUpdater", { enumerable: !0, get: function() {
    return c.AppImageUpdater;
  } });
  var p = tr;
  Object.defineProperty(e, "DebUpdater", { enumerable: !0, get: function() {
    return p.DebUpdater;
  } });
  var l = nr;
  Object.defineProperty(e, "PacmanUpdater", { enumerable: !0, get: function() {
    return l.PacmanUpdater;
  } });
  var f = rr;
  Object.defineProperty(e, "RpmUpdater", { enumerable: !0, get: function() {
    return f.RpmUpdater;
  } });
  var h = ir;
  Object.defineProperty(e, "MacUpdater", { enumerable: !0, get: function() {
    return h.MacUpdater;
  } });
  var g = or;
  Object.defineProperty(e, "NsisUpdater", { enumerable: !0, get: function() {
    return g.NsisUpdater;
  } }), n(Nt, e);
  let y;
  function E() {
    if (process.platform === "win32")
      y = new or.NsisUpdater();
    else if (process.platform === "darwin")
      y = new ir.MacUpdater();
    else {
      y = new er.AppImageUpdater();
      try {
        const w = i.join(process.resourcesPath, "package-type");
        if (!(0, r.existsSync)(w))
          return y;
        switch ((0, r.readFileSync)(w).toString().trim()) {
          case "deb":
            y = new tr.DebUpdater();
            break;
          case "rpm":
            y = new rr.RpmUpdater();
            break;
          case "pacman":
            y = new nr.PacmanUpdater();
            break;
          default:
            break;
        }
      } catch (w) {
        console.warn("Unable to detect 'package-type' for autoUpdater (rpm/deb/pacman support). If you'd like to expand support, please consider contributing to electron-builder", w.message);
      }
    }
    return y;
  }
  Object.defineProperty(e, "autoUpdater", {
    enumerable: !0,
    get: () => y || E()
  });
})(ac);
const wT = /* @__PURE__ */ Ld(ac), { autoUpdater: wt } = wT, Rf = ne.dirname(Nd(import.meta.url));
process.env.APP_ROOT = ne.join(Rf, "..");
const Yo = process.env.VITE_DEV_SERVER_URL, WT = ne.join(process.env.APP_ROOT, "dist-electron"), Of = ne.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = Yo ? ne.join(process.env.APP_ROOT, "public") : Of;
let V, Ee = null, Je = !1, Ve = null;
function Co() {
  if (!V || V.isDestroyed()) {
    xi();
    return;
  }
  V.isMinimized() && V.restore(), V.show(), V.focus();
}
let Xr = null;
const ai = /* @__PURE__ */ new Set();
function Ns() {
  Xr && (clearInterval(Xr), Xr = null);
}
function If() {
  for (const e of ai)
    try {
      e.kill();
    } catch {
    }
  ai.clear();
}
function vT(e) {
  const t = Math.max(0, Math.floor(e)), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
  return n > 0 ? `${n}h ${r}m` : r > 0 ? `${r}m ${i}s` : `${i}s`;
}
async function zo() {
  if (!(!Ve || Ve.isDestroyed()))
    try {
      const e = /* @__PURE__ */ new Date();
      e.setHours(0, 0, 0, 0);
      const t = Math.floor(e.getTime() / 1e3), n = t + 86400, r = await Xo(t, n), i = Ee && !Ee.killed ? "Tracking" : "Paused";
      Ve.setToolTip(
        `TraceTime (${i})
Today Uptime: ${vT(r.totalOpenSeconds)}`
      );
    } catch {
    }
}
function TT() {
  const e = ne.join(process.env.VITE_PUBLIC, "icon.ico"), t = ne.join(process.env.VITE_PUBLIC, "icon.png"), n = Ie.existsSync(e) ? e : t, r = Ie.existsSync(n) ? Zs.createFromPath(n) : Zs.createEmpty();
  Ve = new Id(r), Ve.setToolTip("TraceTime — Today Uptime: 0s");
  const i = Dd.buildFromTemplate([
    {
      label: "Open TraceTime",
      click: Co
    },
    { type: "separator" },
    {
      label: "Quit TraceTime",
      click: () => {
        Je = !0, re.quit();
      }
    }
  ]);
  Ve.setContextMenu(i), Ve.on("click", Co), Ve.on("double-click", Co), zo(), Ns(), Xr = setInterval(() => {
    zo();
  }, 1e4);
}
function li() {
  if (re.isPackaged) {
    const t = re.getPath("userData"), n = ne.join(process.resourcesPath, "ignored_processes.txt"), r = ne.join(t, "ignored_processes.txt");
    return !Ie.existsSync(r) && Ie.existsSync(n) && Ie.copyFileSync(n, r), {
      trackerExe: ne.join(process.resourcesPath, "tracker.exe"),
      sqliteExe: ne.join(process.resourcesPath, "sqlite3.exe"),
      dbPath: ne.join(t, "tracetime.db"),
      ignorePath: r,
      logPath: ne.join(t, "tracker.log")
    };
  }
  const e = ne.join(process.env.APP_ROOT, "track");
  return {
    trackerExe: ne.join(e, "tracker.exe"),
    dbPath: ne.join(e, "tracetime.db"),
    ignorePath: ne.join(e, "ignored_processes.txt"),
    logPath: ne.join(e, "tracker.log"),
    sqliteExe: ne.join(e, "sqlite3.exe")
  };
}
function Zl() {
  if (Je)
    return { running: !1, pid: null };
  if (Ee && !Ee.killed)
    return { running: !0, pid: Ee.pid ?? null };
  const { trackerExe: e, dbPath: t, ignorePath: n, logPath: r } = li();
  if (!Ie.existsSync(e))
    throw new Error(`tracker.exe not found at ${e}`);
  const i = Pd(
    e,
    ["--db", t, "--ignore", n, "--log", r, "--stdin-control"],
    { windowsHide: !0, stdio: ["pipe", "pipe", "pipe"] }
  );
  Ee = i;
  let o = "";
  return i.stdout.setEncoding("utf8"), i.stdout.on("data", (s) => {
    o += s;
    const a = o.split(/\r?\n/);
    o = a.pop() ?? "";
    for (const c of a) {
      const p = c.trim();
      if (p.startsWith("{"))
        try {
          const l = JSON.parse(p);
          V == null || V.webContents.send("tracker:event", l);
        } catch {
        }
    }
  }), i.stderr.setEncoding("utf8"), i.stderr.on("data", (s) => {
    console.error("[tracker stderr]", s.trim());
  }), i.on("exit", (s) => {
    Ee === i && (Ee = null), V == null || V.webContents.send("tracker:status-changed", { running: !1, code: s });
  }), { running: !0, pid: i.pid ?? null };
}
function ci() {
  return new Promise((e) => {
    const t = Ee;
    if (!t) return e();
    let n = !1, r = null;
    const i = () => {
      n || (n = !0, clearTimeout(o), r && clearTimeout(r), Ee === t && (Ee = null), e());
    }, o = setTimeout(() => {
      if (t.pid && process.platform === "win32") {
        nc("taskkill", ["/F", "/T", "/PID", String(t.pid)], { windowsHide: !0 }, () => {
          i();
        }), r = setTimeout(i, 1e3);
        return;
      }
      t.killed || t.kill("SIGKILL"), r = setTimeout(i, 1e3);
    }, 2500);
    t.once("exit", i);
    try {
      t.stdin.write(`stop
`), t.stdin.end();
    } catch {
      t.kill();
    }
  });
}
function AT(e, t) {
  return new Promise((n, r) => {
    const i = nc(
      e,
      t,
      { windowsHide: !0, timeout: 1e4 },
      (o, s) => {
        ai.delete(i), o ? r(o) : n(s);
      }
    );
    ai.add(i);
  });
}
async function ot(e) {
  if (Je) return [];
  const { sqliteExe: t, dbPath: n } = li();
  if (!Ie.existsSync(n) || !Ie.existsSync(t)) return [];
  const r = [
    "-cmd",
    ".timeout 5000",
    "-cmd",
    "PRAGMA query_only = ON;",
    "-json",
    n,
    e
  ];
  for (let i = 0; i < 4; i++) {
    if (Je) return [];
    try {
      const o = await AT(t, r);
      if (Je) return [];
      const s = o.trim();
      return s ? JSON.parse(s) : [];
    } catch (o) {
      if (Je) return [];
      if ((o instanceof Error ? o.message : String(o)).includes("no such table")) return [];
      if (i < 3) {
        await new Promise((a) => setTimeout(a, 150 * (i + 1)));
        continue;
      }
      throw o;
    }
  }
  return [];
}
function xi() {
  const e = ne.join(process.env.VITE_PUBLIC, "icon.ico"), t = ne.join(process.env.VITE_PUBLIC, "icon.png"), n = Ie.existsSync(e) ? e : t;
  let r = null;
  const i = ne.join(process.env.VITE_PUBLIC, "splash.html");
  Ie.existsSync(i) && (r = new Oo({
    width: 340,
    height: 340,
    frame: !1,
    resizable: !1,
    alwaysOnTop: !0,
    backgroundColor: "#f4f4f5",
    icon: n
  }), r.loadFile(i)), V = new Oo({
    show: !1,
    backgroundColor: "#f4f4f5",
    icon: n,
    webPreferences: {
      preload: ne.join(Rf, "preload.mjs")
    }
  }), V.setMenu(null), V.webContents.setWindowOpenHandler(({ url: s }) => {
    try {
      const a = new URL(s);
      (a.protocol === "https:" || a.protocol === "http:" || a.protocol === "mailto:") && tc.openExternal(s);
    } catch {
    }
    return { action: "deny" };
  });
  const o = Date.now();
  V.once("ready-to-show", () => {
    const s = Date.now() - o, a = r ? Math.max(0, 1200 - s) : 0;
    setTimeout(() => {
      r && !r.isDestroyed() && (r.close(), r = null), V && !V.isDestroyed() && V.show();
    }, a);
  }), V.on("minimize", () => {
    V == null || V.hide();
  }), V.on("closed", () => {
    V = null;
  }), V.webContents.on("did-finish-load", () => {
    V == null || V.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  }), Yo ? V.loadURL(Yo) : V.loadFile(ne.join(Of, "index.html"));
}
re.on("window-all-closed", () => {
  Je && re.quit();
});
re.on("activate", () => {
  Oo.getAllWindows().length === 0 && xi();
});
let Tn = !1;
re.on("before-quit", async (e) => {
  Je = !0, Ns(), If(), Ee && !Tn && (e.preventDefault(), Tn = !0, await ci(), re.quit());
});
const kn = /* @__PURE__ */ new Map();
async function ST(e) {
  if (!e) return null;
  if (kn.has(e))
    return kn.get(e) ?? null;
  try {
    if (!Ie.existsSync(e))
      return kn.set(e, null), null;
    const t = await re.getFileIcon(e, { size: "normal" }), n = t.isEmpty() ? null : t.toDataURL();
    return kn.set(e, n), n;
  } catch {
    return kn.set(e, null), null;
  }
}
async function bT() {
  const e = await ot(`
    SELECT app_key, display_name, exe_path
    FROM app_metadata;
  `), t = /* @__PURE__ */ new Map();
  return await Promise.all(
    e.map(async (n) => {
      const r = await ST(n.exe_path);
      t.set(n.app_key, {
        display_name: n.display_name,
        exe_path: n.exe_path,
        icon_url: r
      });
    })
  ), t;
}
function mn(e) {
  if (e.length === 0) return 0;
  e.sort((i, o) => i[0] - o[0]);
  let t = 0, n = e[0][0], r = e[0][1];
  for (let i = 1; i < e.length; i++) {
    const [o, s] = e[i];
    o <= r ? r = Math.max(r, s) : (t += r - n, n = o, r = s);
  }
  return t += r - n, t;
}
async function Xo(e, t) {
  const n = Math.floor(Date.now() / 1e3), [r, i, o] = await Promise.all([
    ot(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${t}
        AND (is_active = 1 OR end_time > ${e})
      ORDER BY start_time DESC;
    `),
    ot(`
      SELECT app_key, start_time, end_time, is_active
      FROM focus_sessions
      WHERE start_time < ${t}
        AND (is_active = 1 OR end_time > ${e});
    `),
    bT()
  ]), s = [], a = /* @__PURE__ */ new Map(), c = r.map((y) => {
    const E = y.is_active ? n : y.end_time ?? y.start_time, w = Math.max(e, y.start_time), v = Math.min(t, n, E), b = Math.max(0, v - w);
    b > 0 && s.push([w, v]);
    const O = a.get(y.app_key);
    O ? (O.session_count += 1, y.is_active && (O.is_active = 1), b > 0 && O.intervals.push([w, v])) : a.set(y.app_key, {
      app_key: y.app_key,
      app_name: y.app_name,
      session_count: 1,
      is_active: y.is_active ? 1 : 0,
      intervals: b > 0 ? [[w, v]] : []
    });
    const D = o.get(y.app_key);
    return {
      ...y,
      display_name: (D == null ? void 0 : D.display_name) ?? y.app_name.replace(/\.exe$/i, ""),
      icon_url: (D == null ? void 0 : D.icon_url) ?? null,
      duration: b
    };
  }), p = [], l = /* @__PURE__ */ new Map();
  for (const y of i) {
    const E = y.is_active ? n : y.end_time ?? y.start_time, w = Math.max(e, y.start_time), v = Math.min(t, n, E);
    if (v > w) {
      p.push([w, v]);
      const b = l.get(y.app_key);
      b ? b.push([w, v]) : l.set(y.app_key, [[w, v]]);
    }
  }
  const f = mn(s), h = mn(p), g = Array.from(a.values()).map((y) => {
    const E = o.get(y.app_key), w = l.get(y.app_key);
    return {
      app_key: y.app_key,
      app_name: y.app_name,
      display_name: (E == null ? void 0 : E.display_name) ?? y.app_name.replace(/\.exe$/i, ""),
      icon_url: (E == null ? void 0 : E.icon_url) ?? null,
      session_count: y.session_count,
      total_duration: mn(y.intervals),
      focus_duration: w ? mn(w) : 0,
      is_active: y.is_active
    };
  }).sort((y, E) => E.total_duration - y.total_duration);
  return { totalOpenSeconds: f, totalFocusSeconds: h, appTotals: g, sessions: c, metaMap: o };
}
const Df = re.requestSingleInstanceLock();
Df ? re.on("second-instance", () => {
  !V || V.isDestroyed() ? xi() : (V.isMinimized() && V.restore(), V.show(), V.focus());
}) : re.quit();
function $o() {
  const e = re.isPackaged ? ["--hidden"] : [ne.resolve(re.getAppPath()), "--hidden"];
  return { path: process.execPath, args: e };
}
let ec = null, Ro = !1;
function CT() {
  re.isPackaged && (wt.autoDownload = !0, wt.autoInstallOnAppQuit = !0, wt.autoRunAppAfterInstall = !0, wt.on("error", (e) => {
    console.error("[autoUpdater error]", e);
  }), wt.on("update-downloaded", (e) => {
    ec = e.version, V == null || V.webContents.send("app:update-ready", e.version);
  }), Ue.handle("app:get-update-ready", () => ec), Ue.handle("app:restart-and-update", async () => {
    if (!Ro) {
      Ro = !0, Je = !0, Tn = !0, Ns(), If();
      try {
        await ci(), Ve && !Ve.isDestroyed() && (Ve.destroy(), Ve = null), wt.quitAndInstall(!1, !0);
      } catch (e) {
        throw Ro = !1, Je = !1, Tn = !1, console.error("[app:restart-and-update]", e), e;
      }
    }
  }), wt.checkForUpdates(), setInterval(() => {
    wt.checkForUpdates();
  }, 4 * 60 * 60 * 1e3));
}
re.whenReady().then(() => {
  if (!Df) return;
  const e = $o();
  re.isPackaged && (re.getLoginItemSettings(e).openAtLogin || re.setLoginItemSettings({
    openAtLogin: !0,
    ...e
  })), TT(), CT(), Qs.on("resume", () => {
    zo();
  }), Qs.on("shutdown", () => {
    Je = !0, Ee && !Tn && (Tn = !0, ci().finally(() => {
      re.quit();
    }));
  }), Ue.handle(
    "app:get-autostart",
    () => re.isPackaged ? re.getLoginItemSettings($o()).openAtLogin : !1
  ), Ue.handle("app:set-autostart", (i, o) => {
    if (!re.isPackaged) return !1;
    const s = $o();
    return re.setLoginItemSettings({
      openAtLogin: o,
      ...s
    }), re.getLoginItemSettings(s).openAtLogin;
  }), Ue.handle("tracker:start", () => Zl()), Ue.handle("tracker:stop", () => ci()), Ue.handle("tracker:status", () => ({
    running: !!(Ee && !Ee.killed),
    pid: (Ee == null ? void 0 : Ee.pid) ?? null
  }));
  let t = null;
  Ue.handle("db:get-dashboard", async () => {
    var a;
    const i = /* @__PURE__ */ new Date();
    i.setHours(0, 0, 0, 0);
    const o = Math.floor(i.getTime() / 1e3), s = o + 86400;
    try {
      const [
        c,
        p,
        l,
        f,
        h,
        g
      ] = await Promise.all([
        ot(`
          SELECT id, app_name, app_key, start_time, process_count
          FROM app_sessions
          WHERE is_active = 1
          ORDER BY start_time DESC;
        `),
        Xo(o, s),
        ot(`
          SELECT id, app_name, app_key, start_time, end_time, duration, is_active, process_count
          FROM app_sessions
          ORDER BY start_time DESC
          LIMIT 50;
        `),
        ot(`
          SELECT start_time, end_time, is_active
          FROM app_sessions
          WHERE start_time < ${s}
            AND (is_active = 1 OR end_time > ${o});
        `),
        ot(`
          SELECT start_time, end_time, is_active
          FROM focus_sessions
          WHERE start_time < ${s}
            AND (is_active = 1 OR end_time > ${o});
        `),
        ot(`
          SELECT app_key
          FROM focus_sessions
          WHERE is_active = 1
          ORDER BY start_time DESC
          LIMIT 1;
        `)
      ]), y = c.map((v) => {
        const b = p.metaMap.get(v.app_key);
        return {
          ...v,
          display_name: (b == null ? void 0 : b.display_name) ?? v.app_name.replace(/\.exe$/i, ""),
          icon_url: (b == null ? void 0 : b.icon_url) ?? null
        };
      }), E = l.map((v) => {
        const b = p.metaMap.get(v.app_key);
        return {
          ...v,
          display_name: (b == null ? void 0 : b.display_name) ?? v.app_name.replace(/\.exe$/i, ""),
          icon_url: (b == null ? void 0 : b.icon_url) ?? null
        };
      }), w = {
        activeApps: y,
        appTotals: p.appTotals.slice(0, 25),
        recentSessions: E,
        todayStartSec: o,
        todayIntervals: f,
        todayFocusIntervals: h,
        focusedAppKey: ((a = g[0]) == null ? void 0 : a.app_key) ?? null
      };
      return t = w, w;
    } catch (c) {
      return console.error("[db:get-dashboard]", c), t || {
        activeApps: [],
        appTotals: [],
        recentSessions: [],
        todayStartSec: o,
        todayIntervals: [],
        todayFocusIntervals: [],
        focusedAppKey: null
      };
    }
  }), Ue.handle("db:get-day-data", async (i, o) => {
    const s = /^(\d{4})-(\d{2})-(\d{2})$/.exec(o);
    if (!s)
      return {
        date: o,
        totalOpenSeconds: 0,
        totalFocusSeconds: 0,
        appTotals: [],
        sessions: [],
        chromeTabs: { tabTotals: [], recentTabs: [] }
      };
    const a = Number(s[1]), c = Number(s[2]) - 1, p = Number(s[3]), l = new Date(a, c, p, 0, 0, 0, 0), f = Math.floor(l.getTime() / 1e3), h = f + 86400, [g, y] = await Promise.all([
      Xo(f, h),
      n(f, h)
    ]);
    return {
      date: o,
      totalOpenSeconds: g.totalOpenSeconds,
      totalFocusSeconds: g.totalFocusSeconds,
      appTotals: g.appTotals,
      sessions: g.sessions,
      chromeTabs: {
        tabTotals: y.tabTotals,
        recentTabs: y.recentTabs
      }
    };
  }), Ue.handle("db:get-history-trends", async () => {
    const i = /* @__PURE__ */ new Date(), o = Math.floor(i.getTime() / 1e3), s = new Date(i.getFullYear(), i.getMonth(), i.getDate()), a = new Date(i.getFullYear(), i.getMonth() - 11, 1), c = Math.floor(a.getTime() / 1e3), p = await ot(`
      SELECT id, app_name, app_key, start_time, end_time, is_active, process_count
      FROM app_sessions
      WHERE start_time < ${o + 86400}
        AND (is_active = 1 OR end_time > ${c});
    `), l = /* @__PURE__ */ new Map(), f = (O) => `${O.getFullYear()}-${String(O.getMonth() + 1).padStart(2, "0")}-${String(O.getDate()).padStart(2, "0")}`;
    for (const O of p) {
      const D = Math.max(c, O.start_time), H = Math.min(
        o,
        O.is_active ? o : O.end_time ?? O.start_time
      );
      if (H <= D) continue;
      const W = new Date(D * 1e3);
      for (W.setHours(0, 0, 0, 0); Math.floor(W.getTime() / 1e3) < H; ) {
        const Y = Math.floor(W.getTime() / 1e3), J = Y + 86400, U = Math.max(D, Y), _ = Math.min(H, J);
        if (_ > U) {
          const j = f(W), G = l.get(j);
          G ? G.push([U, _]) : l.set(j, [[U, _]]);
        }
        W.setDate(W.getDate() + 1);
      }
    }
    const h = /* @__PURE__ */ new Map();
    for (const [O, D] of l.entries())
      h.set(O, mn(D));
    const g = (s.getDay() + 6) % 7, y = new Date(s);
    y.setDate(s.getDate() - g);
    const E = (a.getDay() + 6) % 7, w = new Date(a);
    w.setDate(a.getDate() - E);
    const v = [];
    for (const O = new Date(w); O.getTime() <= y.getTime(); O.setDate(O.getDate() + 7)) {
      const D = [];
      let H = 0, W = 0;
      for (let U = 0; U < 7; U++) {
        const _ = new Date(O);
        _.setDate(O.getDate() + U);
        const j = f(_), G = h.get(j) ?? 0;
        G > 0 && (W += 1), H += G, D.push({
          date: j,
          totalMinutes: Math.round(G / 60)
        });
      }
      const Y = new Date(O);
      Y.setDate(O.getDate() + 6);
      const J = W > 0 ? Math.round(H / W) : 0;
      v.push({
        startDate: f(O),
        endDate: f(Y),
        totalMinutes: Math.round(H / 60),
        avgDailyMinutes: Math.round(J / 60),
        days: D
      });
    }
    const b = [];
    for (let O = 11; O >= 0; O--) {
      const D = new Date(i.getFullYear(), i.getMonth() - O, 1), H = new Date(
        D.getFullYear(),
        D.getMonth() + 1,
        0
      ).getDate(), W = [];
      let Y = 0, J = 0;
      for (let _ = 1; _ <= H; _++) {
        const j = new Date(D.getFullYear(), D.getMonth(), _), G = f(j), Q = h.get(G) ?? 0;
        Q > 0 && (J += 1), Y += Q, W.push({
          date: G,
          totalMinutes: Math.round(Q / 60)
        });
      }
      const U = J > 0 ? Math.round(Y / J) : 0;
      b.push({
        monthStart: f(D),
        totalMinutes: Math.round(Y / 60),
        avgDailyMinutes: Math.round(U / 60),
        days: W
      });
    }
    return { weekly: v, monthly: b };
  });
  async function n(i, o) {
    const s = Math.floor(Date.now() / 1e3), a = await ot(`
      SELECT id, hwnd, title, is_focused, start_time, end_time, is_active
      FROM chrome_tabs
      WHERE start_time < ${o}
        AND (is_active = 1 OR end_time > ${i})
      ORDER BY start_time DESC;
    `), c = [], p = /* @__PURE__ */ new Map(), l = a.slice(0, 60).map((h) => {
      const g = h.is_active ? s : h.end_time ?? h.start_time, y = Math.max(i, h.start_time), E = Math.min(o, s, g), w = Math.max(0, E - y);
      return { ...h, duration: w };
    });
    for (const h of a) {
      h.is_active && c.push({
        id: h.id,
        hwnd: h.hwnd,
        title: h.title,
        is_focused: h.is_focused,
        start_time: h.start_time
      });
      const g = h.is_active ? s : h.end_time ?? h.start_time, y = Math.max(i, h.start_time), E = Math.min(o, s, g), w = Math.max(0, E - y), v = p.get(h.title);
      v ? (v.visits += 1, h.is_active && (v.is_active = 1), w > 0 && v.intervals.push([y, E])) : p.set(h.title, {
        title: h.title,
        visits: 1,
        is_active: h.is_active ? 1 : 0,
        intervals: w > 0 ? [[y, E]] : []
      });
    }
    const f = Array.from(p.values()).map((h) => ({
      title: h.title,
      visits: h.visits,
      is_active: h.is_active,
      total_duration: mn(h.intervals)
    })).sort((h, g) => g.total_duration - h.total_duration);
    return { activeTabs: c, tabTotals: f, recentTabs: l };
  }
  let r = null;
  Ue.handle("db:get-chrome-tabs", async () => {
    const i = /* @__PURE__ */ new Date();
    i.setHours(0, 0, 0, 0);
    const o = Math.floor(i.getTime() / 1e3), s = o + 86400;
    try {
      const c = { ...await n(o, s), todayStartSec: o };
      return r = c, c;
    } catch (a) {
      return console.error("[db:get-chrome-tabs]", a), r || { activeTabs: [], tabTotals: [], recentTabs: [], todayStartSec: o };
    }
  }), Ue.handle("ignore:get", () => {
    const { ignorePath: i } = li();
    return Ie.existsSync(i) ? Ie.readFileSync(i, "utf8").split(/\r?\n/).map((o) => o.trim()).filter((o) => o.length > 0 && !o.startsWith("#")) : [];
  }), Ue.handle("ignore:save", (i, o) => {
    const { ignorePath: s } = li(), a = Array.from(
      new Set(
        o.map((p) => p.trim()).filter((p) => p.length > 0 && !p.startsWith("#"))
      )
    ), c = `${s}.tmp`;
    return Ie.writeFileSync(c, a.join(`\r
`) + `\r
`, "utf8"), Ie.renameSync(c, s), a;
  }), Ue.handle("app:open-external", async (i, o) => {
    if (typeof o == "string")
      try {
        const s = new URL(o);
        (s.protocol === "https:" || s.protocol === "http:" || s.protocol === "mailto:") && await tc.openExternal(o);
      } catch {
      }
  }), process.argv.includes("--hidden") || xi(), Zl();
});
export {
  WT as MAIN_DIST,
  Of as RENDERER_DIST,
  Yo as VITE_DEV_SERVER_URL
};
