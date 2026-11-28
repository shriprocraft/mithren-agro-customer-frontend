import { Suspense } from "react";
import type { Metadata } from "next";
import { CompleteProfileView } from "@/components/account/CompleteProfileView";
import { LoadingState } from "@/components/checkout/PageState";

export const metadata: Metadata = { title: "Complete your profile", robots: { index: false } };

export default function CompleteProfilePage() {
  return (
    <Suspense fallback={<LoadingState label="Loading…" fullHeight />}>
      <CompleteProfileView />
    </Suspense>
  );
}
