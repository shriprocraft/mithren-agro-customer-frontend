import type { Metadata } from "next";
import { RequireSignIn } from "@/components/account/RequireSignIn";
import { TrackOrders } from "@/components/account/TrackOrders";

export const metadata: Metadata = { title: "Track order" };

export default function Page() {
  return <RequireSignIn title="Sign in to track your orders"><TrackOrders /></RequireSignIn>;
}
