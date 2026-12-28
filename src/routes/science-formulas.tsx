import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

// Science formulas now live on the single /formulas page. Old links keep working.
const schema = z.object({ subject: z.enum(["physics", "chemistry", "biology"]).catch("physics") });

export const Route = createFileRoute("/science-formulas")({
  validateSearch: schema,
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/formulas", search: { subject: search.subject } });
  },
});
