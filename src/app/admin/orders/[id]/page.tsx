import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail } from "@/components/admin/order-detail";

export const metadata: Metadata = { title: "Order" };

async function Detail({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  const { id } = await params;
  return <OrderDetail id={id} />;
}

// Order ids are only known per request, so the page streams in behind a fallback.
export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-[20px] bg-white" />}>
      <Detail params={params} />
    </Suspense>
  );
}
