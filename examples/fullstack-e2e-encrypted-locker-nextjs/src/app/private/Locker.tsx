"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Button from "../Button";
import { requireExportKey, requireSessionKey } from "../utils/auth";
import { logout } from "../utils/client";
import type { Locker as EncryptedLocker } from "../utils/locker";
import { createLocker } from "../utils/locker/client/createLocker";
import { decryptLocker } from "../utils/locker/client/decryptLocker";
import useLockerRequestState from "./useLockerRequest";

function LockerForm({
  secret,
  onSubmit,
  onChange,
}: {
  secret: string;
  onSubmit?: () => void;
  onChange?: (secret: string) => void;
}) {
  return (
    <div className="space-y-4 w-full h-60">
      <h2 className="text-xl font-semibold">Locker</h2>

      <form
        className="flex flex-col items-start space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
      >
        <textarea
          rows={5}
          className="w-full max-w-xl border border-gray-300 p-2 rounded"
          value={secret}
          onChange={(e) => {
            onChange?.(e.target.value);
          }}
        />
        <Button>Save</Button>
      </form>
    </div>
  );
}

// Returns null if there is no export key to decrypt the locker with.
function decryptSecret(locker: EncryptedLocker | null | undefined) {
  if (!locker) return "";
  let exportKey: string;
  try {
    exportKey = requireExportKey();
  } catch {
    return null;
  }
  console.log("decrypting locker payload", exportKey, locker);
  const secret = decryptLocker({ locker, exportKey });
  if (typeof secret !== "string") throw new TypeError();
  return secret;
}

export default function Locker() {
  const lockerState = useLockerRequestState();

  if (lockerState.isLoading)
    return (
      <div className="animate-pulse text-2xl text-gray-300 flex flex-col space-y-4 justify-center items-center h-60 bg-gray-50 w-full">
        loading locker &hellip;
      </div>
    );

  if (lockerState.error) {
    return (
      <div className="text-rose-500">
        ERROR: {"" + (lockerState.error ?? "UNKNOWN")}
      </div>
    );
  }

  return <LoadedLocker locker={lockerState.data} />;
}

// Only rendered in the browser once the locker request has finished, so the
// initial state can read the export key from sessionStorage.
function LoadedLocker({
  locker,
}: {
  locker: EncryptedLocker | null | undefined;
}) {
  const router = useRouter();
  const [secret, setSecret] = useState(() => decryptSecret(locker));
  const isMissingExportKey = secret === null;

  useEffect(() => {
    if (isMissingExportKey) {
      logout().finally(() => router.replace("/"));
    }
  }, [isMissingExportKey, router]);

  if (isMissingExportKey) return null;

  return (
    <LockerForm
      secret={secret}
      onChange={setSecret}
      onSubmit={async () => {
        const exportKey = requireExportKey();
        const sessionKey = requireSessionKey();
        const locker = createLocker({
          data: secret,
          exportKey,
          sessionKey,
        });
        console.log("sending encrypted locker payload", locker);
        const res = await fetch("/api/locker", {
          method: "POST",
          body: JSON.stringify(locker),
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });
        if (res.ok) {
          alert("Locker updated");
          router.refresh();
        } else {
          alert("Something went wrong");
        }
      }}
    />
  );
}
