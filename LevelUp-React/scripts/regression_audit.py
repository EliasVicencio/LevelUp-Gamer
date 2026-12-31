#!/usr/bin/env python3
r"""LevelUp Gamer 2.0 — auditoría local de fase 14. Python 3.9+; sin paquetes extra.

Desde LevelUp-React: python .\scripts\regression_audit.py
--dry-run: inspección sin cambios ni ejecución de Jest/build.
--check-only: corre regresión y build sin modificar configuración ni suites.
Los respaldos, logs, JSON de Jest y build se guardan fuera del repositorio.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import traceback

MIN_TESTS = 185
BRANCH = "feature/mobile-inspired-redesign"
MARK = "// LevelUp Gamer 2.0 - phase14 regression audit v1"
APP = "src/App.test.js"
LEGACY = "src/utils/DashboardAdmin.logic.spec.js"
DASH = "src/pages/admin/DashboardAdmin.test.jsx"
REMOTE_BLOBS = {
    APP: "1f03afeece5ac28064fa3c73a29215037465f789",
    LEGACY: "3240bc76d2a87643de6c33b4653f6dc5c4b0dc19",
}
BASELINE_REQUIRED = [
    "src/utils/Footer.logic.spec.js", "src/utils/NavBar.logic.spec.js",
    "src/utils/Contact.logic.spec.js", "src/utils/Carrito.logic.spec.js",
    "src/utils/Producto.logic.spec.js", "src/utils/Login.logic.spec.js",
    "src/utils/Registro.logic.spec.js", "src/context/CartContext.test.jsx",
    "src/context/ProductosContext.test.jsx", "src/pages/Producto.test.jsx",
]
SETUP = """
// LevelUp Gamer 2.0 - phase14 router polyfills
// Jest 27 / jsdom does not always expose the Node encoding APIs.
const phase14Util = require('util');
if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = phase14Util.TextEncoder;
}
if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = phase14Util.TextDecoder;
}
"""
# Deny Node TCP connections and HTTP requests, including jsdom XHR and
# native fetch's underlying network sockets. Not a general OS sandbox.
OFFLINE = r"""
const net = require('net');
const http = require('http');
const https = require('https');
const tls = require('tls');
function blocked() {
  throw new Error('Phase14: outbound network disabled; use a test mock');
}
net.Socket.prototype.connect = blocked;
net.connect = net.createConnection = blocked;
tls.connect = blocked;
http.request = http.get = blocked;
https.request = https.get = blocked;
"""
LEGACY_JS = r"""
import './DashboardAdmin.logic';

describe('DashboardAdminLogic - contrato legado', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => jest.restoreAllMocks());

  test('recupera el email almacenado', () => {
    localStorage.setItem('adminEmail', 'admin@tienda.com');
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('admin@tienda.com');
  });
  test('usa Administrador si no hay email', () => {
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('Administrador');
  });
  test('usa Administrador si el email es una cadena vacía', () => {
    localStorage.setItem('adminEmail', '');
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('Administrador');
  });
  test('documenta que Storage convierte null en la cadena literal null', () => {
    localStorage.setItem('adminEmail', null);
    expect(localStorage.getItem('adminEmail')).toBe('null');
    // Contrato de la utilidad antigua, no de la sesión React actual.
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('null');
  });
  test('elimina las claves de admin y redirige al login', () => {
    localStorage.setItem('adminToken', 'token-de-prueba');
    localStorage.setItem('adminEmail', 'admin@tienda.com');
    const navigate = jest.fn();
    expect(window.DashboardAdminLogic.handleLogout(navigate)).toBe(true);
    expect(localStorage.getItem('adminToken')).toBeNull();
    expect(localStorage.getItem('adminEmail')).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/admin/login');
  });
  test('rechaza una función de navegación inválida', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(window.DashboardAdminLogic.handleLogout(null)).toBe(false);
  });
  test('maneja un fallo de Storage sin navegar', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Error simulado');
    });
    const navigate = jest.fn();
    expect(window.DashboardAdminLogic.handleLogout(navigate)).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});
"""
DASH_JS = r"""
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import DashboardAdmin from './DashboardAdmin';

const mockLogout = jest.fn();
let mockUser;
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    logout: mockLogout,
    isAuthenticated: () => Boolean(mockUser),
    isAdmin: () => true,
    loading: false,
  }),
}));

function Location() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}
function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/admin/dashboard']}>
      <Location />
      <Routes>
        <Route path="/admin/dashboard" element={<DashboardAdmin />} />
        <Route path="/admin/login" element={<h1>Login de prueba</h1>} />
        <Route path="/admin/productos" element={<h1>Productos de prueba</h1>} />
        <Route path="/admin/usuarios" element={<h1>Usuarios de prueba</h1>} />
      </Routes>
    </MemoryRouter>
  );
}
function linkTo(path) {
  const link = screen.getAllByRole('link').find(a => a.getAttribute('href') === path);
  expect(link).toBeDefined();
  return link;
}
beforeEach(() => {
  mockLogout.mockReset();
  mockLogout.mockResolvedValue(undefined);
  mockUser = {
    id: 9, nombre: 'Elías QA', email: 'admin@example.test',
    rol: 'admin', estado: 'activo',
    fechaRegistro: '2025-01-01T12:00:00', ultimoAcceso: '2025-01-02T12:00:00',
  };
});
describe('DashboardAdmin - componente real', () => {
  test('muestra el panel administrativo', () => {
    renderDashboard();
    expect(screen.getAllByRole('heading').some(h => /panel|dashboard/i.test(h.textContent))).toBe(true);
  });
  test('muestra la identidad del administrador', () => {
    renderDashboard();
    expect(screen.getAllByText(/Elías/i).length).toBeGreaterThan(0);
  });
  test('permite navegar al inventario', async () => {
    renderDashboard();
    fireEvent.click(linkTo('/admin/productos'));
    expect(await screen.findByRole('heading', { name: 'Productos de prueba' })).toBeInTheDocument();
  });
  test('permite navegar a gestión de usuarios', async () => {
    renderDashboard();
    fireEvent.click(linkTo('/admin/usuarios'));
    expect(await screen.findByRole('heading', { name: 'Usuarios de prueba' })).toBeInTheDocument();
  });
  test('maneja fechas ausentes o inválidas sin mostrar Invalid Date', () => {
    mockUser.fechaRegistro = null;
    mockUser.ultimoAcceso = 'invalido';
    renderDashboard();
    expect(screen.queryByText(/Invalid Date|Fecha inválida/i)).not.toBeInTheDocument();
  });
  test('cierra la sesión mediante AuthContext y navega al login', async () => {
    renderDashboard();
    fireEvent.click(screen.getAllByRole('button', { name: /cerrar sesión|cerrar sesion|salir/i })[0]);
    await waitFor(() => expect(mockLogout).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('heading', { name: 'Login de prueba' })).toBeInTheDocument();
  });
});
"""
PUBLIC = {
    "/": "Home", "/productos": "Producto", "/ofertas": "Ofertas",
    "/contacto": "Contacto", "/login": "Login", "/registro": "Registro",
    "/admin/login": "admin/AdminLogin",
}
PRIVATE = {
    "/pedido": "Pedido", "/metodo-pago": "MetodoPago",
    "/mi-cuenta": "UserProfile", "/mis-pedidos": "MisPedidos",
    "/historial-pagos": "HistorialPagos", "/configuracion": "Configuracion",
}
ADMIN = {
    "/admin/dashboard": "admin/DashboardAdmin", "/admin/productos": "admin/ProductosAdmin",
    "/admin/usuarios": "admin/UsersAdmin", "/admin/pedidos": "admin/PedidosAdmin",
    "/admin/pagos": "admin/PagosAdmin",
}
APP_HEAD = r"""
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

// Real App + BrowserRouter + guards. Stub page bodies and session providers:
// no service requests; these are routing tests, not page/backend tests.
let mockSession;
jest.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => mockSession,
}));
jest.mock('./context/ProductosContext', () => ({
  ProductosProvider: ({ children }) => children,
}));
jest.mock('./context/CartContext', () => ({
  CartProvider: ({ children }) => children,
}));
jest.mock('./components/NavBar', () => () => null);
jest.mock('./components/Footer', () => () => null);
jest.mock('./components/TokenVerifier', () => ({ children }) => children);
"""
APP_TAIL = r"""
function session(role, loading = false) {
  mockSession = {
    user: role ? { id: 1, nombre: 'QA', rol: role } : null,
    loading,
    isAuthenticated: () => Boolean(role),
    isAdmin: () => role === 'admin',
    logout: jest.fn(),
  };
}
function open(path, role = null, loading = false) {
  session(role, loading);
  window.history.replaceState({}, '', path);
  render(<App />);
}
async function expectPage(path, page) {
  expect(await screen.findByText('PAGE:' + page)).toBeInTheDocument();
  await waitFor(() => expect(window.location.pathname).toBe(path));
}
afterEach(() => window.history.replaceState({}, '', '/'));

describe('App - matriz de rutas reales', () => {
  test.each(publicRoutes)('ruta pública %s', async (path, page) => {
    open(path);
    await expectPage(path, page);
  });
  test.each(privateRoutes)('cliente autenticado accede a %s', async (path, page) => {
    open(path, 'cliente');
    await expectPage(path, page);
  });
  test.each(privateRoutes)('visitante no accede a %s', async (path, page) => {
    open(path);
    await expectPage('/login', 'Login');
    expect(screen.queryByText('PAGE:' + page)).not.toBeInTheDocument();
  });
  test.each(adminRoutes)('admin accede a %s', async (path, page) => {
    open(path, 'admin');
    await expectPage(path, page);
  });
  test.each(adminRoutes)('cliente no accede a %s', async (path, page) => {
    open(path, 'cliente');
    await expectPage('/', 'Home');
    expect(screen.queryByText('PAGE:' + page)).not.toBeInTheDocument();
  });
  test.each(adminRoutes)('visitante no accede a %s', async (path, page) => {
    open(path);
    await expectPage('/admin/login', 'admin/AdminLogin');
    expect(screen.queryByText('PAGE:' + page)).not.toBeInTheDocument();
  });
  test('un usuario autenticado puede abrir el carrito', async () => {
    open('/carrito', 'cliente');
    await expectPage('/carrito', 'Carrito');
  });
  test('una ruta desconocida vuelve al inicio', async () => {
    open('/ruta-qa-inexistente');
    await expectPage('/', 'Home');
  });
  test.each(['/mi-cuenta', '/admin/dashboard'])('no muestra página privada durante carga de sesión: %s', path => {
    open(path, null, true);
    expect(screen.queryByText(/^PAGE:/)).not.toBeInTheDocument();
    expect(window.location.pathname).toBe(path);
  });
});
"""

def read(path):
    return path.read_text(encoding="utf-8-sig")

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def git_blob(path):
    data = read(path).encode("utf-8")
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def text_bytes(path, content):
    # Preserve original line-ending convention and optional UTF-8 BOM.
    original = path.read_bytes() if path.exists() else b""
    if b"\r\n" in original:
        content = content.replace("\r\n", "\n").replace("\n", "\r\n")
    return (b"\xef\xbb\xbf" if original.startswith(b"\xef\xbb\xbf") else b"") + content.encode("utf-8")

def locate(start):
    for p in (start, *start.parents):
        for q in (p, p / "LevelUp-React"):
            if (q / "package.json").is_file() and (q / "src" / "App.jsx").is_file():
                if json.loads(read(q / "package.json")).get("name") == "levelup-gamer":
                    return q.resolve()
    raise RuntimeError("No encontré LevelUp-React. Usa --project con la ruta local.")

def installed(root, name):
    return json.loads(read(root / "node_modules" / name / "package.json"))

def router_cjs(root, name, entry):
    pkg = installed(root, name)
    exports = pkg.get("exports", {}).get(entry, {})
    candidates = []
    if isinstance(exports, dict):
        for key in ("node", "require", "default"):
            value = exports.get(key)
            if isinstance(value, dict):
                candidates.extend([value.get("require"), value.get("default")])
            else:
                candidates.append(value)
    elif isinstance(exports, str):
        candidates.append(exports)
    if entry == ".":
        candidates.append(pkg.get("main"))
    candidates += (["./dist/index.js"] if name == "react-router-dom" else
                   ["./dist/development/dom-export.js"] if entry == "./dom" else
                   ["./dist/development/index.js"])
    for value in candidates:
        if not isinstance(value, str) or not value.endswith((".js", ".cjs")):
            continue
        target = root / "node_modules" / name / value
        if target.is_file() and (value.endswith(".cjs") or pkg.get("type") != "module"):
            return "<rootDir>/" + target.relative_to(root).as_posix()
    raise RuntimeError(f"No se encontró una entrada CommonJS instalada: {name} {entry}")

def app_source(root):
    source = read(root / "src/App.jsx")
    pages = {**PUBLIC, **PRIVATE, **ADMIN, "/carrito": "Carrito"}
    for route, page in pages.items():
        if not re.search(r'path\s*=\s*["\']' + re.escape(route) + r'["\']', source):
            raise RuntimeError("Ruta esperada no encontrada en App.jsx: " + route)
        if not any((root / ("src/pages/" + page + ext)).is_file() for ext in (".jsx", ".js", ".tsx", ".ts")):
            raise RuntimeError("Página esperada no encontrada: " + page)
    if not all(name in source for name in ("AdminRoute", "ProtectedRoute", "BrowserRouter")):
        raise RuntimeError("App.jsx tiene una estructura de router diferente; revisión necesaria.")
    lines = [MARK, APP_HEAD]
    for page in pages.values():
        lines.append("jest.mock(" + json.dumps("./pages/" + page) +
                     ", () => () => " + json.dumps("PAGE:" + page) + ");")
    for name, routes in (("publicRoutes", PUBLIC), ("privateRoutes", PRIVATE), ("adminRoutes", ADMIN)):
        lines.append("const " + name + " = " + json.dumps(list(routes.items())) + ";")
    # No assumed policy for anonymous cart: local redesign may intentionally make it public.
    # Other protected routes are asserted explicitly.
    return "\n".join(lines) + APP_TAIL

def suite_paths(root):
    return sorted(p.relative_to(root).as_posix() for p in (root / "src").rglob("*")
                  if p.is_file() and re.search(r"\.(test|spec)\.[jt]sx?$", p.name))

def integrity(root, paths):
    return {p: sha(root / p) if (root / p).is_file() else None for p in paths}

def git(root, *args):
    result = subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True,
                            encoding="utf-8", errors="replace", timeout=60)
    if result.returncode:
        raise RuntimeError("git " + " ".join(args) + ": " + result.stderr.strip())
    return result.stdout.strip()

class Audit:
    def __init__(self, root, out, timeout):
        self.root, self.out, self.timeout = root, out, timeout
        self.report = {"project": str(root), "output": str(out), "minimum_approved": MIN_TESTS,
                       "status": "INCOMPLETE", "notes": [], "steps": [], "changes": [],
                       "limits": ["No backend changes, install, commit, push or deploy.",
                                  "Node network blocked; local tests use mocked services.",
                                  "App tests exercise real route wiring, with page/provider stubs.",
                                  "No browser responsive or production E2E validation.",
                                  "Legacy Dashboard storage literal null is documented, not fixed in runtime."]}
        self.backups = out / "backup"
        self.node = shutil.which("node")
        self.cra = root / "node_modules/react-scripts/bin/react-scripts.js"
        guard = out / "offline.cjs"
        guard.write_text(OFFLINE, encoding="utf-8")
        self.env = os.environ.copy()
        self.env.update({"CI": "true", "BROWSERSLIST_IGNORE_OLD_DATA": "true",
                         "NO_UPDATE_NOTIFIER": "1", "npm_config_offline": "true",
                         "npm_config_audit": "false", "npm_config_update_notifier": "false"})
        self.env["NODE_OPTIONS"] = '--require "' + guard.as_posix() + '"'

    def write_report(self):
        (self.out / "report.json").write_text(json.dumps(self.report, ensure_ascii=False, indent=2), encoding="utf-8")
        lines = ["# LevelUp Gamer 2.0 — fase 14", "", "Resultado: **" + self.report["status"] + "**",
                 "", "Proyecto: " + str(self.root)]
        for key in ("branch", "versions", "baseline", "regression", "preserved_suite_count", "error"):
            if key in self.report:
                lines += ["", key + ": " + str(self.report[key])]
        lines += ["", "## Pasos"] + ["- " + str(x) for x in self.report["steps"]]
        lines += ["", "## Cambios"] + ["- " + str(x) for x in self.report["changes"]]
        lines += ["", "## Observaciones"] + ["- " + x for x in self.report["notes"] + self.report["limits"]]
        (self.out / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    def apply(self, changes):
        # Backup every old file before changing any of them.
        for rel, data in changes.items():
            p = self.root / rel
            if p.is_symlink() or not p.resolve().is_relative_to(self.root):
                raise RuntimeError("Ruta fuera del proyecto o enlace: " + rel)
            if p.exists():
                b = self.backups / rel
                b.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(p, b)
                if sha(p) != sha(b):
                    raise RuntimeError("Respaldo no coincide: " + rel)
            self.report["changes"].append({"file": rel, "backup": str(self.backups / rel) if p.exists() else None,
                                           "before_sha256": sha(p) if p.exists() else None,
                                           "after_sha256": hashlib.sha256(data).hexdigest()})
        self.write_report()
        for rel, data in changes.items():
            p = self.root / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            tmp = p.with_name(p.name + ".phase14-tmp")
            if tmp.exists():
                raise RuntimeError("Archivo temporal preexistente: " + str(tmp))
            try:
                tmp.write_bytes(data)
                os.replace(tmp, p)
            finally:
                if tmp.exists():
                    tmp.unlink()

    def run(self, label, args, env_extra=None):
        print("\n== " + label + " ==", flush=True)
        env = dict(self.env)
        env.update(env_extra or {})
        log_path = self.out / (label + ".log")
        start = time.monotonic()
        with log_path.open("wb") as log:
            try:
                result = subprocess.run([self.node, str(self.cra), *args], cwd=self.root, env=env,
                                        stdout=log, stderr=subprocess.STDOUT, timeout=self.timeout)
                code = result.returncode
            except subprocess.TimeoutExpired:
                code = 124
        output = log_path.read_text(encoding="utf-8", errors="replace")
        print("\n".join(output.splitlines()[-25:]), flush=True)
        self.report["steps"].append({"name": label, "exit": code, "seconds": round(time.monotonic()-start, 1),
                                     "log": str(log_path)})
        self.write_report()
        return code

    def tests(self, label, suites=None):
        result = self.out / (label + ".json")
        args = ["test", "--watchAll=false", "--runInBand", "--json", "--outputFile=" + str(result)]
        if suites is not None:
            args += ["--runTestsByPath", *suites]
        code = self.run(label, args, {"REACT_APP_API_URL": "http://127.0.0.1:9"})
        if not result.exists():
            raise RuntimeError("Jest no generó JSON: " + label + "; revisar log.")
        data = json.loads(read(result))
        tests = {}
        for suite in data.get("testResults", []):
            p = Path(suite["name"]).resolve().relative_to(self.root).as_posix()
            tests[p] = [(a.get("fullName"), a.get("status")) for a in suite.get("assertionResults", [])]
        summary = {k: data.get(k, 0) for k in (
            "numTotalTests", "numPassedTests", "numFailedTests", "numPendingTests",
            "numTodoTests", "numTotalTestSuites", "numPassedTestSuites", "numFailedTestSuites")}
        self.report[label] = summary
        self.write_report()
        return code, tests, summary

def plan(root, audit):
    pkg = json.loads(read(root / "package.json"))
    versions = {n: installed(root, n).get("version") for n in ("react", "react-dom", "react-router-dom",
                                                              "react-router", "react-scripts", "jest")}
    audit.report["versions"] = versions
    if not (versions["react-router-dom"].startswith("7.") and versions["jest"].startswith("27.")
            and versions["react-scripts"].startswith("5.")):
        raise RuntimeError("Combinación distinta a CRA 5 / Jest 27 / Router 7; no se modifica automáticamente.")
    if not audit.node or not audit.cra.is_file():
        raise RuntimeError("Node o react-scripts no instalado. No se instalará nada.")
    changes = {}
    configured = pkg.setdefault("jest", {})
    mapper = configured.setdefault("moduleNameMapper", {})
    expected = {
        "^react-router-dom$": router_cjs(root, "react-router-dom", "."),
        "^react-router$": router_cjs(root, "react-router", "."),
        "^react-router/dom$": router_cjs(root, "react-router", "./dom"),
    }
    for key, value in expected.items():
        if key in mapper and mapper[key] != value:
            raise RuntimeError("moduleNameMapper existente diferente: " + key)
    if any(mapper.get(k) != v for k, v in expected.items()) or list(mapper)[:3] != list(expected):
        configured["moduleNameMapper"] = {**expected, **mapper}
        changes["package.json"] = text_bytes(root / "package.json", json.dumps(pkg, ensure_ascii=False, indent=2) + "\n")
    setup = root / "src/setupTests.js"
    old = read(setup) if setup.exists() else "import '@testing-library/jest-dom';\n"
    if "phase14 router polyfills" not in old:
        changes["src/setupTests.js"] = text_bytes(setup, old.rstrip() + "\n" + SETUP)
    patch = {}
    for rel, proposed in ((LEGACY, MARK + "\n" + LEGACY_JS), (APP, app_source(root))):
        p = root / rel
        if not p.exists():
            patch[rel] = text_bytes(p, proposed.rstrip() + "\n")
        elif git_blob(p) == REMOTE_BLOBS[rel]:
            patch[rel] = text_bytes(p, proposed.rstrip() + "\n")
        elif MARK in read(p):
            audit.report["notes"].append("Se conserva archivo de auditoría existente: " + rel)
        else:
            audit.report["notes"].append("Se conserva suite local diferente de GitHub: " + rel)
    if not (root / DASH).exists():
        patch[DASH] = text_bytes(root / DASH, MARK + "\n" + DASH_JS.strip() + "\n")
    else:
        audit.report["notes"].append("Se conserva prueba de Dashboard existente.")
    if not (root / "src/utils/DashboardAdmin.logic.js").is_file():
        raise RuntimeError("No existe utilidad DashboardAdmin.logic.js; revisar migración.")
    return changes, patch

def verify_summary(summary, code):
    return (code == 0 and summary["numPassedTests"] >= MIN_TESTS
            and summary["numFailedTests"] == 0 and summary["numFailedTestSuites"] == 0
            and summary["numPendingTests"] == 0 and summary["numTodoTests"] == 0
            and summary["numPassedTests"] == summary["numTotalTests"]
            and summary["numPassedTestSuites"] == summary["numTotalTestSuites"])

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", type=Path, default=Path.cwd(), help="Raíz del repo o LevelUp-React")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--dry-run", action="store_true", help="Solo inspecciona y muestra el plan")
    modes.add_argument("--check-only", action="store_true", help="No modifica archivos de código/configuración")
    parser.add_argument("--timeout", type=int, default=600, help="Segundos máximos por comando")
    args = parser.parse_args()
    root = locate(args.project.resolve())
    out = Path(tempfile.mkdtemp(prefix="LevelUp-phase14-")).resolve()
    repo = Path(git(root, "rev-parse", "--show-toplevel")).resolve()
    if out.is_relative_to(repo):
        raise RuntimeError("El directorio temporal debe estar fuera del repositorio.")
    audit = Audit(root, out, args.timeout)
    print("Informe y respaldos: " + str(out), flush=True)
    all_suites = suite_paths(root)
    protected = [p for p in all_suites if p not in (APP, LEGACY, DASH)]
    initial_hashes = integrity(root, protected)
    audit.report["protected_suite_hashes"] = initial_hashes
    audit.report["discovered_suites"] = all_suites
    code = 1
    try:
        branch = git(root, "branch", "--show-current")
        audit.report["branch"] = branch
        audit.report["git_before"] = git(repo, "status", "--short")
        if branch != BRANCH:
            raise RuntimeError("Rama inesperada: " + branch + ". Cambia manualmente a " + BRANCH + ".")
        missing = sorted(set(BASELINE_REQUIRED) - set(all_suites))
        if missing:
            raise RuntimeError("Faltan suites ya aprobadas: " + ", ".join(missing))
        config, patch = plan(root, audit)
        audit.report["planned_files"] = list(config) + list(patch)
        print("Suites detectadas:", len(all_suites), "| Protegidas:", len(protected))
        print("Cambios previstos:", ", ".join(audit.report["planned_files"]) or "ninguno")
        if args.dry_run:
            audit.report["status"] = "DRY RUN"
            return 0
        if not args.check_only:
            audit.apply(config)
        base_code, base_tests, base_summary = audit.tests("baseline", protected)
        baseline_ok = verify_summary(base_summary, base_code)
        if set(base_tests) != set(protected):
            baseline_ok = False
        if baseline_ok and not args.check_only:
            audit.apply(patch)
        elif not baseline_ok:
            audit.report["notes"].append("Baseline no aprobado. No se reemplazaron las suites pendientes.")
        final_code, final_tests, final_summary = audit.tests("regression")
        # Validate identities, not only aggregate counts; avoid hiding a regression
        # by adding more passing tests.
        same_cases = all(sorted(items) == sorted(final_tests.get(p, [])) for p, items in base_tests.items())
        same_bytes = integrity(root, protected) == initial_hashes
        audit.report["preserved_suite_count"] = len(protected)
        audit.report["baseline_cases_preserved"] = same_cases
        audit.report["baseline_files_unchanged"] = same_bytes
        pending_ok = all(final_tests.get(p) and all(s == "passed" for _, s in final_tests[p])
                         for p in (APP, LEGACY, DASH))
        # Build into external directory, preserving local build/ and avoiding deployment.
        build_code = audit.run("build", ["build"], {"BUILD_PATH": str(out / "build")})
        build_ok = build_code == 0 and (out / "build/index.html").is_file()
        try:
            git(root, "diff", "--check")
            git(root, "diff", "--cached", "--check")
            diff_ok = True
        except RuntimeError as ex:
            audit.report["notes"].append(str(ex))
            diff_ok = False
        audit.report["git_diff_check"] = diff_ok
        audit.report["build_ok"] = build_ok
        audit.report["git_after"] = git(repo, "status", "--short")
        if baseline_ok and verify_summary(final_summary, final_code) and pending_ok and same_cases and same_bytes and build_ok and diff_ok:
            audit.report["status"] = "PASS"
            code = 0
        else:
            audit.report["status"] = "FAIL"
            audit.report["notes"].append("Revisar logs y diferencias. No se realizó commit ni despliegue.")
        return code
    except (Exception, KeyboardInterrupt) as ex:
        audit.report["status"] = "FAIL"
        audit.report["error"] = str(ex) or type(ex).__name__
        (out / "error.log").write_text(traceback.format_exc(), encoding="utf-8")
        print("ERROR:", audit.report["error"], file=sys.stderr)
        return 1
    finally:
        audit.report["baseline_files_unchanged"] = integrity(root, protected) == initial_hashes
        audit.write_report()
        print("\nRESULTADO:", audit.report["status"], "\nInforme:", out / "report.md", flush=True)
        if audit.report["changes"]:
            print("Respaldos:", audit.backups, "\nLos archivos nuevos constan en report.json.", flush=True)

if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")
    try:
        sys.exit(main())
    except Exception as exc:
        print("ERROR:", exc, file=sys.stderr)
        sys.exit(1)
