import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/content-page";

export const Route = createFileRoute("/changelog")({ component: () => <ContentPage page="changelog" /> });
