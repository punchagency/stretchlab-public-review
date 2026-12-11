import { api } from "./api";

export const loadLandingPage = async (token: string) => {
    return api.post("/admin/review/load-landing-page", { booking_token: token });
};

export const loadNegativePage = async (token: string) => {
    return api.post("/admin/review/load-negative-page", { booking_token: token });
};

export const submitReview = async (data: { booking_token: string; feedback: number; feedback_type: string }) => {
    return api.post("/admin/review/submit-review", data);
};

export const submitNegativeReview = async (data: { booking_token: string; feedback: string[]; reason: string; rating?: number }) => {
    return api.post("/admin/review/submit-negative-review", data);
};

export type ReviewLinkEvent = "prompt_shown" | "review_clicked" | "dismissed";

/**
 * Fire-and-forget review link funnel tracking. Never awaits, never shows errors,
 * and never blocks navigation. Uses fetch with keepalive and credentials: "omit"
 * when requested so clicks survive immediate same-tab redirects without triggering
 * sendBeacon's cross-origin credentials CORS restriction.
 */
export const trackReviewEvent = (
    token: string | undefined,
    event: ReviewLinkEvent,
    options?: { beacon?: boolean }
) => {
    if (!token) return;
    const payload = { booking_token: token, event };

    if (options?.beacon && typeof fetch === "function") {
        try {
            const base = (api.defaults.baseURL || "").replace(/\/+$/, "");
            const url = `${base}/admin/review/track-review-event`;
            void fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
                keepalive: true,
                credentials: "omit",
            }).catch(() => {});
            return;
        } catch {
            // Fall through to axios POST
        }
    }

    void api.post("/admin/review/track-review-event", payload).catch(() => {});
};
