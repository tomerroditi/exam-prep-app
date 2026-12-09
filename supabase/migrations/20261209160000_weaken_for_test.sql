-- Throwaway: proves CI goes red when a policy is weakened. Never merge.
drop policy students_select on public.students;
create policy students_select on public.students for select to authenticated using (true);
