// Contenido de Instagram: lo ven y editan los dos; valida; no toca otros datos; hoja legible.
const { crearEntorno } = require("./simulador");
const assert = require("assert");
const g = crearEntorno({ ahora: new Date("2026-12-22T15:00:00Z") });
const P = b => g.post(b);
const D = P({ accion: "crearDueno", nombre: "Felipe", contrasena: "felipe123" });
const inv = P({ accion: "invitar", token: D.token });
const A = P({ accion: "unirse", codigo: inv.codigo, nombre: "Licha", contrasena: "licha123" });
const sync = (tok, cambios = [], since = "") => { const r = P({ accion: "sync", token: tok, since, cambios }); assert(r.ok, JSON.stringify(r)); return r; };
const datos = id => { const f = g.sheets._datos.data.find(x => x[0] === "contenido" && x[1] === id); return f && f[3] !== "1" ? JSON.parse(f[2]) : null; };
const pieza = o => Object.assign({ fecha: "2027-01-05", tipo: "carrusel", titulo: "Ganancia", estado: "revisar", caption: "Hola", falta: [{ q: "Voz", quien: "Felipe", ok: false }], placas: [] }, o);
sync(D.token, [{ col: "alumnos", id: "ana", data: { nombre: "Ana", curso: "Canto", cuota: 50000, diaPago: 10, inicio: "2026-11", activo: true, clases: [] } }]);
let r = sync(A.token, [{ col: "contenido", id: "p1", data: pieza() }]);
assert(r.contenido === true, "el servidor avisa que tiene la función");
assert.equal(datos("p1").por, "admin", "el administrador carga");
assert(!r.filas.some(f => f.col === "alumnos" && f.data.cuota), "sigue sin ver cuotas");
r = sync(D.token);
assert(r.filas.some(f => f.col === "contenido" && f.id === "p1"), "el dueño la ve");
sync(D.token, [{ col: "contenido", id: "p1", data: pieza({ estado: "aprobado" }) }]);
r = sync(A.token);
assert.equal(r.filas.find(f => f.id === "p1").data.estado, "aprobado", "el administrador ve la aprobación");
// inválidos: no se guardan y se devuelve la versión real
for (const t of [D.token, A.token]) {
  r = sync(t, [{ col: "contenido", id: "p1", data: pieza({ estado: "otro" }) }, { col: "contenido", id: "p2", data: pieza({ fecha: "mañana" }) }, { col: "contenido", id: "p3", data: pieza({ tipo: "x" }) }, { col: "contenido", id: "p4", data: pieza({ caption: "a".repeat(45000) }) }, { col: "contenido", id: "a|b", data: pieza() }], "9999");
  assert.equal(datos("p1").estado, "aprobado");
  assert(!datos("p2") && !datos("p3") && !datos("p4") && !datos("a|b"), "rechaza inválidos");
  assert(r.filas.some(f => f.id === "p1" && f.data.estado === "aprobado") && r.filas.some(f => f.id === "p2" && f.deleted), "devuelve la versión real");
}
const h = g.sheets.Contenido;
assert(h.data.some(x => x[2] === "Ganancia" && x[3] === "Aprobado" && x[5] === "Voz (Felipe)"), JSON.stringify(h.data));
sync(A.token, [{ col: "contenido", id: "p1", deleted: true }]);
assert(!datos("p1"), "borra");
assert(!g.sheets.Contenido.data.some(x => x[2] === "Ganancia"), "sale de la hoja");
assert(P({ accion: "sync", token: "", cambios: [{ col: "contenido", id: "p9", data: pieza() }] }).ok === false && !datos("p9"), "sin sesión no entra");
console.log("CONTENIDO OK");
