# Chuleta del examen DSW · Sprint 2 (autenticación y RBAC)

Todo se ejecuta desde la carpeta `backend`, salvo git (desde la raíz del proyecto).
Probado entero el 30/11/2026 con una base de datos vacía, como la de IsardVDI: los 8 apartados funcionan con los pasos de esta guía.

**Entidad elegida:** `student` (épica 3, HU-04, la tabla RBAC de Iván en el `README.md`). EXAMINER solo tiene `student:read`.

---

## 0. Antes del examen (en casa)

- [ ] Que `Sprint-2` en GitHub tenga todo: autenticación, `authorize` en las rutas y los seeders de permisos. Hoy lo tiene (commit `1f67a24`).
- [ ] Opcional, pero ahorra tiempo: subir a `Sprint-2` el cambio de la contraseña mínima (ver 4.3), porque `examen` tiene solo 6 letras.
- [ ] Tener Bruno con la colección `bruno/prisma-auth.json` importada.
- [ ] Saber hacer pantallazos rápido (Win + Shift + S) y dónde guardarlos: `backend/docs/screenshots`.

---

## 1. Arranque en IsardVDI (unos 10 minutos)

```bash
git clone https://github.com/Praivet/Prisma-FP-Canarias.git
cd Prisma-FP-Canarias
git switch -c examen-ivan origin/Sprint-2     # OJO: en GitHub se llama "Sprint-2", con S mayúscula
cd backend
npm install
mkdir -p docs/screenshots
```

### `.env.development`: cambia SOLO estas líneas

```env
NODE_ENV=development
PORT=3000
DB_NAME=examen
DB_USER=postgres
DB_PASSWORD=examen
```

⚠️ **No borres `JWT_SECRET` ni `JWT_EXPIRES_IN`.** El `.env` del enunciado no los trae: si copias el suyo tal cual, el login y el registro darán **500 "JWT_SECRET no está configurado"**.

### Crear las tablas y meter los datos (el orden importa)

1. Terminal 1: `npm run dev` y **espera** a que salga `Servidor funcionando en http://localhost:3000`. `sync()` crea todas las tablas en la BD `examen`.
2. Terminal 2: `npm run db:seeders` → deben salir los 41 seeders con `migrated`, sin `ERROR`.

Si lanzas los seeders antes de que arranque el servidor, sale `no existe la relación «academic_years»`: espera a que arranque y repite el paso 2 (solo ejecuta los que faltan).

Usuarios del seeder (contraseña `Password123!`): `admin@`, `coordinator@`, `teacher@`, `student@` y `locked@prismafp.test`.

---

## 2. Plan con tiempos

| # | Apartado | Nota | Tiempo |
|---|---|---|---|
| — | Arranque (sección 1) | — | 10 min |
| 1 | Columna EXAMINER en la tabla RBAC + pantallazo | 10 % | 5 min |
| 2 | Seeder EXAMINER + pantallazo | 20 % | 10 min |
| 3 | Registro `examen@examen.es` + pantallazo | 10 % | 5 min |
| — | Darle el rol EXAMINER en pgAdmin | — | 3 min |
| 4 | GET con EXAMINER (200) | 10 % | 3 min |
| 5 | POST con EXAMINER (403) | 10 % | 3 min |
| 6 | Mismo POST con ADMIN (201) | 10 % | 5 min |
| 7 | Login `examen@examen.es` | 10 % | 3 min |
| 8 | Endpoint "modificados después de una fecha" | 20 % | 15 min |

Orden recomendado: **1 → 2 → 4.3 (contraseña) → 3 → rol → 7 → 4 → 5 → 6 → 8**. Deja el 8 para el final, pero no lo saltes: vale un 20 %.

Pantallazos: uno por apartado, con nombres claros (`01-rbac.png`, `02-seeder.png`… `08-updated-after.png`). En Bruno tiene que verse **la petición a la izquierda y la respuesta a la derecha**.

---

## 3. Apartado 1 · Tabla RBAC con EXAMINER (10 %)

En `README.md`, en la tabla de la **épica 3 (HU-04)**, añade la columna `EXAMINER`: ✅ **solo** en `student:read` y ❌ en todo lo demás.

```markdown
| Permission | ADMIN | COORDINATOR | TEACHER | STUDENT | EXAMINER |
|------------|:-----:|:-----------:|:-------:|:-------:|:--------:|
| `student:read` | ✅ | ✅¹ | ✅² | ✅³ | ✅ |
| `student:create` | ✅ | ❌ | ✅² | ❌ | ❌ |
...  (❌ en EXAMINER en todas las demás filas)
```

Pantallazo: la tabla con la columna nueva (vista previa del Markdown en VS Code: Ctrl + Shift + V).

---

## 4. Apartado 2 · Seeder del rol EXAMINER (20 %)

### 4.1 El seeder

Crea `database/seeders/20261130120000-seed-examiner-role.js`. El número solo tiene que ser mayor que el de los otros seeders, para que se ejecute el último.

```js
'use strict';

// Examen Sprint 2: rol EXAMINER con permiso SOLO de lectura sobre student (student:read).
// Busca los ids por nombre/código: así no depende de qué id tenga cada fila en la BD.

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('roles', [
      { name: 'EXAMINER', description: 'Examen Sprint 2: solo puede leer students' },
    ], {});

    const [role] = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE name = 'EXAMINER'",
      { type: Sequelize.QueryTypes.SELECT }
    );
    const [permission] = await queryInterface.sequelize.query(
      "SELECT id FROM permissions WHERE code = 'student:read'",
      { type: Sequelize.QueryTypes.SELECT }
    );

    // role_permissions no tiene columna id: solo role_id y permission_id.
    await queryInterface.bulkInsert('role_permissions', [
      { role_id: role.id, permission_id: permission.id },
    ], {});
  },

  async down (queryInterface, Sequelize) {
    const [role] = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE name = 'EXAMINER'",
      { type: Sequelize.QueryTypes.SELECT }
    );
    if (!role) return;
    await queryInterface.bulkDelete('user_roles', { role_id: role.id }, {});
    await queryInterface.bulkDelete('role_permissions', { role_id: role.id }, {});
    await queryInterface.bulkDelete('roles', { id: role.id }, {});
  }
};
```

⚠️ **No pongas `id:`** en `role_permissions` ni en `user_roles`: esas tablas no tienen columna `id` y el seeder falla.

### 4.2 Ejecutarlo y demostrarlo

```bash
npm run db:seeders        # solo ejecuta los pendientes: sale "seed-examiner-role: migrated"
```

En pgAdmin (Query Tool sobre la BD `examen`), para el pantallazo:

```sql
SELECT r.name, p.code
FROM roles r
JOIN role_permissions rp ON rp.role_id = r.id
JOIN permissions p ON p.id = rp.permission_id
WHERE r.name = 'EXAMINER';
-- Debe salir UNA fila: EXAMINER | student:read
```

Pantallazo: la terminal con `migrated` y el resultado de la consulta.

Si te equivocas: `npx cross-env NODE_ENV=development sequelize-cli db:seed:undo --options-path database/.sequelizerc --seed 20261130120000-seed-examiner-role.js`, corriges y vuelves a lanzarlo.

### 4.3 Contraseña mínima (necesario para el apartado 3)

El registro exige 8 caracteres y `examen` tiene 6. En `src/modules/auth/auth.controller.ts`:

```ts
if (String(password).length < 6) {
  res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
  return;
}
```

Si no lo cambias, el registro de `examen@examen.es` da **400**.

---

## 5. Apartado 3 · Registro en Bruno (10 %)

`POST http://localhost:3000/api/auth/register`

- **Auth → Basic:** usuario `examen@examen.es`, contraseña `examen`.
- **Body → JSON** (obligatorio; si falta, da 400):

```json
{ "firstName": "Examen", "lastName": "Examen" }
```

Respuesta esperada: **201**, `"message": "Usuario registrado"`, `"token": "eyJ..."`, `"tokenType": "Bearer"` y `"roles": ["STUDENT"]`.
Pantallazo con el token visible a la derecha.

Si da 409, el usuario ya existe: vale con hacer login (apartado 7).

### Darle el rol EXAMINER (pgAdmin)

El registro le pone STUDENT. Cámbialo por EXAMINER:

```sql
UPDATE user_roles
SET role_id = (SELECT id FROM roles WHERE name = 'EXAMINER')
WHERE user_id = (SELECT id FROM users WHERE email = 'examen@examen.es');

-- Comprobar: debe salir solo EXAMINER
SELECT r.name FROM user_roles ur
JOIN roles r ON r.id = ur.role_id
JOIN users u ON u.id = ur.user_id
WHERE u.email = 'examen@examen.es';
```

`authorize` lee los roles de la BD en cada petición, así que funciona incluso con el token del registro. Aun así, haz el login del apartado 7 para que la respuesta muestre `"roles": ["EXAMINER"]`.

---

## 6. Apartado 7 · Login en Bruno (10 %)

`POST http://localhost:3000/api/auth/login`, **Auth → Basic** con `examen@examen.es` / `examen`, sin body.

Respuesta: **200**, `"message": "Login correcto"`, el token y `"roles": ["EXAMINER"]`. Pantallazo con el token visible.

**Copia el token:** lo usarás en los apartados 4, 5 y 8 (Auth → Bearer Token).

---

## 7. Apartados 4, 5 y 6 · GET y POST de students

| # | Petición | Auth (Bearer) | Esperado |
|---|---|---|---|
| 4 | `GET /api/students` | token de `examen@examen.es` | **200** y la lista |
| 5 | `POST /api/students` | token de `examen@examen.es` | **403** `{"message": "Forbidden: insufficient permissions"}` |
| 6 | `POST /api/students` (el mismo) | token de `admin@prismafp.test` | **201** con el alumno creado |

Para el token de ADMIN: login con Basic `admin@prismafp.test` / `Password123!`.

Body del POST (5 y 6):

```json
{
  "userId": 1,
  "nationalId": "12345678Z",
  "firstName": "Alumno",
  "lastName": "Examen",
  "email": "alumno.examen@prismafp.test"
}
```

`userId` tiene que ser un usuario que **todavía no tenga alumno**: un usuario solo puede tener un student. En la BD del ensayo el 1 (admin) estaba libre. Para comprobarlo:

```sql
SELECT u.id, u.email FROM users u
LEFT JOIN students s ON s.user_id = u.id
WHERE s.id IS NULL;
```

Si el 6 da 400 o 409, mira el mensaje: falta un campo, o `nationalId`/`email` ya existen. Cámbialos por otros.

---

## 8. Apartado 8 · Modificados después de una fecha (20 %)

Endpoint nuevo: `GET /api/students/updated-after/:date`. Tres cambios en `src/modules/student/`:

**`student.service.ts`** (`Op` ya está importado arriba):

```ts
// EXAMEN: alumnos modificados (updatedAt) despues de una fecha.
static async findAllUpdatedAfter(date: Date) {
  return Student.findAll({
    where: { updatedAt: { [Op.gt]: date } },
    order: [["updatedAt", "ASC"]],
  });
}
```

**`student.controller.ts`:**

```ts
// EXAMEN: GET /api/students/updated-after/:date  ->  p. ej. /updated-after/2026-11-30 o /updated-after/2026-11-30T10:00:00
static async getAllUpdatedAfter(req: Request, res: Response, next: NextFunction) {
    try {
        const date = new Date(String(req.params.date));
        if (Number.isNaN(date.getTime())) {
            res.status(400).json({ message: "Fecha no valida. Usa el formato AAAA-MM-DD" });
            return;
        }
        res.json(await StudentService.findAllUpdatedAfter(date));
    } catch (error) {
        next(error);
    }
}
```

**`student.routes.ts`**, **antes** de `router.get("/:id", ...)`, porque si va después, Express cree que `updated-after` es un id:

```ts
router.get("/updated-after/:date", authorize("student:read"), StudentController.getAllUpdatedAfter);
```

Lleva `authorize("student:read")`: así el EXAMINER puede usarlo, que es lo que pide el enunciado ("con el rol").

Prueba en Bruno con el token de `examen@examen.es`. Resultados del ensayo:

| URL | Resultado |
|---|---|
| `/api/students/updated-after/2020-01-01` | 200, todos |
| `/api/students/updated-after/2999-01-01` | 200, `[]` |
| `/api/students/updated-after/no-es-fecha` | 400 |

Para que el pantallazo demuestre el filtro, pon una fecha con hora entre la de los seeders y la del alumno creado en el apartado 6: mira los `updatedAt` en la respuesta del GET. Ejemplo: si los seeders son de las 09:05 y el alumno de las 09:40 de ese día, `/updated-after/AAAA-MM-DDT09:20:00` (con la fecha del examen) debe devolver solo el alumno del apartado 6. Ojo: `updatedAt` sale en hora UTC (la "Z" del final).

---

## 9. Si algo falla

| Síntoma | Causa y solución |
|---|---|
| Login o registro: 500 "JWT_SECRET no está configurado" | Falta `JWT_SECRET` en `.env.development`. |
| Registro: 400 "al menos 8 caracteres" | No has hecho el apartado 4.3. |
| Registro: 400 "firstName y lastName son obligatorios" | Falta el body JSON. |
| 401 "Se requiere un token Bearer" | No has puesto Auth → Bearer Token en Bruno. |
| 401 "Token no válido o caducado" | Token mal copiado o de hace más de 1 h: vuelve a hacer login. |
| 403 en el GET del apartado 4 | `examen@examen.es` no tiene EXAMINER, o el seeder no creó `student:read` para EXAMINER (repite las consultas SQL de 4.2 y 5). |
| 404 en `/updated-after/...` | La ruta está después de `/:id`, o el servidor no se ha reiniciado (mira la terminal de `npm run dev`). |
| Seeder: `no existe la columna «id»` | Has puesto `id:` en `role_permissions` o `user_roles`. |
| Seeders: `no existe la relación ...` | Las tablas no existen: arranca antes `npm run dev`. |

**No quites `bearerAuth` ni `authorize`:** el enunciado dice que entonces no se corrige.

---

## 10. Lista final antes de entregar

- [ ] Estás en la rama `examen-ivan`.
- [ ] `backend/docs/screenshots` tiene los 8 pantallazos (1, 2, 3, 4, 5, 6, 7 y 8).
- [ ] En el README, EXAMINER solo tiene ✅ en `student:read`.
- [ ] Está el seeder `seed-examiner-role` y funciona.
- [ ] Haz commit en `examen-ivan`. No hace falta subirlo a GitHub: se corrige en la máquina de IsardVDI.
