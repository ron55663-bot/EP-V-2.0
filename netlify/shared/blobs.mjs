// Netlify Blobs access for the Lambda-style functions.
// Netlify hands every function request a Blobs context (event.blobs); connectLambda(event) wires it up, so no
// personal token has to be stored in environment variables. An explicit NETLIFY_SITE_ID + NETLIFY_BLOBS_TOKEN
// (or NETLIFY_AUTH_TOKEN) pair still works and takes precedence, for local tools.
import { connectLambda, getStore } from "@netlify/blobs";

export function openStore(event, name) {
  const siteID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN;
  if (siteID && token) return getStore({ name, siteID, token });
  if (event?.blobs) {
    try {
      connectLambda(event);
      return getStore(name);
    } catch (error) {
      console.error("Netlify Blobs context could not be used:", error?.message || error);
    }
  }
  return null;
}
