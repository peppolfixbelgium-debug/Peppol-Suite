import { createFileRoute } from "@tanstack/react-router";
import { LocaleLanding } from "@/components/content-page";

export const Route = createFileRoute("/nl")({ component: () => <LocaleLanding lang="nl" /> });
