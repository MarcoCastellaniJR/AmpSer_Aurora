import React, { Suspense } from "react";

export const dynamic = "force-dynamic";

export default function PedidosCompraLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      {children}
    </Suspense>
  );
}
