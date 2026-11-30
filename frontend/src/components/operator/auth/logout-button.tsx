"use client";

import { useRouter } from "next/navigation";
import { clearOperatorSession } from "@/lib/operator-session";

/** Tombol "Keluar" pada sidebar operator. */
export function LogoutButton({ onDone }: { onDone?: () => void }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        clearOperatorSession();
        onDone?.();
        router.push("/masuk");
        router.refresh();
      }}
      className="mt-4 inline-flex min-h-[42px] items-center text-[14px] font-semibold text-white underline-offset-4 hover:underline"
    >
      Keluar
    </button>
  );
}
