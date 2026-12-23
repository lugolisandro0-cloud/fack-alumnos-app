// Ida y vuelta: lo que hacen en la app llega a Claude y la corrección de Claude vuelve a la app.
const { crearEntorno } = require("./simulador");
const assert = require("assert");
const B = "1SqLuKRK4U4FWmo4zQvxsi_8XQyqNeUr0y3X7Y68k6uw", R = "1mU0FKnG55fmN5OPfWW4uPc1KLidD58FhygQqTkN5cWg", L1 = "L".repeat(44);
const archivos = {}, g = crearEntorno({ ahora: new Date("2026-12-23T12:00:00Z"), archivos });
const P = b => g.post(b), D = P({ accion: "crearDueno", nombre: "Felipe", contrasena: "felipe123" });
const inv = P({ accion: "invitar", token: D.token }), A = P({ accion: "unirse", codigo: inv.codigo, nombre: "Licha", contrasena: "licha123" });
const sync = (tok, cambios = []) => { delete g.cache.buzon_chk; delete g.cache.resp_chk; const r = P({ accion: "sync", token: tok, since: "", cambios }); assert(r.ok, JSON.stringify(r)); return r.filas.filter(f => f.col === "contenido" && !f.deleted); };
const pz = o => Object.assign({ fecha: "2027-01-05", tipo: "carrusel", titulo: "Ganancia", estado: "revisar", rev: 1, caption: "a" }, o);
sync(D.token, [{ col: "alumnos", id: "ana", data: { nombre: "Ana Secreta", curso: "Canto", cuota: 98765, telefono: "1155", inicio: "2026-11", activo: true, clases: [] } }, { col: "contenido", id: "p1", data: pz() }, { col: "contenido", id: "p2", data: pz({ fecha: "2027-01-04" }) }]);
assert(sync(A.token).length === 2, "sin la planilla de respuestas la app sigue andando");
archivos[R] = { nombre: "FACK respuestas de la app" };
const leer = () => { const [h, ...f] = archivos[R].hoja.data; return f.map(x => Object.fromEntries(h.map((k, i) => [k, x[i]]))); };
sync(A.token, [{ col: "contenido", id: "p1", data: pz({ caption: "editado por mí", estado: "cambios", pedido: "=más corto" }) }]);
let f = leer();
assert.equal(f.length, 2); assert.equal(f[0].id, "p1", "los pedidos van primero");
assert.equal(f[0].pedido, "=más corto"); assert.equal(f[0].ultimo_cambio_de, "Licha"); assert.equal(JSON.parse(f[0].pieza).caption, "editado por mí");
assert(!/Secreta|98765|1155/.test(JSON.stringify(archivos[R].hoja.data)), "no sale nada de alumnos ni cobros");
// Claude corrige partiendo de lo que hay en la app
const base = JSON.parse(f[0].pieza);
archivos[L1] = { filas: ["contenido", JSON.stringify({ ...base, titulo: "Corto", rev: Number(f[0].rev) + 1 })] };
archivos[B] = { nombre: "FACK buzón de contenido · " + L1 };
const c = sync(D.token).find(x => x.id === "p1").data;
assert.equal(c.titulo, "Corto"); assert.equal(c.caption, "editado por mí", "no se pierde lo editado"); assert.equal(c.estado, "revisar"); assert.equal(c.pedido, "");
f = leer(); assert.equal(f.find(x => x.id === "p1").rev, "2"); assert.equal(f.find(x => x.id === "p1").ultimo_cambio_de, "Claude"); assert(!f.some(x => x.pedido));
// aprobar, mover y borrar
sync(D.token, [{ col: "contenido", id: "p1", data: { ...c, estado: "aprobado", fecha: "2027-01-12" } }, { col: "contenido", id: "p2", deleted: true }]);
f = leer(); assert.equal(f.find(x => x.id === "p1").estado, "aprobado"); assert.equal(f.find(x => x.id === "p1").fecha, "2027-01-12"); assert.equal(f.find(x => x.id === "p2").estado, "borrada");
// sin cambios no reescribe; si falla, reintenta
archivos[R].hoja.data.length = 0; sync(D.token); assert.equal(archivos[R].hoja.data.length, 0, "sin cambios no escribe");
const guardado = archivos[R]; delete archivos[R]; sync(A.token, [{ col: "contenido", id: "p3", data: pz() }]); archivos[R] = guardado; sync(A.token); assert(leer().some(x => x.id === "p3"), "reintenta");
console.log("RESPUESTAS OK");
