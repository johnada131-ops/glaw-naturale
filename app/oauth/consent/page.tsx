"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

type ConsentState = {
  clientName: string;
  redirectUri: string;
  scopes: string[];
};

function OAuthConsentContent() {
  const [authorizationId, setAuthorizationId] = useState<string | null>(null);
  const [details, setDetails] = useState<ConsentState | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const currentAuthorizationId = new URLSearchParams(window.location.search).get("authorization_id");
    setAuthorizationId(currentAuthorizationId);

    async function loadAuthorization() {
      if (!currentAuthorizationId) {
        setError("This authorization request is missing its identifier. Return to ChatGPT and try connecting again.");
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (userError || !userData.user) {
        const returnTo = "/oauth/consent?authorization_id=" + encodeURIComponent(currentAuthorizationId);
        window.location.replace("/admin/login?redirectedFrom=" + encodeURIComponent(returnTo));
        return;
      }

      const { data, error: detailsError } =
        await supabase.auth.oauth.getAuthorizationDetails(currentAuthorizationId);

      if (cancelled) return;

      if (detailsError || !data) {
        setError(detailsError?.message ?? "The authorization request could not be verified.");
        setLoading(false);
        return;
      }

      if (!("authorization_id" in data)) {
        window.location.replace(data.redirect_url);
        return;
      }

      setDetails({
        clientName: data.client.name,
        redirectUri: data.redirect_uri,
        scopes: data.scope ? data.scope.split(" ").filter(Boolean) : [],
      });
      setLoading(false);
    }

    void loadAuthorization();

    return () => {
      cancelled = true;
    };
  }, []);

  async function decide(decision: "approve" | "deny") {
    if (!authorizationId || working) return;

    setWorking(true);
    setError("");

    const supabase = createClient();
    const result = decision === "approve"
      ? await supabase.auth.oauth.approveAuthorization(authorizationId)
      : await supabase.auth.oauth.denyAuthorization(authorizationId);

    if (result.error) {
      setError(result.error.message);
      setWorking(false);
      return;
    }

    window.location.assign(result.data.redirect_url);
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-surface px-5 py-12">
      <section className="w-full max-w-lg rounded-[2rem] border border-gray-100 bg-white p-7 shadow-sm sm:p-10">
        <div className="flex justify-center">
          <Image
            src="/brand/glaw-naturale-logo.svg"
            alt="GLAW Naturale"
            width={170}
            height={55}
            priority
            className="h-auto w-[150px]"
          />
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red">
            Secure connection
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Authorize access
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            Review this request before allowing the application to connect to your GLAW Naturale account.
          </p>
        </div>

        {loading ? (
          <p className="mt-8 text-center text-sm text-gray-500">Verifying authorization request...</p>
        ) : error ? (
          <div className="mt-8 rounded-xl bg-red/10 px-4 py-3 text-sm text-red" role="alert">
            {error}
          </div>
        ) : details ? (
          <>
            <div className="mt-8 space-y-4 rounded-2xl border border-gray-100 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Application</p>
                <p className="mt-1 break-words font-semibold text-navy">{details.clientName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Redirect destination</p>
                <p className="mt-1 break-all text-sm text-gray-600">{details.redirectUri}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Requested permissions</p>
                {details.scopes.length ? (
                  <ul className="mt-2 space-y-2">
                    {details.scopes.map((scope) => (
                      <li key={scope} className="flex gap-2 text-sm text-gray-600">
                        <span aria-hidden="true" className="text-red">•</span>
                        <span className="break-all">{scope}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-gray-600">No additional scopes were listed.</p>
                )}
              </div>
            </div>

            <p className="mt-5 text-xs leading-5 text-gray-500">
              Only approve requests from an application you intended to connect. You can deny this request without affecting your website.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void decide("deny")}
                disabled={working}
                className="min-h-12 flex-1 rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-navy transition-colors hover:bg-gray-50 disabled:opacity-60"
              >
                Deny
              </button>
              <button
                type="button"
                onClick={() => void decide("approve")}
                disabled={working}
                className="min-h-12 flex-1 rounded-full bg-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy disabled:opacity-60"
              >
                {working ? "Processing..." : "Approve access"}
              </button>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}


export default function OAuthConsentPage() {
  return (
    <Suspense fallback={<main className="flex min-h-[75vh] items-center justify-center bg-surface px-5 py-12"><p className="text-sm text-gray-500">Loading secure authorization...</p></main>}>
      <OAuthConsentContent />
    </Suspense>
  );
}
