/** Agreeing to keep Ask AI chats is stored per browser, against this version of the wording. */
export const CONSENT_VERSION = "2026-09-22"
export const CONSENT_STORAGE_KEY = "ask-ai:conversation-storage-consent"

/** Set on <html> before the first paint when this browser has already agreed. */
export const CONSENT_ATTRIBUTE = "data-ask-ai-consent"

/**
 * Runs in <head> with the tone script, so a returning visitor never sees the
 * consent checkbox flash in before React reads localStorage.
 */
export const consentScript = `try{if(localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)})===${JSON.stringify(CONSENT_VERSION)})document.documentElement.setAttribute("${CONSENT_ATTRIBUTE}","")}catch(e){}`
