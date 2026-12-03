# Base de datos (Supabase / PostgreSQL)

- **Migraciones:** `supabase/migrations/` (ejecútalas en orden).
- **Catálogos:** `supabase/seed.sql`, generado con `node scripts/gen-seed.js`.
- **Borrar versiones anteriores:** `supabase/reset.sql`.

## Diagrama entidad-relación

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1 a 1"
  PROFILES ||--|| USER_SETTINGS : tiene
  CHEMICAL_ELEMENTS ||--o{ PROFILES : "avatar"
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
  PROFILES ||--o{ DAILY_CHALLENGE_RESULTS : juega
  PROFILES ||--o{ WILDCARD_USES : usa
  STUDY_PLAN_WEEKS ||--o{ STUDY_PLAN_ITEMS : contiene
  STUDY_PLAN_WEEKS ||--o{ STUDY_PLAN_PROGRESS : ""
  PROFILES ||--o{ STUDY_PLAN_PROGRESS : marca
  ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : ""
  PROFILES ||--o{ USER_ACHIEVEMENTS : gana
  PROFILES ||--o{ SAVED_MOLECULES : guarda

  PROFILES { uuid id PK "= auth.users.id"
    citext username UK
    text display_name
    text avatar_symbol FK
    bool show_in_ranking }
  CHEMICAL_ELEMENTS { smallint z PK "nivel que lo desbloquea"
    text symbol UK
    text name }
  USER_SETTINGS { uuid user_id PK,FK
    formula_mode formula_mode
    ui_theme theme
    bool exact_temp
    text default_level FK
    smallint daily_goal }
  EXERCISE_ATTEMPTS { bigint id PK
    uuid user_id FK
    text topic_code FK
    text kind_code FK
    text level_code FK
    text answer_type FK
    uuid exam_id FK "null = práctica"
    smallint question_no
    numeric score "0 a 1"
    bool used_hint
    bool revealed
    int xp_earned "lo calcula el servidor" }
  EXAMS { uuid id PK
    uuid user_id FK
    text label
    exam_mode mode
    text level_code FK "null = mixto"
    timestamptz started_at
    timestamptz finished_at }
  DAILY_CHALLENGE_RESULTS { uuid user_id PK,FK
    date challenge_date PK
    smallint correct
    smallint total
    int seconds }
  WILDCARD_USES { bigint id PK
    uuid user_id FK
    wildcard_context context
    timestamptz used_at }
  SAVED_MOLECULES { uuid id PK
    uuid user_id FK
    text title "único por usuario"
    text formula
    jsonb structure }
```

## Cómo funciona la experiencia (y por qué no se guarda)

Ninguno de estos valores se guarda en una columna; se calculan a partir del historial. Así no se pueden desincronizar ni inflar.

| Valor | Cálculo | Dónde |
|---|---|---|
| XP de un ejercicio | 10 × puntaje (0 si se reveló la solución) | Disparador `compute_attempt_xp` |
| XP del reto diario | 5 por acierto + 15 si son 5/5 | `challenge_xp()` |
| XP total | ejercicios + retos + logros | `user_total_xp()` |
| Nivel | Nivel 1 → 2 con 100 XP; cada nivel pide 50 XP más que el anterior; máximo 118 | `level_for_xp()` |
| Elemento del nivel | Nivel N = elemento con Z = N (6 = carbono) | `chemical_elements` |
| Comodines | 3 + (nivel − 1) + retos con ≥ 80 % − usados | `wildcards_available()` |
| Racha | Días seguidos con ejercicios o reto | vista `user_stats` |

## Reglas de seguridad

- **RLS en todas las tablas:** cada usuario lee y escribe solo lo suyo. Los catálogos son de lectura pública.
- **Perfiles ajenos invisibles:** solo se ven el nombre, el usuario, el avatar, el nivel y la XP semanal, y únicamente en el ranking, a través de `weekly_ranking()`. Quien desactiva "Aparecer en el ranking" no aparece para los demás.
- **Del perfil solo se editan** el nombre visible, el avatar y la opción del ranking. El nombre de usuario es fijo.
- **Avatar:** solo se puede elegir un elemento ya desbloqueado (disparador `check_avatar`).
- **Intentos, retos y comodines no se editan ni se borran.** El XP lo calcula el servidor.
- **El reto diario** se registra una sola vez y solo el mismo día.
- **Comodines:** no se puede usar uno si no quedan (disparador `check_wildcard`).
- **Borrar la cuenta** (`delete_my_account`) elimina el usuario de Auth y, en cascada, todos sus datos.

## Funciones RPC

| Función | Quién | Uso |
|---|---|---|
| `username_available(text)` | cualquiera | Revisa en vivo si un nombre de usuario está libre al registrarse |
| `weekly_ranking(limit)` | con sesión | Top N de XP de la semana (lunes a domingo, hora de CDMX), más la fila propia |
| `use_wildcard(context)` | con sesión | Gasta un comodín y devuelve cuántos quedan |
| `award_achievements()` | con sesión | Otorga los logros cumplidos y devuelve los nuevos |
| `delete_my_account()` | con sesión | Borra la cuenta y todos sus datos |

## Probar localmente

Con PostgreSQL 15 o superior: `bash tests/db/run.sh`. Comprueba la fórmula de niveles, el XP, los comodines, el avatar, el reto de una vez al día, la privacidad entre usuarios, el ranking y el borrado de cuenta.
