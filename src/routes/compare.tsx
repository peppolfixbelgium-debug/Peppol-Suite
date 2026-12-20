import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/content-page";

export const Route = createFileRoute("/compare")({ component: () => <ContentPage page="compare" /> });
