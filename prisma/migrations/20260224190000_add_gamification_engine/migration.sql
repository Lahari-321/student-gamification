-- CreateTable
CREATE TABLE "xp_rules" (
    "activity_type" TEXT NOT NULL,
    "activity_displayname" TEXT NOT NULL,
    "xp_points" INTEGER NOT NULL,

    CONSTRAINT "xp_rules_pkey" PRIMARY KEY ("activity_type")
);

-- CreateIndex
CREATE UNIQUE INDEX "xp_rules_activity_displayname_key" ON "xp_rules"("activity_displayname");

-- CreateTable
CREATE TABLE "student_gamification_state" (
    "student_id" INTEGER NOT NULL,
    "school_id" INTEGER NOT NULL,
    "total_xp" INTEGER NOT NULL DEFAULT 0,
    "current_streak" SMALLINT NOT NULL DEFAULT 0,
    "longest_streak" SMALLINT NOT NULL DEFAULT 0,
    "last_active_date" DATE,

    CONSTRAINT "student_gamification_state_pkey" PRIMARY KEY ("student_id","school_id")
);

-- AddForeignKey
ALTER TABLE "student_gamification_state"
ADD CONSTRAINT "student_gamification_state_student_id_school_id_fkey"
FOREIGN KEY ("student_id", "school_id")
REFERENCES "User"("id", "school_id")
ON DELETE CASCADE
ON UPDATE CASCADE;

-- CreateFunction
CREATE OR REPLACE FUNCTION apply_xp_event(
  p_student_id    INT,
  p_school_id     INT,
  p_activity_type TEXT,
  p_event_date    DATE DEFAULT CURRENT_DATE
)
RETURNS "student_gamification_state" AS $$
DECLARE
  v_rule               "xp_rules";
  v_state              "student_gamification_state";
  v_new_total_xp       INT;
  v_new_current_streak SMALLINT;
  v_new_longest_streak SMALLINT;
BEGIN
  SELECT *
  INTO v_rule
  FROM "xp_rules"
  WHERE "activity_type" = p_activity_type;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unknown activity_type: %', p_activity_type;
  END IF;

  SELECT *
  INTO v_state
  FROM "student_gamification_state"
  WHERE "student_id" = p_student_id
    AND "school_id"  = p_school_id
  FOR UPDATE;

  IF NOT FOUND THEN
    v_new_total_xp       := v_rule."xp_points";
    v_new_current_streak := CASE WHEN p_activity_type = 'LOGIN' THEN 1 ELSE 0 END;
    v_new_longest_streak := v_new_current_streak;

    INSERT INTO "student_gamification_state" (
      "student_id",
      "school_id",
      "total_xp",
      "current_streak",
      "longest_streak",
      "last_active_date"
    )
    VALUES (
      p_student_id,
      p_school_id,
      v_new_total_xp,
      v_new_current_streak,
      v_new_longest_streak,
      p_event_date
    )
    RETURNING * INTO v_state;

    RETURN v_state;
  END IF;

  v_new_total_xp       := v_state."total_xp" + v_rule."xp_points";
  v_new_current_streak := v_state."current_streak";
  v_new_longest_streak := v_state."longest_streak";

  IF p_activity_type = 'LOGIN' THEN
    IF v_state."last_active_date" IS NULL THEN
      v_new_current_streak := 1;
    ELSIF p_event_date = v_state."last_active_date" THEN
      v_new_current_streak := v_state."current_streak";
    ELSIF p_event_date = (v_state."last_active_date" + INTERVAL '1 day')::date THEN
      v_new_current_streak := v_state."current_streak" + 1;
    ELSE
      v_new_current_streak := 1;
    END IF;

    IF v_new_current_streak > v_new_longest_streak THEN
      v_new_longest_streak := v_new_current_streak;
    END IF;

  ELSIF p_activity_type = 'LOGIN_MISSED_7DAYS' THEN
    v_new_current_streak := 0;
  END IF;

  UPDATE "student_gamification_state"
  SET
    "total_xp"       = v_new_total_xp,
    "current_streak" = v_new_current_streak,
    "longest_streak" = v_new_longest_streak,
    "last_active_date" = COALESCE(p_event_date, v_state."last_active_date")
  WHERE "student_id" = p_student_id
    AND "school_id"  = p_school_id
  RETURNING * INTO v_state;

  RETURN v_state;
END;
$$ LANGUAGE plpgsql;

