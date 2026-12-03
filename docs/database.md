# Base de datos (Supabase / PostgreSQL)

Migraciones en `supabase/migrations/`, catálogos en `supabase/seed.sql` (se genera con `node scripts/gen-seed.js`).

## Diagrama entidad-relación

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1 a 1"
  PROFILES ||--|| USER_SETTINGS : tiene
  SCHOOLS |o--o{ PROFILES : pertenece
  SCHOOLS |o--o{ CLASS_GROUPS : pertenece
  PROFILES ||--o{ CLASS_GROUPS : "profesor de"
  CLASS_GROUPS ||--o{ GROUP_MEMBERS : contiene
  PROFILES ||--o{ GROUP_MEMBERS : "alumno en"
  PROFILES ||--o{ EXERCISE_ATTEMPTS : resuelve
  PROFILES ||--o{ EXAMS : presenta
  EXAMS ||--o{ EXERCISE_ATTEMPTS : "preguntas"
  EXAMS ||--o{ EXAM_TOPICS : incluye
  TOPICS ||--o{ EXAM_TOPICS : ""
  COURSE_UNITS ||--o{ TOPICS : agrupa
  TOPICS ||--o{ EXERCISE_KINDS : tiene
  EXERCISE_KINDS ||--o{ EXERCISE_ATTEMPTS : "tipo de"
  DIFFICULTY_LEVELS ||--o{ EXERCISE_ATTEMPTS : nivel
  ANSWER_TYPES ||--o{ EXERCISE_ATTEMPTS : "forma de respuesta"
  DIFFICULTY_LEVELS ||--o{ USER_SETTINGS : "nivel por defecto"
  STUDY_PLAN_WEEKS ||--o{ STUDY_PLAN_ITEMS : contiene
  STUDY_PLAN_WEEKS ||--o{ STUDY_PLAN_PROGRESS : ""
  PROFILES ||--o{ STUDY_PLAN_PROGRESS : marca
  ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : ""
  PROFILES ||--o{ USER_ACHIEVEMENTS : gana
  PROFILES ||--o{ SAVED_MOLECULES : guarda

  PROFILES { uuid id PK "= auth.users.id"
    citext username UK
    text display_name
    user_role role "alumno | profesor | admin"
    uuid school_id FK }
  USER_SETTINGS { uuid user_id PK,FK
    formula_mode formula_mode
    ui_theme theme
    bool exact_temp
    text default_level FK
    smallint daily_goal }
  SCHOOLS { uuid id PK
    text cct UK
    text name }
  CLASS_GROUPS { uuid id PK
    uuid teacher_id FK
    uuid school_id FK
    text name
    text school_year
    text join_code UK }
  GROUP_MEMBERS { uuid group_id PK,FK
    uuid student_id PK,FK
    timestamptz joined_at }
  COURSE_UNITS { text code PK
    text name }
  TOPICS { text code PK
    text unit_code FK
    text name }
  EXERCISE_KINDS { text topic_code PK,FK
    text code PK
    text name }
  DIFFICULTY_LEVELS { text code PK
    text name }
  ANSWER_TYPES { text code PK
    text name }
  EXAMS { uuid id PK
    uuid user_id FK
    text preset_code
    text label
    exam_mode mode
    text level_code FK "null = mixto"
    smallint time_limit_min
    timestamptz started_at
    timestamptz finished_at }
  EXAM_TOPICS { uuid exam_id PK,FK
    text topic_code PK,FK }
  EXERCISE_ATTEMPTS { bigint id PK
    uuid user_id FK
    text topic_code FK
    text kind_code FK
    text level_code FK
    text answer_type FK
    uuid exam_id FK "null = práctica libre"
    smallint question_no
    text prompt_text
    text user_answer
    text correct_answer
    numeric score "0 a 1"
    bool used_hint
    bool revealed
    int xp_earned "lo calcula el servidor"
    timestamptz created_at }
  STUDY_PLAN_WEEKS { smallint week_no PK
    text title }
  STUDY_PLAN_ITEMS { smallint week_no PK,FK
    smallint position PK
    text description }
  STUDY_PLAN_PROGRESS { uuid user_id PK,FK
    smallint week_no PK,FK
    timestamptz completed_at }
  ACHIEVEMENTS { text code PK
    text name
    int xp_reward }
  USER_ACHIEVEMENTS { uuid user_id PK,FK
    text achievement_code PK,FK
    timestamptz earned_at }
  SAVED_MOLECULES { uuid id PK
    uuid user_id FK
    text title "único por usuario"
    text formula
    jsonb structure
    bool is_public }
```

## Por qué está normalizada (3FN)

- **Cada dato vive en un solo lugar.** Los nombres de temas, unidades, niveles y tipos de ejercicio están en catálogos. Las tablas de actividad solo guardan sus llaves.
- **Nada calculable se guarda.** El XP total, la calificación de un examen, la racha de días y el avance por tema se obtienen con vistas (`user_stats`, `exam_results`, `topic_progress`, `daily_activity`, `group_progress`). Así no se pueden desincronizar.
- **Llaves naturales en los catálogos** (`'gases'`, `('gases','boyle')`). La app escribe directamente los códigos que ya usa, sin consultas extra para traducir ids.
- **Relaciones muchos a muchos con tablas puente:** `group_members` (alumnos ↔ grupos) y `exam_topics` (examen ↔ temas).
- **Un solo registro por respuesta.** Las preguntas de examen son `exercise_attempts` con `exam_id` y `question_no`, así que la práctica libre y los exámenes se analizan igual.

## Seguridad

- **RLS activo en todas las tablas.** Cada alumno lee y escribe solo lo suyo. El profesor puede leer, nunca escribir, el avance de los alumnos de sus grupos. Los catálogos son de lectura pública.
- **Los intentos no se editan ni se borran,** y el **XP lo calcula un disparador** (10 × puntaje, 0 si se reveló la solución). Nadie puede inflarlo desde el navegador.
- **Solo un admin cambia roles** (disparador `protect_role`). Para nombrar a un profesor, ejecuta en el SQL Editor de Supabase:
  ```sql
  update public.profiles set role = 'profesor' where username = 'usuario_del_profe';
  ```
- **Los alumnos se unen a un grupo con `join_group(código)`.** No necesitan conocer el id del grupo.
- **El frontend solo usa la anon key,** que es pública. La service_role key nunca va en el navegador.

## Funciones RPC

| Función | Uso |
|---|---|
| `join_group(p_code text)` | El alumno se une al grupo con el código del profesor |
| `finish_exam(p_exam uuid)` | Marca un examen como terminado |
| `award_achievements()` | Otorga los logros ya cumplidos y devuelve los nuevos |

## Probar las migraciones localmente

Con PostgreSQL 15 o superior instalado, ejecuta `bash tests/db/run.sh`. Crea una base temporal, simula el esquema `auth` de Supabase, aplica las migraciones y la semilla, y comprueba las políticas con un alumno, otro alumno, un profesor y un usuario anónimo.
