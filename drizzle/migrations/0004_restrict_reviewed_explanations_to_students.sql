REVOKE SELECT (bank, question_id, explanation, correct) ON public.question_explanations FROM anon;
REVOKE ALL ON public.question_explanations FROM anon;

DROP POLICY IF EXISTS "reviewed explanations are readable" ON public.question_explanations;

CREATE POLICY "signed-in students read reviewed explanations"
  ON public.question_explanations
  FOR SELECT
  TO authenticated
  USING (reviewed = true);