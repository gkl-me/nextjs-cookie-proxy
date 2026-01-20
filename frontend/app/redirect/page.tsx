
import { Suspense } from "react";

function RedirectContent({ reason }: {  reason?: string }) {
  return (
    <div className="flex h-screen flex-col items-center justify-center p-4">
      <h1 className="text-3xl font-bold text-red-500 mb-4">Access Denied</h1>
      <p className="text-lg text-gray-700">
        Reason: <span className="font-semibold">{reason||"unknown error"}</span>
      </p>
    </div>
  );
}

export default async function RedirectPage({
    searchParams
}:{
    searchParams: Promise<{reason?: string}>
}) {

  const {reason} = await searchParams

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RedirectContent reason={reason} />
    </Suspense>
  );
}