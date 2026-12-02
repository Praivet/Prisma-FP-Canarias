# Chuleta corta · Examen DSW Sprint 2 (roles y permisos)

Ejemplo: rol **REVIEWER** con `student-skill:read` + `student-skill:update`.
En el examen cambia solo lo marcado con 👉 (nombre del rol, permisos, email).
Todo desde `backend`.

---

## 0. Arranque

```bash
git switch -c examen-ivan origin/Sprint-2
cd backend && npm install && mkdir -p docs/screenshots
```

`.env.development` → `DB_NAME=examen`, `DB_PASSWORD=examen` y que esté `JWT_SECRET`.

1. Terminal 1: `npm run dev` (espera a "Servidor funcionando").
2. Terminal 2: `npm run db:seeders`.

Contraseña corta: en `src/modules/auth/auth.controller.ts` → `length < 6`.

📸 Capturas en `backend/docs/screenshots` (01-rbac.png … 08-consulta.png).

---

## 1. Tabla RBAC (`README.md`, Épica 3)

Añade la columna 👉 `REVIEWER`: ✅ solo en los permisos que pide, ❌ en el resto.

```
| Permission | ADMIN | COORDINATOR | TEACHER | STUDENT | REVIEWER |
| `student-skill:read`   | ✅ | ✅ | ✅ | ✅ | ✅ |
| `student-skill:update` | ✅ | ❌ | ✅ | ❌ | ✅ |
| `student-skill:create` | ✅ | ❌ | ✅ | ❌ | ❌ |
| `student-skill:delete` | ✅ | ❌ | ✅ | ❌ | ❌ |
```

📸 Vista previa con Ctrl+Shift+V.

---

## 2. Seeder

```bash
npx sequelize-cli seed:generate --name seed-reviewer-role --options-path database/.sequelizerc
```

Renombra el archivo a `.cjs` y rellénalo:

```js
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // PASO 1: crear el rol (sin id)
    await queryInterface.bulkInsert("roles", [
      { name: "REVIEWER", description: "Can read and update student skills" }, // 👉
    ]);

    // PASO 2: buscar los ids (un SELECT por cada cosa)
    const [role] = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE name = 'REVIEWER'", // 👉
      { type: Sequelize.QueryTypes.SELECT },
    );
    const [permissionRead] = await queryInterface.sequelize.query(
      "SELECT id FROM permissions WHERE code = 'student-skill:read'", // 👉
      { type: Sequelize.QueryTypes.SELECT },
    );
    const [permissionUpdate] = await queryInterface.sequelize.query(
      "SELECT id FROM permissions WHERE code = 'student-skill:update'", // 👉
      { type: Sequelize.QueryTypes.SELECT },
    );

    // PASO 3: unir rol y permisos en la tabla intermedia (una fila por permiso)
    await queryInterface.bulkInsert("role_permissions", [
      { role_id: role.id, permission_id: permissionRead.id },
      { role_id: role.id, permission_id: permissionUpdate.id },
    ]);
  },

  async down(queryInterface, Sequelize) {
    const roles = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE name = 'REVIEWER'", // 👉
      { type: Sequelize.QueryTypes.SELECT },
    );
    const ids = roles.map((r) => r.id);

    await queryInterface.bulkDelete("user_roles", { role_id: ids });
    await queryInterface.bulkDelete("role_permissions", { role_id: ids }); // role_permissions, NO roles_permissions
    await queryInterface.bulkDelete("roles", { id: ids });
  },
};
```

Si solo pide **un** permiso, borra `permissionUpdate` y deja una fila en el PASO 3.

```bash
npm run db:seeders     # 📸 "seed-reviewer-role: migrated"
```

Si falla a medias: `DELETE FROM roles WHERE name = 'REVIEWER';` en pgAdmin, corrige y repite.

---

## 3. Registro en Bruno

`POST {{baseUrl}}/auth/register` (`baseUrl` = `http://localhost:3000/api`)

- Auth → **Basic**: 👉 `revisor@examen.es` / `examen`
- Body JSON: `{ "firstName": "Revisor", "lastName": "Examen" }`
- Vars → Post Response: `token` = `res.body.token`

Esperado: **201** con token. 📸

---

## 4. Darle el rol (pgAdmin → BD `examen` → Query Tool)

```sql
UPDATE user_roles
SET role_id = (SELECT id FROM roles WHERE name = 'REVIEWER')
WHERE user_id = (SELECT id FROM users WHERE email = 'revisor@examen.es');

-- comprobar: debe salir REVIEWER
SELECT u.email, r.name FROM users u
JOIN user_roles ur ON ur.user_id = u.id
JOIN roles r ON r.id = ur.role_id
WHERE u.email = 'revisor@examen.es';
```

---

## 5. Peticiones en Bruno

| Apdo. | Petición | Auth | Esperado |
|---|---|---|---|
| Login rol | `POST /auth/login` | Basic 👉 `revisor@examen.es` / `examen` · Vars `token` | **200**, roles REVIEWER 📸 |
| Login admin | `POST /auth/login` | Basic `admin@prismafp.test` / `Password123!` · Vars `tokenAdmin` | 200 |
| Permitido | `GET /student-skills` o `PUT /student-skills/1/1` | Bearer `{{token}}` | **200** 📸 |
| Prohibido | `DELETE /student-skills/1/1` o `POST /student-skills` | Bearer `{{token}}` | **403** 📸 |
| Admin | el mismo `POST /student-skills` | Bearer `{{tokenAdmin}}` | **201** 📸 |

Body del PUT: `{ "proficiencyLevel": "expert" }`
Body del POST: `{ "studentId": 2, "skillId": 3, "proficiencyLevel": "basic" }` (pareja que **no** exista).

Buscar una pareja libre:

```sql
SELECT s.id AS student_id, k.id AS skill_id
FROM students s CROSS JOIN skills k
WHERE NOT EXISTS (SELECT 1 FROM student_skills ss
                  WHERE ss.student_id = s.id AND ss.skill_id = k.id)
LIMIT 1;
```

---

## 6. Consulta (20 %)

Tres archivos en `src/modules/<modulo>/`. La ruta va **encima** de `/:id`.

**service** (`import { Op } from "sequelize";`)

```ts
static async findAllUpdatedBetween(from: string, to: string) {
  return StudentSkill.findAll({
    where: { updatedAt: { [Op.between]: [from, to] } }, // después de: { [Op.gt]: date }
    include: [
      { model: Student, as: "student", attributes: ["firstName", "lastName"] },
      { model: Skill, as: "skill", attributes: ["name"] },
    ],
    order: [["updatedAt", "DESC"]],
  });
}
```

**controller**

```ts
static async getAllUpdatedBetween(req: Request, res: Response, next: NextFunction) {
  try {
    const from = String(req.params.from);
    const to = String(req.params.to);
    if (Number.isNaN(Date.parse(from)) || Number.isNaN(Date.parse(to))) {
      res.status(400).json({ message: "Fechas no válidas. Formato: AAAA-MM-DD" });
      return;
    }
    res.json(await StudentSkillService.findAllUpdatedBetween(from, to));
  } catch (error) {
    next(error);
  }
}
```

**routes**

```ts
router.get("/updated-between/:from/:to", authorize("student-skill:read"), StudentSkillController.getAllUpdatedBetween);
```

Bruno: `GET {{baseUrl}}/student-skills/updated-between/2026-12-01/2026-12-03` con `{{token}}` → **200** 📸
(La misma fecha en los dos lados devuelve `[]`.)

---

## 7. Si falla

| Error | Qué hacer |
|---|---|
| **500** | Mira la terminal de `npm run dev`: `duplicate key` → cambia ids; `foreign key` → id que no existe; `cannot be null` → falta un campo; `JWT_SECRET` → añádelo al `.env` |
| 400 "8 caracteres" | `length < 6` en `auth.controller.ts` |
| 401 | Auth → Bearer `{{token}}` y haz antes el login |
| `{{token}}` en rojo | Falta Vars → Post Response y enviar el login |
| 403 donde debe dar 200 | Repite el SELECT del paso 4 y revisa `role_permissions` |
| 404 en la consulta | La ruta está debajo de `/:id` o no reiniciaste |
| `duplicate key roles_name_key` | El rol ya existe: `DELETE FROM roles WHERE name='REVIEWER';` |

No toques `bearerAuth` ni `authorize`. Al final: 8 capturas en `backend/docs/screenshots` y commit en `examen-ivan`.
