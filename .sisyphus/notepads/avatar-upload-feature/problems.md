# Avatar Upload Feature - Blockers

## Date: 2026-02-13

### Blocked Task: Task 0 (SQL Execution)

**Status**: BLOCKED - Requires User Action

**Description**:
Task 0 requires executing SQL in Supabase Dashboard to create the `update_user` RPC function. This cannot be automated by the agent and requires manual user intervention.

**SQL Ready to Execute**:

```sql
DROP FUNCTION IF EXISTS update_user(JSONB);
CREATE OR REPLACE FUNCTION update_user(
    p_updates JSONB
)
RETURNS SETOF public.users
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_record public.users%ROWTYPE;
    v_user_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Unauthorized: 用户未登录';
    END IF;

    UPDATE public.users
    SET
        name = COALESCE((p_updates->>'name'), name),
        avatar_url = COALESCE((p_updates->>'avatar_url'), avatar_url),
        updated_at = NOW()
    WHERE id = v_user_id
    RETURNING * INTO v_record;

    IF v_record.id IS NOT NULL THEN
        RETURN NEXT v_record;
    ELSE
        RAISE EXCEPTION 'User not found or no permission';
    END IF;
END;
$$;
```

**Steps to Complete**:

1. Log in to Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the SQL above
4. Execute the SQL
5. Verify function appears in Database → Functions

**Impact**:

- Feature cannot be fully tested without this SQL
- All other tasks (1-5) are complete and ready
- Once SQL is executed, avatar upload feature will work

**Resolution Criteria**:

- [ ] SQL executed successfully
- [ ] `update_user` function visible in Database → Functions
- [ ] Feature tested and working
