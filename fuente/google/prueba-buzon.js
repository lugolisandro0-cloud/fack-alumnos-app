// Buzón: el contenido llega solo desde el Drive, sin pisar lo que decidieron ellos.
const { crearEntorno } = require("./simulador");
const assert = require("assert"), fs = require("fs");
const B = "1SqLuKRK4U4FWmo4zQvxsi_8XQyqNeUr0y3X7Y68k6uw", L1 = "L".repeat(44), L2 = "M".repeat(44), L3 = "N".repeat(44);
const fila = o => JSON.stringify(o);
const pz = (id, o) => Object.assign({ id, rev: 1, fecha: "2026-12-24", tipo: "carrusel", titulo: "Jueves 🎄 " + id, placas: [{ k: "cta", t: "CLASES", i: ["ñandú"] }] }, o);
const archivos = {};
const g = crearEntorno({ ahora: new Date("2026-12-23T12:00:00Z"), archivos });
const P = b => g.post(b), D = P({ accion: "crearDueno", nombre: "Felipe", contrasena: "felipe123" });
const sync = (cambios = []) => { delete g.cache.buzon_chk; const r = P({ accion: "sync", token: D.token, since: "", cambios }); assert(r.ok, JSON.stringify(r)); return r.filas.filter(f => f.col === "contenido" && !f.deleted); };
assert.equal(sync().length, 0, "sin acceso al buzón, la app sigue andando");
archivos[B] = { nombre: "FACK buzón de contenido" };
assert.equal(sync().length, 0, "buzón vacío");
archivos[L1] = { filas: ["contenido", fila(pz("p1")), fila(pz("p2")), fila(pz("p3")), fila(pz("p4")), "roto!!", fila({ id: "x" }), fila(pz("p|5"))] };
archivos[B].nombre = "FACK buzón de contenido · " + L1;
let c = sync();
assert.equal(c.length, 4, "suma las válidas y saltea las rotas");
assert.equal(c[0].data.titulo, "Jueves 🎄 p1"); assert.equal(c[0].data.placas[0].i[0], "ñandú"); assert.equal(c[0].data.estado, "revisar");
// ellos deciden
const de = id => c.find(f => f.id === id).data;
sync([{ col: "contenido", id: "p1", data: { ...de("p1"), estado: "aprobado" } }, { col: "contenido", id: "p2", data: { ...de("p2"), titulo: "Editado", fecha: "2026-12-30" } }, { col: "contenido", id: "p3", deleted: true }]);
archivos[L2] = { filas: ["contenido", fila(pz("p1", { rev: 2, titulo: "v2" })), fila(pz("p2")), fila(pz("p3", { rev: 5 })), fila(pz("p4", { rev: 2, titulo: "v2" })), fila(pz("p6"))] };
archivos[B].nombre += " " + L2;
c = sync();
assert.equal(de("p1").titulo, "Jueves 🎄 p1", "aprobada: no se toca");
assert.equal(de("p2").titulo, "Editado", "misma revisión: no se toca"); assert.equal(de("p2").fecha, "2026-12-30");
assert(!c.some(f => f.id === "p3"), "borrada: no vuelve"); assert.equal(de("p4").titulo, "v2", "corrige"); assert(c.some(f => f.id === "p6"), "suma");
// no repite lotes; un lote inaccesible no frena la app ni se da por hecho
const antes = JSON.stringify(c); c = sync(); assert.equal(JSON.stringify(c), antes);
archivos[B].nombre += " " + L3; c = sync(); assert.equal(c.length, 4);
archivos[L3] = { filas: ["contenido", fila(pz("p7"))] }; c = sync(); assert(c.some(f => f.id === "p7"), "lo toma cuando aparece");
// respeta la espera de 10 minutos
archivos[B].nombre += " " + "Q".repeat(44); archivos["Q".repeat(44)] = { filas: ["contenido", fila(pz("p8"))] };
assert(!P({ accion: "sync", token: D.token, since: "", cambios: [] }).filas.some(f => f.id === "p8"), "espera");
// el lote real
if (process.argv[2]) { archivos["R".repeat(44)] = { filas: fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map(x => x.slice(1, -1).replace(/""/g, "\"")) }; archivos[B].nombre = "R".repeat(44); c = sync(); console.log(c.filter(f => /^p2026/.test(f.id)).map(f => f.data.fecha + " " + f.data.titulo).join("\n")); }
console.log("BUZON OK");
