import { useEffect, useState } from "react";
import { checkReady } from "../api";

const POLL_MS = 15_000;

export default function ApiStatus() {
  const [ready, setReady] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      const ok = await checkReady();
      if (active) setReady(ok);
    };
    void poll();
    const timer = window.setInterval(poll, POLL_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const label = ready === null ? "Checking API" : ready ? "API ready" : "API unavailable";
  const state = ready === null ? "checking" : ready ? "up" : "down";

  return (
    <span className="api-status" role="status">
      <span className={`dot dot-${state}`} aria-hidden="true" />
      {label}
    </span>
  );
}
