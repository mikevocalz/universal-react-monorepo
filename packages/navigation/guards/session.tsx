// §3.3: the session context lives in the auth domain (@sos/app); navigation
// consumes and re-exports it so shells keep a single import site.
export { SessionProvider, useSession, useCan, type Session } from '@sos/app';
